export const USER_ROLES = ["CUSTOMER", "DRIVER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const SERVICE_TYPES = ["DELIVERY", "RIDE"] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

export const ORDER_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "ASSIGNED",
  "ACCEPTED",
  "EN_ROUTE_TO_PICKUP",
  "PICKED_UP",
  "EN_ROUTE_TO_DESTINATION",
  "COMPLETED",
  "CANCELLED",
  "REJECTED"
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "NOT_SUBMITTED",
  "PENDING_REVIEW",
  "CONFIRMED",
  "REJECTED"
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type BaseUser = {
  id: string;
  role: UserRole;
};
