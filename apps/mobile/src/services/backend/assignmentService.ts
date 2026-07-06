import type { Assignment, BackendResult } from "@transport/shared";

import { mapException, mapPostgrestError } from "./adminOrdersService";
import { getSupabaseClient } from "./supabaseClient";

export type AssignDriverInput = {
  orderId: string;
  driverId: string;
  expectedVersion: number;
  reason?: string;
};

type AssignmentRow = {
  id: string;
  order_id: string;
  driver_id: string;
  assigned_by_user_id: string;
  status: Assignment["status"];
  assigned_at: string;
  ended_at: string | null;
  reason: string | null;
};

export type AssignmentService = {
  assignDriver(input: AssignDriverInput): Promise<BackendResult<Assignment>>;
};

const assignmentSelect = `
  id,
  order_id,
  driver_id,
  assigned_by_user_id,
  status,
  assigned_at,
  ended_at,
  reason
`;

export const assignmentService: AssignmentService = {
  async assignDriver(input) {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.rpc("assign_driver", {
        p_driver_id: input.driverId,
        p_expected_version: input.expectedVersion,
        p_order_id: input.orderId,
        p_reason: input.reason ?? null
      });

      if (error) {
        return { ok: false, error: mapPostgrestError(error) };
      }

      const { data: assignment, error: assignmentError } = await supabase
        .from("assignments")
        .select(assignmentSelect)
        .eq("order_id", input.orderId)
        .eq("status", "ACTIVE")
        .maybeSingle<AssignmentRow>();

      if (assignmentError) {
        return { ok: false, error: mapPostgrestError(assignmentError) };
      }

      if (!assignment) {
        return {
          ok: false,
          error: {
            code: "UNKNOWN",
            message: "Driver was assigned, but the active assignment could not be loaded."
          }
        };
      }

      return { ok: true, data: mapAssignmentRow(assignment) };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  }
};

function mapAssignmentRow(row: AssignmentRow): Assignment {
  return {
    assignedAt: row.assigned_at,
    assignedByUserId: row.assigned_by_user_id,
    driverId: row.driver_id,
    endedAt: row.ended_at,
    id: row.id,
    orderId: row.order_id,
    reason: row.reason,
    status: row.status
  };
}
