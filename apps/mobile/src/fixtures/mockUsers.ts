import type { CustomerProfile, DriverProfile, User } from "../types/mobile";

export const mockUsers: User[] = [
  {
    id: "user-customer-001",
    role: "CUSTOMER",
    displayName: "Mai Nguyen",
    contact: "+84 900 100 001",
    active: true
  },
  {
    id: "user-driver-001",
    role: "DRIVER",
    displayName: "An Tran",
    contact: "+84 900 200 001",
    active: true
  },
  {
    id: "user-driver-002",
    role: "DRIVER",
    displayName: "Binh Le",
    contact: "+84 900 200 002",
    active: true
  },
  {
    id: "user-driver-003",
    role: "DRIVER",
    displayName: "Chi Pham",
    contact: "+84 900 200 003",
    active: true
  },
  {
    id: "user-admin-001",
    role: "ADMIN",
    displayName: "Ops Admin",
    contact: "ops@example.local",
    active: true
  }
];

export const mockCustomers: CustomerProfile[] = [
  {
    id: "customer-001",
    userId: "user-customer-001",
    defaultContactName: "Mai Nguyen",
    defaultContactPhone: "+84 900 100 001"
  }
];

export const mockDrivers: DriverProfile[] = [
  {
    id: "driver-001",
    userId: "user-driver-001",
    availability: "AVAILABLE",
    vehicleLabel: "Bike 59A1-100.01"
  },
  {
    id: "driver-002",
    userId: "user-driver-002",
    availability: "BUSY",
    vehicleLabel: "Car 51F-202.02"
  },
  {
    id: "driver-003",
    userId: "user-driver-003",
    availability: "INACTIVE",
    vehicleLabel: "Van 60C-303.03"
  }
];

export const primaryMockUserIds = {
  customer: "user-customer-001",
  driver: "user-driver-001",
  admin: "user-admin-001"
} as const;
