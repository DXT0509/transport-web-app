import type { BackendError, BackendResult, OrderStatus } from "@transport/shared";

import { mockOrders } from "../../fixtures/mockOrders";
import { mockDrivers, mockUsers } from "../../fixtures/mockUsers";
import type { Assignment, Order, OrderStatusEvent, PaymentReview } from "../../types/mobile";
import { driverOrdersService, type DriverOrderDetail, type DriverOrdersService, type UpdateDriverStatusInput } from "../backend/driverOrdersService";

export type DriverOrdersDataProvider = {
  listAssignedOrders(): Promise<BackendResult<Order[]>>;
  listOrderHistory(): Promise<BackendResult<Order[]>>;
  getOrder(orderId: string): Promise<BackendResult<Order>>;
  updateStatus(input: UpdateDriverStatusInput): Promise<BackendResult<Order>>;
  getAllowedStatusTransitions(order: Order): OrderStatus[];
};

const allowedDriverTransitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
  ASSIGNED: ["ACCEPTED"],
  ACCEPTED: ["EN_ROUTE_TO_PICKUP"],
  EN_ROUTE_TO_PICKUP: ["PICKED_UP"],
  PICKED_UP: ["EN_ROUTE_TO_DESTINATION"],
  EN_ROUTE_TO_DESTINATION: ["COMPLETED"]
};

const historyStatuses = ["COMPLETED", "CANCELLED", "REJECTED"] as const;

export function createDriverOrdersProvider(service: DriverOrdersService = driverOrdersService): DriverOrdersDataProvider {
  return {
    async listAssignedOrders() {
      const result = await service.listAssignedOrders();
      return mapResult(result, (details) => details.map(mapDriverOrderDetailToMobileOrder));
    },

    async listOrderHistory() {
      const result = await service.listOrderHistory();
      return mapResult(result, (details) => details.map(mapDriverOrderDetailToMobileOrder));
    },

    async getOrder(orderId) {
      const result = await service.getOrder(orderId);
      return mapResult(result, mapDriverOrderDetailToMobileOrder);
    },

    async updateStatus(input) {
      const result = await service.updateStatus(input);
      return mapResult(result, mapDriverOrderDetailToMobileOrder);
    },

    getAllowedStatusTransitions(order) {
      return getAllowedDriverStatusTransitions(order);
    }
  };
}

export function createFixtureDriverOrdersProvider(driverId: string): DriverOrdersDataProvider {
  let orders = mockOrders;

  return {
    async listAssignedOrders() {
      return {
        ok: true,
        data: orders.filter((order) => order.assignedDriverId === driverId && !isHistoryStatus(order.status) && hasActiveDriverAssignment(order, driverId)).map(enrichFixtureOrder)
      };
    },

    async listOrderHistory() {
      return {
        ok: true,
        data: orders.filter((order) => order.assignedDriverId === driverId && (isHistoryStatus(order.status) || !hasActiveDriverAssignment(order, driverId))).map(enrichFixtureOrder)
      };
    },

    async getOrder(orderId) {
      const order = orders.find((candidate) => candidate.id === orderId && candidate.assignments.some((assignment) => assignment.driverId === driverId));

      if (!order) {
        return {
          ok: false,
          error: {
            code: "NOT_FOUND",
            message: "Fallback driver order was not found."
          }
        };
      }

      return { ok: true, data: enrichFixtureOrder(order) };
    },

    async updateStatus(input) {
      const order = orders.find((candidate) => candidate.id === input.orderId && hasActiveDriverAssignment(candidate, driverId));

      if (!order) {
        return {
          ok: false,
          error: {
            code: "DENIED",
            message: "Fallback driver is not actively assigned to this order."
          }
        };
      }

      if (order.version !== undefined && input.expectedVersion !== order.version) {
        return {
          ok: false,
          error: {
            code: "STALE_VERSION",
            message: "This order changed before the status update was saved. Refresh the order and try again."
          }
        };
      }

      if (!getAllowedDriverStatusTransitions(order).includes(input.newStatus)) {
        return {
          ok: false,
          error: {
            code: "VALIDATION",
            message: "That status transition is not allowed for this order."
          }
        };
      }

      const now = new Date().toISOString();
      const nextOrder: Order = {
        ...order,
        status: input.newStatus,
        statusEvents: [
          ...order.statusEvents,
          {
            actorId: driverId,
            actorRole: "DRIVER",
            id: `event-local-${Date.now()}`,
            newStatus: input.newStatus,
            note: input.note,
            orderId: order.id,
            previousStatus: order.status,
            timestamp: now
          }
        ],
        updatedAt: now,
        version: (order.version ?? 1) + 1
      };

      orders = orders.map((candidate) => (candidate.id === nextOrder.id ? nextOrder : candidate));

      return { ok: true, data: enrichFixtureOrder(nextOrder) };
    },

    getAllowedStatusTransitions(order) {
      return getAllowedDriverStatusTransitions(order);
    }
  };
}

function enrichFixtureOrder(order: Order): Order {
  const driver = order.assignedDriverId ? mockDrivers.find((candidate) => candidate.id === order.assignedDriverId) : undefined;
  const driverUser = driver ? mockUsers.find((user) => user.id === driver.userId) : undefined;

  if (!driver) {
    return order;
  }

  return {
    ...order,
    assignedDriver: {
      displayName: driverUser?.displayName,
      id: driver.id,
      vehicleLabel: driver.vehicleLabel
    }
  };
}

export function getAllowedDriverStatusTransitions(order: Order): OrderStatus[] {
  return allowedDriverTransitions[order.status] ?? [];
}

function mapDriverOrderDetailToMobileOrder(detail: DriverOrderDetail): Order {
  const activeAssignment = detail.assignments.find((assignment) => assignment.status === "ACTIVE");

  return {
    assignedDriverId: activeAssignment?.driverId ?? detail.assignments[0]?.driverId,
    assignments: detail.assignments.map(mapAssignment),
    createdAt: detail.order.createdAt,
    customerId: detail.order.customerId,
    destination: {
      address: detail.order.destinationAddress,
      contactName: detail.order.destinationContactName,
      contactPhone: detail.order.destinationContactPhone,
      instructions: detail.order.destinationInstructions ?? undefined,
      label: detail.order.destinationLabel ?? "Destination"
    },
    id: detail.order.id,
    notes: detail.order.notes ?? undefined,
    paymentReview: detail.paymentReview ? mapPaymentReview(detail.paymentReview) : undefined,
    paymentStatus: detail.order.paymentStatus,
    pickup: {
      address: detail.order.pickupAddress,
      contactName: detail.order.pickupContactName,
      contactPhone: detail.order.pickupContactPhone,
      instructions: detail.order.pickupInstructions ?? undefined,
      label: detail.order.pickupLabel ?? "Pickup"
    },
    schedulePreference: detail.order.schedulePreference,
    serviceType: detail.order.serviceType,
    status: detail.order.status,
    statusEvents: detail.statusEvents.map(mapStatusEvent),
    updatedAt: detail.order.updatedAt,
    version: detail.order.version
  };
}

function mapAssignment(assignment: import("@transport/shared").Assignment): Assignment {
  return {
    active: assignment.status === "ACTIVE",
    assignedAt: assignment.assignedAt,
    assignedByAdminId: assignment.assignedByUserId,
    driverId: assignment.driverId,
    id: assignment.id,
    orderId: assignment.orderId,
    reason: assignment.reason ?? undefined
  };
}

function mapStatusEvent(event: import("@transport/shared").OrderStatusEvent): OrderStatusEvent {
  return {
    actorId: event.actorUserId,
    actorRole: event.actorRole,
    id: event.id,
    newStatus: event.newStatus,
    note: event.note ?? undefined,
    orderId: event.orderId,
    previousStatus: event.previousStatus ?? undefined,
    timestamp: event.createdAt
  };
}

function mapPaymentReview(review: import("@transport/shared").PaymentReview): PaymentReview {
  return {
    evidenceLabel: review.evidenceReference,
    id: review.id,
    orderId: review.orderId,
    rejectionReason: review.rejectionReason ?? undefined,
    reviewedAt: review.reviewedAt ?? undefined,
    reviewedByAdminId: review.reviewedByUserId ?? undefined,
    status: review.status
  };
}

function hasActiveDriverAssignment(order: Order, driverId: string): boolean {
  return order.assignments.some((assignment) => assignment.active && assignment.driverId === driverId);
}

function isHistoryStatus(status: OrderStatus): boolean {
  return historyStatuses.includes(status as (typeof historyStatuses)[number]);
}

function mapResult<Input, Output>(result: BackendResult<Input>, mapper: (input: Input) => Output): BackendResult<Output> {
  if (!result.ok) {
    return result;
  }

  return { ok: true, data: mapper(result.data) };
}

export function driverOrderProviderErrorMessage(error: BackendError): string {
  return error.message;
}
