import type { UserRole } from "@transport/shared";

export type SharedScreenId = "signIn" | "roleHome" | "notifications" | "profile";

export type CustomerScreenId =
  | "customerHome"
  | "customerCreateOrder"
  | "customerOrderReview"
  | "customerOrderDetail"
  | "customerOrderHistory";

export type DriverScreenId =
  | "driverHome"
  | "driverAssignedOrderDetail"
  | "driverStatusConfirmation"
  | "driverOrderHistory";

export type AdminScreenId =
  | "adminDashboard"
  | "adminOrderList"
  | "adminOrderDetail"
  | "adminAssignDriver"
  | "adminQrPaymentReview"
  | "adminDriverList";

export type AppScreenId = SharedScreenId | CustomerScreenId | DriverScreenId | AdminScreenId;

export type AppRoute = {
  id: AppScreenId;
  title: string;
  role?: UserRole;
};

export const roleHomeScreen: Record<UserRole, AppScreenId> = {
  CUSTOMER: "customerHome",
  DRIVER: "driverHome",
  ADMIN: "adminDashboard"
};
