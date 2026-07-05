import type { UserRole } from "@transport/shared";

import { mockNotifications } from "./mockNotifications";
import { mockOrders } from "./mockOrders";
import { mockCustomers, mockDrivers, mockUsers } from "./mockUsers";
import type { DriverProfile, Notification, Order, User } from "../types/mobile";

export function getUserById(userId: string): User | undefined {
  return mockUsers.find((user) => user.id === userId);
}

export function getCustomerIdForUser(userId: string): string | undefined {
  return mockCustomers.find((customer) => customer.userId === userId)?.id;
}

export function getDriverIdForUser(userId: string): string | undefined {
  return mockDrivers.find((driver) => driver.userId === userId)?.id;
}

export function getOrderById(orderId: string): Order | undefined {
  return mockOrders.find((order) => order.id === orderId);
}

export function getOrdersForCustomer(customerId: string): Order[] {
  return mockOrders.filter((order) => order.customerId === customerId);
}

export function getOrdersForDriver(driverId: string): Order[] {
  return mockOrders.filter((order) => order.assignedDriverId === driverId);
}

export function getOrdersForRole(role: UserRole, userId: string): Order[] {
  if (role === "ADMIN") {
    return mockOrders;
  }

  if (role === "CUSTOMER") {
    const customerId = getCustomerIdForUser(userId);
    return customerId ? getOrdersForCustomer(customerId) : [];
  }

  const driverId = getDriverIdForUser(userId);
  return driverId ? getOrdersForDriver(driverId) : [];
}

export function getNotificationsForUser(userId: string): Notification[] {
  return mockNotifications.filter((notification) => notification.recipientUserId === userId);
}

export function getAssignableDrivers(): DriverProfile[] {
  return mockDrivers.filter((driver) => driver.availability === "AVAILABLE");
}
