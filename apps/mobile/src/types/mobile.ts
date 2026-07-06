import type { BaseUser, OrderStatus, PaymentStatus, ServiceType, UserRole } from "@transport/shared";

export type DriverAvailability = "AVAILABLE" | "BUSY" | "INACTIVE";

export type NotificationType = "ASSIGNMENT" | "STATUS" | "PAYMENT" | "CANCELLATION" | "GENERAL";

export type User = BaseUser & {
  displayName: string;
  contact: string;
  active: boolean;
};

export type CustomerProfile = {
  id: string;
  userId: string;
  defaultContactName: string;
  defaultContactPhone: string;
};

export type DriverProfile = {
  id: string;
  userId: string;
  availability: DriverAvailability;
  vehicleLabel: string;
};

export type LocationDetail = {
  label: string;
  address: string;
  contactName: string;
  contactPhone: string;
  instructions?: string;
};

export type OrderStatusEvent = {
  id: string;
  orderId: string;
  previousStatus?: OrderStatus;
  newStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  timestamp: string;
  note?: string;
};

export type PaymentReview = {
  id: string;
  orderId: string;
  evidenceLabel: string;
  status: PaymentStatus;
  reviewedByAdminId?: string;
  reviewedAt?: string;
  rejectionReason?: string;
};

export type Assignment = {
  id: string;
  orderId: string;
  driverId: string;
  assignedByAdminId: string;
  assignedAt: string;
  active: boolean;
  reason?: string;
};

export type AssignedDriverSummary = {
  id: string;
  displayName?: string;
  vehicleLabel?: string;
};

export type Order = {
  id: string;
  serviceType: ServiceType;
  customerId: string;
  assignedDriverId?: string;
  assignedDriver?: AssignedDriverSummary;
  pickup: LocationDetail;
  destination: LocationDetail;
  notes?: string;
  schedulePreference: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  version?: number;
  createdAt: string;
  updatedAt: string;
  assignments: Assignment[];
  statusEvents: OrderStatusEvent[];
  paymentReview?: PaymentReview;
};

export type Notification = {
  id: string;
  recipientUserId: string;
  orderId?: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};
