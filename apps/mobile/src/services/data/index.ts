import type { AppUser, BackendResult, DriverProfile, OrderStatus, PaymentReview, TransportOrder } from "@transport/shared";

export type DataSourceMode = "fixture" | "hybrid" | "backend";

export type AuthSessionProvider = {
  getCurrentUser(): Promise<BackendResult<AppUser>>;
};

export type CustomerOrdersProvider = {
  createOrder(input: CustomerOrderDraft): Promise<BackendResult<TransportOrder>>;
  listActiveOrders(): Promise<BackendResult<TransportOrder[]>>;
  listOrderHistory(): Promise<BackendResult<TransportOrder[]>>;
  getOrder(orderId: string): Promise<BackendResult<TransportOrder>>;
};

export type CustomerOrderDraft = Omit<
  TransportOrder,
  "id" | "customerId" | "status" | "paymentStatus" | "version" | "createdAt" | "updatedAt"
>;

export { createCustomerOrdersProvider, createFixtureCustomerOrdersProvider } from "./customerOrdersProvider";
export type { CustomerOrdersDataProvider } from "./customerOrdersProvider";

export type AdminOrderProviderFilters = {
  status?: OrderStatus;
  serviceType?: TransportOrder["serviceType"];
  paymentStatus?: TransportOrder["paymentStatus"];
  assigned?: boolean;
};

export { createAdminOrdersProvider, createFixtureAdminOrdersProvider } from "./adminOrdersProvider";
export type { AdminDriverProfile, AdminOrdersDataProvider } from "./adminOrdersProvider";

export type DriverAssignmentsProvider = {
  listAssignedOrders(): Promise<BackendResult<TransportOrder[]>>;
  listOrderHistory(): Promise<BackendResult<TransportOrder[]>>;
  getOrder(orderId: string): Promise<BackendResult<TransportOrder>>;
};

export { createDriverOrdersProvider, createFixtureDriverOrdersProvider, getAllowedDriverStatusTransitions } from "./driverOrdersProvider";
export type { DriverOrdersDataProvider } from "./driverOrdersProvider";

export type PaymentReviewProvider = {
  listPendingReviews(): Promise<BackendResult<PaymentReview[]>>;
  getReview(orderId: string): Promise<BackendResult<PaymentReview | null>>;
};

export { createPaymentReviewProvider } from "./paymentReviewProvider";
export type { PaymentReviewDataProvider } from "./paymentReviewProvider";
