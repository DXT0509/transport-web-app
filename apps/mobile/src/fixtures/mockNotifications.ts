import type { Notification } from "../types/mobile";

export const mockNotifications: Notification[] = [
  {
    id: "notification-001",
    recipientUserId: "user-customer-001",
    orderId: "order-ride-001",
    type: "ASSIGNMENT",
    title: "Driver assigned",
    message: "An Tran has been assigned to your ride order.",
    read: false,
    createdAt: "2026-07-05T09:35:00.000Z"
  },
  {
    id: "notification-002",
    recipientUserId: "user-driver-001",
    orderId: "order-ride-001",
    type: "ASSIGNMENT",
    title: "New assigned order",
    message: "You have a ride order from Home to Airport.",
    read: false,
    createdAt: "2026-07-05T09:35:00.000Z"
  },
  {
    id: "notification-003",
    recipientUserId: "user-admin-001",
    orderId: "order-ride-001",
    type: "PAYMENT",
    title: "QR payment pending review",
    message: "Order order-ride-001 has payment evidence awaiting confirmation.",
    read: false,
    createdAt: "2026-07-05T09:40:00.000Z"
  },
  {
    id: "notification-004",
    recipientUserId: "user-customer-001",
    orderId: "order-delivery-002",
    type: "STATUS",
    title: "Delivery completed",
    message: "Your delivery order was completed successfully.",
    read: true,
    createdAt: "2026-07-04T11:00:00.000Z"
  },
  {
    id: "notification-005",
    recipientUserId: "user-admin-001",
    orderId: "order-delivery-001",
    type: "CANCELLATION",
    title: "Cancellation example",
    message: "Use this mock notification to validate cancellation alert styling.",
    read: true,
    createdAt: "2026-07-04T12:00:00.000Z"
  }
];
