import type { UserRole } from "@transport/shared";

import { mockCustomers, mockDrivers, mockUsers, primaryMockUserIds } from "../fixtures/mockUsers";
import type { CustomerProfile, DriverProfile, User } from "../types/mobile";

export type AppSession = {
  role: UserRole;
  user: User;
  customerProfile?: CustomerProfile;
  driverProfile?: DriverProfile;
};

export type MockSession = AppSession;

export const defaultMockRole: UserRole = "CUSTOMER";

export function getMockUserForRole(role: UserRole): User {
  const userIdByRole: Record<UserRole, string> = {
    CUSTOMER: primaryMockUserIds.customer,
    DRIVER: primaryMockUserIds.driver,
    ADMIN: primaryMockUserIds.admin
  };

  const user = mockUsers.find((candidate) => candidate.id === userIdByRole[role]);

  if (!user) {
    throw new Error(`Missing mock user for role ${role}`);
  }

  return user;
}

export function createMockSession(role: UserRole = defaultMockRole): MockSession {
  const user = getMockUserForRole(role);

  return {
    role,
    user,
    customerProfile: mockCustomers.find((customer) => customer.userId === user.id),
    driverProfile: mockDrivers.find((driver) => driver.userId === user.id)
  };
}
