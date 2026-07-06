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

export const DRIVER_AVAILABILITIES = ["AVAILABLE", "BUSY", "INACTIVE"] as const;
export type DriverAvailability = (typeof DRIVER_AVAILABILITIES)[number];

export const ASSIGNMENT_STATUSES = ["ACTIVE", "INACTIVE"] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export type BaseUser = {
  id: string;
  role: UserRole;
};

export type AppUser = BaseUser & {
  authUserId: string;
  displayName: string;
  phone?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomerProfile = {
  id: string;
  userId: string;
  defaultContactName?: string | null;
  defaultContactPhone?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DriverProfile = {
  id: string;
  userId: string;
  availability: DriverAvailability;
  vehicleLabel?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TransportOrder = {
  id: string;
  customerId: string;
  serviceType: ServiceType;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  pickupLabel?: string | null;
  pickupAddress: string;
  pickupContactName: string;
  pickupContactPhone: string;
  pickupInstructions?: string | null;
  destinationLabel?: string | null;
  destinationAddress: string;
  destinationContactName: string;
  destinationContactPhone: string;
  destinationInstructions?: string | null;
  schedulePreference: string;
  notes?: string | null;
  clientRequestId?: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type Assignment = {
  id: string;
  orderId: string;
  driverId: string;
  assignedByUserId: string;
  status: AssignmentStatus;
  assignedAt: string;
  endedAt?: string | null;
  reason?: string | null;
};

export type OrderStatusEvent = {
  id: string;
  orderId: string;
  previousStatus?: OrderStatus | null;
  newStatus: OrderStatus;
  actorUserId: string;
  actorRole: UserRole;
  note?: string | null;
  createdAt: string;
};

export type PaymentReview = {
  id: string;
  orderId: string;
  evidenceReference: string;
  status: Extract<PaymentStatus, "PENDING_REVIEW" | "CONFIRMED" | "REJECTED">;
  reviewedByUserId?: string | null;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BackendResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: BackendError };

export type BackendError = {
  code: "UNAUTHENTICATED" | "DENIED" | "NOT_FOUND" | "STALE_VERSION" | "VALIDATION" | "UNKNOWN";
  message: string;
};
