import type { LocationDetail, Order, OrderStatusEvent } from "../types/mobile";

const warehousePickup: LocationDetail = {
  label: "Warehouse",
  address: "12 Nguyen Trai, District 1",
  contactName: "Mai Nguyen",
  contactPhone: "+84 900 100 001",
  instructions: "Meet at the front gate."
};

const officeDestination: LocationDetail = {
  label: "Office",
  address: "88 Le Loi, District 3",
  contactName: "Reception",
  contactPhone: "+84 900 300 001",
  instructions: "Leave package at reception desk."
};

const homePickup: LocationDetail = {
  label: "Home",
  address: "22 Pasteur, District 1",
  contactName: "Mai Nguyen",
  contactPhone: "+84 900 100 001"
};

const airportDestination: LocationDetail = {
  label: "Airport",
  address: "Tan Son Nhat Domestic Terminal",
  contactName: "Mai Nguyen",
  contactPhone: "+84 900 100 001",
  instructions: "Passenger has one suitcase."
};

function event(
  id: string,
  orderId: string,
  newStatus: OrderStatusEvent["newStatus"],
  actorId: string,
  actorRole: OrderStatusEvent["actorRole"],
  timestamp: string,
  previousStatus?: OrderStatusEvent["previousStatus"],
  note?: string
): OrderStatusEvent {
  return { id, orderId, previousStatus, newStatus, actorId, actorRole, timestamp, note };
}

export const mockOrders: Order[] = [
  {
    id: "order-delivery-001",
    serviceType: "DELIVERY",
    customerId: "customer-001",
    assignedDriverId: undefined,
    pickup: warehousePickup,
    destination: officeDestination,
    notes: "Fragile documents.",
    schedulePreference: "Today, 14:00",
    status: "SUBMITTED",
    paymentStatus: "PENDING_REVIEW",
    createdAt: "2026-07-05T08:00:00.000Z",
    updatedAt: "2026-07-05T08:00:00.000Z",
    assignments: [],
    statusEvents: [
      event("event-001", "order-delivery-001", "SUBMITTED", "user-customer-001", "CUSTOMER", "2026-07-05T08:00:00.000Z", undefined, "Customer submitted delivery order.")
    ],
    paymentReview: {
      id: "payment-review-003",
      orderId: "order-delivery-001",
      evidenceLabel: "QR transfer screenshot #003",
      status: "PENDING_REVIEW"
    }
  },
  {
    id: "order-ride-001",
    serviceType: "RIDE",
    customerId: "customer-001",
    assignedDriverId: "driver-001",
    pickup: homePickup,
    destination: airportDestination,
    notes: "Call on arrival.",
    schedulePreference: "Today, 18:30",
    status: "ASSIGNED",
    paymentStatus: "PENDING_REVIEW",
    createdAt: "2026-07-05T09:15:00.000Z",
    updatedAt: "2026-07-05T09:35:00.000Z",
    assignments: [
      {
        id: "assignment-001",
        orderId: "order-ride-001",
        driverId: "driver-001",
        assignedByAdminId: "user-admin-001",
        assignedAt: "2026-07-05T09:35:00.000Z",
        active: true
      }
    ],
    statusEvents: [
      event("event-002", "order-ride-001", "SUBMITTED", "user-customer-001", "CUSTOMER", "2026-07-05T09:15:00.000Z"),
      event("event-003", "order-ride-001", "ASSIGNED", "user-admin-001", "ADMIN", "2026-07-05T09:35:00.000Z", "SUBMITTED", "Assigned to An Tran.")
    ],
    paymentReview: {
      id: "payment-review-001",
      orderId: "order-ride-001",
      evidenceLabel: "QR transfer screenshot #001",
      status: "PENDING_REVIEW"
    }
  },
  {
    id: "order-delivery-002",
    serviceType: "DELIVERY",
    customerId: "customer-001",
    assignedDriverId: "driver-002",
    pickup: {
      label: "Shop",
      address: "5 Hai Ba Trung, District 1",
      contactName: "Shop Counter",
      contactPhone: "+84 900 400 002"
    },
    destination: {
      label: "Customer Lobby",
      address: "19 Dien Bien Phu, Binh Thanh",
      contactName: "Lobby Guard",
      contactPhone: "+84 900 500 002"
    },
    notes: "Small parcel.",
    schedulePreference: "Now",
    status: "COMPLETED",
    paymentStatus: "CONFIRMED",
    createdAt: "2026-07-04T10:00:00.000Z",
    updatedAt: "2026-07-04T11:00:00.000Z",
    assignments: [
      {
        id: "assignment-002",
        orderId: "order-delivery-002",
        driverId: "driver-002",
        assignedByAdminId: "user-admin-001",
        assignedAt: "2026-07-04T10:05:00.000Z",
        active: true
      }
    ],
    statusEvents: [
      event("event-004", "order-delivery-002", "SUBMITTED", "user-customer-001", "CUSTOMER", "2026-07-04T10:00:00.000Z"),
      event("event-005", "order-delivery-002", "ASSIGNED", "user-admin-001", "ADMIN", "2026-07-04T10:05:00.000Z", "SUBMITTED"),
      event("event-006", "order-delivery-002", "COMPLETED", "user-driver-002", "DRIVER", "2026-07-04T11:00:00.000Z", "EN_ROUTE_TO_DESTINATION")
    ],
    paymentReview: {
      id: "payment-review-002",
      orderId: "order-delivery-002",
      evidenceLabel: "QR transfer screenshot #002",
      status: "CONFIRMED",
      reviewedByAdminId: "user-admin-001",
      reviewedAt: "2026-07-04T10:30:00.000Z"
    }
  }
];
