import type { BackendError, BackendResult, TransportOrder } from "@transport/shared";

import { mockOrders } from "../../fixtures/mockOrders";
import { mockDrivers, mockUsers } from "../../fixtures/mockUsers";
import type { Order } from "../../types/mobile";
import { customerOrdersService, type CustomerOrdersService } from "../backend/customerOrdersService";

export type CustomerOrderViewDraft = Omit<
  TransportOrder,
  "id" | "customerId" | "status" | "paymentStatus" | "version" | "createdAt" | "updatedAt"
>;

export type CustomerOrdersDataProvider = {
  createOrder(input: CustomerOrderViewDraft): Promise<BackendResult<Order>>;
  listActiveOrders(): Promise<BackendResult<Order[]>>;
  listOrderHistory(): Promise<BackendResult<Order[]>>;
  getOrder(orderId: string): Promise<BackendResult<Order>>;
};

const terminalStatuses = ["COMPLETED", "CANCELLED", "REJECTED"] as const;

export function createCustomerOrdersProvider(service: CustomerOrdersService = customerOrdersService): CustomerOrdersDataProvider {
  return {
    async createOrder(input) {
      const result = await service.createOrder(input);
      return mapResult(result, mapTransportOrderToMobileOrder);
    },

    async listActiveOrders() {
      const result = await service.listOrders();

      if (!result.ok) {
        return result;
      }

      return {
        ok: true,
        data: result.data.filter((order) => !isTerminalStatus(order.status)).map(mapTransportOrderToMobileOrder)
      };
    },

    async listOrderHistory() {
      const result = await service.listOrders();

      if (!result.ok) {
        return result;
      }

      return {
        ok: true,
        data: result.data.filter((order) => isTerminalStatus(order.status)).map(mapTransportOrderToMobileOrder)
      };
    },

    async getOrder(orderId) {
      const result = await service.getOrder(orderId);
      return mapResult(result, mapTransportOrderToMobileOrder);
    }
  };
}

export function createFixtureCustomerOrdersProvider(customerId: string): CustomerOrdersDataProvider {
  return {
    async createOrder(input) {
      const now = new Date().toISOString();
      const orderId = `order-local-${Date.now()}`;
      const order: Order = {
        assignments: [],
        createdAt: now,
        customerId,
        destination: {
          address: input.destinationAddress,
          contactName: input.destinationContactName,
          contactPhone: input.destinationContactPhone,
          instructions: input.destinationInstructions ?? undefined,
          label: input.destinationLabel ?? "Destination"
        },
        id: orderId,
        notes: input.notes ?? undefined,
        paymentStatus: "NOT_SUBMITTED",
        pickup: {
          address: input.pickupAddress,
          contactName: input.pickupContactName,
          contactPhone: input.pickupContactPhone,
          instructions: input.pickupInstructions ?? undefined,
          label: input.pickupLabel ?? "Pickup"
        },
        schedulePreference: input.schedulePreference,
        serviceType: input.serviceType,
        status: "SUBMITTED",
        statusEvents: [
          {
            actorId: customerId,
            actorRole: "CUSTOMER",
            id: `event-local-${Date.now()}`,
            newStatus: "SUBMITTED",
            note: "Customer submitted fallback mock order.",
            orderId,
            timestamp: now
          }
        ],
        updatedAt: now
      };

      return { ok: true, data: order };
    },

    async listActiveOrders() {
      return { ok: true, data: mockOrders.filter((order) => order.customerId === customerId && !isTerminalStatus(order.status)).map(enrichFixtureOrder) };
    },

    async listOrderHistory() {
      return { ok: true, data: mockOrders.filter((order) => order.customerId === customerId && isTerminalStatus(order.status)).map(enrichFixtureOrder) };
    },

    async getOrder(orderId) {
      const order = mockOrders.find((candidate) => candidate.id === orderId && candidate.customerId === customerId);

      if (!order) {
        return {
          ok: false,
          error: {
            code: "NOT_FOUND",
            message: "Fallback customer order was not found."
          }
        };
      }

      return { ok: true, data: enrichFixtureOrder(order) };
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

function mapTransportOrderToMobileOrder(order: TransportOrder): Order {
  return {
    assignments: [],
    createdAt: order.createdAt,
    customerId: order.customerId,
    destination: {
      address: order.destinationAddress,
      contactName: order.destinationContactName,
      contactPhone: order.destinationContactPhone,
      instructions: order.destinationInstructions ?? undefined,
      label: order.destinationLabel ?? "Destination"
    },
    id: order.id,
    notes: order.notes ?? undefined,
    paymentStatus: order.paymentStatus,
    pickup: {
      address: order.pickupAddress,
      contactName: order.pickupContactName,
      contactPhone: order.pickupContactPhone,
      instructions: order.pickupInstructions ?? undefined,
      label: order.pickupLabel ?? "Pickup"
    },
    schedulePreference: order.schedulePreference,
    serviceType: order.serviceType,
    status: order.status,
    statusEvents: [
      {
        actorId: order.customerId,
        actorRole: "CUSTOMER",
        id: `${order.id}-submitted`,
        newStatus: "SUBMITTED",
        note: "Customer submitted order.",
        orderId: order.id,
        timestamp: order.createdAt
      }
    ],
    updatedAt: order.updatedAt
  };
}

function mapResult<Input, Output>(result: BackendResult<Input>, mapper: (input: Input) => Output): BackendResult<Output> {
  if (!result.ok) {
    return result;
  }

  return { ok: true, data: mapper(result.data) };
}

function isTerminalStatus(status: TransportOrder["status"]): boolean {
  return terminalStatuses.includes(status as (typeof terminalStatuses)[number]);
}

export function customerOrderProviderErrorMessage(error: BackendError): string {
  return error.message;
}
