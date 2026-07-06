import type { BackendError, BackendResult, DriverProfile } from "@transport/shared";

import { mockDrivers, mockUsers } from "../../fixtures/mockUsers";
import type { Assignment, Order, OrderStatusEvent, PaymentReview } from "../../types/mobile";
import { adminOrdersService, type AdminOrderDetail, type AdminOrderFilters, type AdminOrdersService, type EligibleDriver } from "../backend/adminOrdersService";
import { assignmentService, type AssignmentService } from "../backend/assignmentService";

export type AdminOrdersDataProvider = {
  listOrders(filters?: AdminOrderFilters): Promise<BackendResult<Order[]>>;
  getOrder(orderId: string): Promise<BackendResult<Order>>;
  listEligibleDrivers(): Promise<BackendResult<AdminDriverProfile[]>>;
  assignDriver(input: AdminAssignDriverInput): Promise<BackendResult<Order>>;
};

export type AdminAssignDriverInput = {
  orderId: string;
  driverId: string;
  expectedVersion: number;
  reason?: string;
};

export type AdminDriverProfile = DriverProfile & {
  displayName?: string;
  contact?: string | null;
};

export function createAdminOrdersProvider(
  service: AdminOrdersService = adminOrdersService,
  assignments: AssignmentService = assignmentService
): AdminOrdersDataProvider {
  return {
    async listOrders(filters) {
      const result = await service.listOrders(filters);
      return mapResult(result, (details) => details.map(mapAdminOrderDetailToMobileOrder));
    },

    async getOrder(orderId) {
      const result = await service.getOrder(orderId);
      return mapResult(result, mapAdminOrderDetailToMobileOrder);
    },

    async listEligibleDrivers() {
      const result = await service.listEligibleDrivers();
      return mapResult(result, (drivers) => drivers.map(mapEligibleDriverToMobileDriver));
    },

    async assignDriver(input) {
      const result = await assignments.assignDriver(input);

      if (!result.ok) {
        return result;
      }

      const refreshedOrder = await service.getOrder(input.orderId);
      return mapResult(refreshedOrder, mapAdminOrderDetailToMobileOrder);
    }
  };
}

export function createFixtureAdminOrdersProvider(initialOrders: Order[]): AdminOrdersDataProvider {
  let orders = initialOrders;

  return {
    async listOrders(filters) {
      return { ok: true, data: applyFilters(orders, filters).map(enrichFixtureOrder) };
    },

    async getOrder(orderId) {
      const order = orders.find((candidate) => candidate.id === orderId);

      if (!order) {
        return {
          ok: false,
          error: {
            code: "NOT_FOUND",
            message: "Fallback admin order was not found."
          }
        };
      }

      return { ok: true, data: enrichFixtureOrder(order) };
    },

    async listEligibleDrivers() {
      return { ok: true, data: mockDrivers.filter((driver) => driver.availability === "AVAILABLE").map(mapFixtureDriver) };
    },

    async assignDriver(input) {
      const order = orders.find((candidate) => candidate.id === input.orderId);
      const driver = mockDrivers.find((candidate) => candidate.id === input.driverId);

      if (!order) {
        return {
          ok: false,
          error: {
            code: "NOT_FOUND",
            message: "Fallback admin order was not found."
          }
        };
      }

      if (order.version !== undefined && input.expectedVersion !== order.version) {
        return {
          ok: false,
          error: {
            code: "STALE_VERSION",
            message: "This order changed before the assignment was saved. Refresh the order and try again."
          }
        };
      }

      if (!driver || driver.availability !== "AVAILABLE") {
        return {
          ok: false,
          error: {
            code: "VALIDATION",
            message: driver ? `${driver.vehicleLabel} is ${driver.availability.toLowerCase()} in mock data.` : "Selected driver is unavailable."
          }
        };
      }

      const now = new Date().toISOString();
      const reassignment = Boolean(order.assignedDriverId && order.assignedDriverId !== input.driverId);
      const nextOrder: Order = {
        ...order,
        assignedDriverId: input.driverId,
        assignments: [
          ...order.assignments.map((assignment) => ({ ...assignment, active: false })),
          {
            active: true,
            assignedAt: now,
            assignedByAdminId: "user-admin-001",
            driverId: input.driverId,
            id: `assignment-local-${Date.now()}`,
            orderId: order.id,
            reason: input.reason
          }
        ],
        status: order.status === "SUBMITTED" ? "ASSIGNED" : order.status,
        statusEvents: [
          ...order.statusEvents,
          {
            actorId: "user-admin-001",
            actorRole: "ADMIN",
            id: `event-local-${Date.now()}`,
            newStatus: order.status === "SUBMITTED" ? "ASSIGNED" : order.status,
            note: reassignment ? "Admin reassigned mock driver." : "Admin assigned mock driver.",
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

export function mapAdminOrderDetailToMobileOrder(detail: AdminOrderDetail): Order {
  const activeAssignment = detail.assignments.find((assignment) => assignment.status === "ACTIVE");

  return {
    assignedDriverId: activeAssignment?.driverId,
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

function mapEligibleDriverToMobileDriver(driver: EligibleDriver): AdminDriverProfile {
  return {
    availability: driver.availability,
    contact: driver.phone,
    createdAt: driver.createdAt,
    displayName: driver.displayName,
    id: driver.id,
    isActive: driver.isActive,
    updatedAt: driver.updatedAt,
    userId: driver.userId,
    vehicleLabel: driver.vehicleLabel
  };
}

function mapFixtureDriver(driver: (typeof mockDrivers)[number]): AdminDriverProfile {
  const user = mockUsers.find((candidate) => candidate.id === driver.userId);

  return {
    availability: driver.availability,
    contact: user?.contact,
    createdAt: new Date(0).toISOString(),
    displayName: user?.displayName,
    id: driver.id,
    isActive: driver.availability !== "INACTIVE",
    updatedAt: new Date(0).toISOString(),
    userId: driver.userId,
    vehicleLabel: driver.vehicleLabel
  };
}

function applyFilters(orders: Order[], filters?: AdminOrderFilters): Order[] {
  return orders.filter((order) => {
    const matchesService = !filters?.serviceType || order.serviceType === filters.serviceType;
    const matchesStatus = !filters?.status || order.status === filters.status;
    const matchesPayment = !filters?.paymentStatus || order.paymentStatus === filters.paymentStatus;
    const matchesAssigned = filters?.assigned === undefined || Boolean(order.assignedDriverId) === filters.assigned;

    return matchesService && matchesStatus && matchesPayment && matchesAssigned;
  });
}

function mapResult<Input, Output>(result: BackendResult<Input>, mapper: (input: Input) => Output): BackendResult<Output> {
  if (!result.ok) {
    return result;
  }

  return { ok: true, data: mapper(result.data) };
}

export function adminOrderProviderErrorMessage(error: BackendError): string {
  return error.message;
}
