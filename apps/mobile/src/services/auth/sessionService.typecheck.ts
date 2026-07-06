import type { AuthenticatedSession } from "./sessionService";

const compileTimeCustomerSession = {
  appUser: {
    authUserId: "auth-customer",
    createdAt: "2026-01-01T00:00:00.000Z",
    displayName: "Seed Customer",
    id: "app-customer",
    isActive: true,
    phone: "+66000000001",
    role: "CUSTOMER",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  customerProfile: {
    defaultContactName: "Seed Customer",
    defaultContactPhone: "+66000000001",
    id: "customer-profile",
    userId: "app-customer"
  },
  role: "CUSTOMER",
  source: "backend",
  user: {
    active: true,
    contact: "+66000000001",
    displayName: "Seed Customer",
    id: "app-customer",
    role: "CUSTOMER"
  }
} satisfies AuthenticatedSession;

const compileTimeAdminSession = {
  appUser: {
    authUserId: "auth-admin",
    createdAt: "2026-01-01T00:00:00.000Z",
    displayName: "Seed Admin",
    id: "app-admin",
    isActive: true,
    phone: "+66000000003",
    role: "ADMIN",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  role: "ADMIN",
  source: "backend",
  user: {
    active: true,
    contact: "+66000000003",
    displayName: "Seed Admin",
    id: "app-admin",
    role: "ADMIN"
  }
} satisfies AuthenticatedSession;

export const authSessionTypecheckFixtures = [compileTimeCustomerSession, compileTimeAdminSession] as const;
