import type { UserRole } from "@transport/shared";

import type { DataSourceMode } from "./index";

declare const process: {
  env?: Record<string, string | undefined>;
};

export type RoleFlowDataSource = "fixture" | "backend";

export type MigrationFlowKey = "customerOrders" | "adminOrders" | "driverOrders" | "paymentReview";

export type MigrationFlags = Record<MigrationFlowKey, RoleFlowDataSource>;

// Hybrid now defaults every completed role flow to backend data. Fixture mode is
// retained only as an explicit local development fallback.
export const DEFAULT_DATA_SOURCE_MODE: DataSourceMode = "hybrid";

export const MIGRATED_BACKEND_FLOWS: MigrationFlags = {
  adminOrders: "backend",
  customerOrders: "backend",
  driverOrders: "backend",
  paymentReview: "backend"
};

export const FIXTURE_BACKED_FLOWS: MigrationFlags = {
  adminOrders: "fixture",
  customerOrders: "fixture",
  driverOrders: "fixture",
  paymentReview: "fixture"
};

export const HYBRID_MIGRATION_FLAGS: MigrationFlags = {
  ...FIXTURE_BACKED_FLOWS,
  ...MIGRATED_BACKEND_FLOWS
};

export function resolveDataSourceMode(value = process.env?.EXPO_PUBLIC_DATA_SOURCE_MODE): DataSourceMode {
  return value === "backend" || value === "fixture" || value === "hybrid" ? value : DEFAULT_DATA_SOURCE_MODE;
}

export function getMigrationFlags(mode: DataSourceMode = resolveDataSourceMode()): MigrationFlags {
  if (mode === "backend") {
    return MIGRATED_BACKEND_FLOWS;
  }

  if (mode === "fixture") {
    return FIXTURE_BACKED_FLOWS;
  }

  return HYBRID_MIGRATION_FLAGS;
}

export function isRoleFlowBackendBacked(role: UserRole, flags: MigrationFlags = getMigrationFlags()): boolean {
  if (role === "CUSTOMER") {
    return flags.customerOrders === "backend";
  }

  if (role === "DRIVER") {
    return flags.driverOrders === "backend";
  }

  return flags.adminOrders === "backend" && flags.paymentReview === "backend";
}
