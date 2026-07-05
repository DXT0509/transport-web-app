import { mockOrders } from "./mockOrders";
import { mockCustomers, mockDrivers, mockUsers } from "./mockUsers";

export const demoScenario = {
  customer: mockUsers.find((user) => user.id === "user-customer-001"),
  admin: mockUsers.find((user) => user.id === "user-admin-001"),
  driver: mockUsers.find((user) => user.id === "user-driver-001"),
  customerProfile: mockCustomers.find((customer) => customer.id === "customer-001"),
  driverProfile: mockDrivers.find((driver) => driver.id === "driver-001"),
  deliveryOrder: mockOrders.find((order) => order.id === "order-delivery-001"),
  rideOrder: mockOrders.find((order) => order.id === "order-ride-001"),
  crossRoleOrderId: "order-ride-001"
} as const;

export const demoScenarioIds = {
  customerUserId: "user-customer-001",
  adminUserId: "user-admin-001",
  driverUserId: "user-driver-001",
  customerProfileId: "customer-001",
  driverProfileId: "driver-001",
  deliveryOrderId: "order-delivery-001",
  rideOrderId: "order-ride-001",
  crossRoleOrderId: "order-ride-001"
} as const;
