import type { Assignment, BackendError, BackendResult, OrderStatus, OrderStatusEvent, PaymentReview, TransportOrder } from "@transport/shared";

import { mapException, mapPostgrestError, mapOrderRow } from "./adminOrdersService";
import { getSupabaseClient } from "./supabaseClient";

export type UpdateDriverStatusInput = {
  orderId: string;
  newStatus: OrderStatus;
  expectedVersion: number;
  note?: string;
};

export type DriverOrderDetail = {
  order: TransportOrder;
  assignments: Assignment[];
  statusEvents: OrderStatusEvent[];
  paymentReview?: PaymentReview;
};

export type DriverOrdersService = {
  listAssignedOrders(): Promise<BackendResult<DriverOrderDetail[]>>;
  listOrderHistory(): Promise<BackendResult<DriverOrderDetail[]>>;
  getOrder(orderId: string): Promise<BackendResult<DriverOrderDetail>>;
  updateStatus(input: UpdateDriverStatusInput): Promise<BackendResult<DriverOrderDetail>>;
};

type OrderRow = {
  id: string;
  customer_id: string;
  service_type: TransportOrder["serviceType"];
  status: TransportOrder["status"];
  payment_status: TransportOrder["paymentStatus"];
  pickup_label: string | null;
  pickup_address: string;
  pickup_contact_name: string;
  pickup_contact_phone: string;
  pickup_instructions: string | null;
  destination_label: string | null;
  destination_address: string;
  destination_contact_name: string;
  destination_contact_phone: string;
  destination_instructions: string | null;
  schedule_preference: string;
  notes: string | null;
  client_request_id: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  assignments?: AssignmentRow[] | null;
  order_status_events?: OrderStatusEventRow[] | null;
  payment_reviews?: PaymentReviewRow[] | null;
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

type OrderStatusEventRow = {
  id: string;
  order_id: string;
  previous_status: OrderStatusEvent["previousStatus"];
  new_status: OrderStatusEvent["newStatus"];
  actor_user_id: string;
  actor_role: OrderStatusEvent["actorRole"];
  note: string | null;
  created_at: string;
};

type PaymentReviewRow = {
  id: string;
  order_id: string;
  evidence_reference: string;
  status: PaymentReview["status"];
  reviewed_by_user_id: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
};

const terminalStatuses = ["COMPLETED", "CANCELLED", "REJECTED"] as const;

const orderSelect = `
  id,
  customer_id,
  service_type,
  status,
  payment_status,
  pickup_label,
  pickup_address,
  pickup_contact_name,
  pickup_contact_phone,
  pickup_instructions,
  destination_label,
  destination_address,
  destination_contact_name,
  destination_contact_phone,
  destination_instructions,
  schedule_preference,
  notes,
  client_request_id,
  version,
  created_at,
  updated_at,
  assignments (
    id,
    order_id,
    driver_id,
    assigned_by_user_id,
    status,
    assigned_at,
    ended_at,
    reason
  ),
  order_status_events (
    id,
    order_id,
    previous_status,
    new_status,
    actor_user_id,
    actor_role,
    note,
    created_at
  ),
  payment_reviews (
    id,
    order_id,
    evidence_reference,
    status,
    reviewed_by_user_id,
    reviewed_at,
    rejection_reason,
    created_at,
    updated_at
  )
`;

export const driverOrdersService: DriverOrdersService = {
  async listAssignedOrders() {
    const result = await listVisibleDriverOrders();

    if (!result.ok) {
      return result;
    }

    return {
      ok: true,
      data: result.data.filter((detail) => hasActiveAssignment(detail) && !isTerminalStatus(detail.order.status))
    };
  },

  async listOrderHistory() {
    const result = await listVisibleDriverOrders();

    if (!result.ok) {
      return result;
    }

    return {
      ok: true,
      data: result.data.filter((detail) => isTerminalStatus(detail.order.status) || !hasActiveAssignment(detail))
    };
  },

  async getOrder(orderId) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.from("orders").select(orderSelect).eq("id", orderId).maybeSingle<OrderRow>();

      if (error) {
        return { ok: false, error: mapDriverPostgrestError(error) };
      }

      if (!data) {
        return {
          ok: false,
          error: {
            code: "NOT_FOUND",
            message: "Order was not found or is not assigned to this driver."
          }
        };
      }

      return { ok: true, data: mapOrderDetailRow(data) };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  },

  async updateStatus(input) {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.rpc("update_driver_status", {
        p_expected_version: input.expectedVersion,
        p_new_status: input.newStatus,
        p_note: input.note ?? null,
        p_order_id: input.orderId
      });

      if (error) {
        return { ok: false, error: mapDriverPostgrestError(error) };
      }

      return this.getOrder(input.orderId);
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  }
};

async function listVisibleDriverOrders(): Promise<BackendResult<DriverOrderDetail[]>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from("orders").select(orderSelect).order("updated_at", { ascending: false }).returns<OrderRow[]>();

    if (error) {
      return { ok: false, error: mapDriverPostgrestError(error) };
    }

    return { ok: true, data: (data ?? []).map(mapOrderDetailRow) };
  } catch (error) {
    return { ok: false, error: mapException(error) };
  }
}

function mapOrderDetailRow(row: OrderRow): DriverOrderDetail {
  const assignments = [...(row.assignments ?? [])].map(mapAssignmentRow).sort((left, right) => right.assignedAt.localeCompare(left.assignedAt));
  const statusEvents = [...(row.order_status_events ?? [])].map(mapOrderStatusEventRow).sort((left, right) => left.createdAt.localeCompare(right.createdAt));
  const paymentReview = [...(row.payment_reviews ?? [])].sort((left, right) => right.created_at.localeCompare(left.created_at))[0];

  return {
    assignments,
    order: mapOrderRow(row),
    paymentReview: paymentReview ? mapPaymentReviewRow(paymentReview) : undefined,
    statusEvents
  };
}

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

function mapOrderStatusEventRow(row: OrderStatusEventRow): OrderStatusEvent {
  return {
    actorRole: row.actor_role,
    actorUserId: row.actor_user_id,
    createdAt: row.created_at,
    id: row.id,
    newStatus: row.new_status,
    note: row.note,
    orderId: row.order_id,
    previousStatus: row.previous_status
  };
}

function mapPaymentReviewRow(row: PaymentReviewRow): PaymentReview {
  return {
    createdAt: row.created_at,
    evidenceReference: row.evidence_reference,
    id: row.id,
    orderId: row.order_id,
    rejectionReason: row.rejection_reason,
    reviewedAt: row.reviewed_at,
    reviewedByUserId: row.reviewed_by_user_id,
    status: row.status,
    updatedAt: row.updated_at
  };
}

function hasActiveAssignment(detail: DriverOrderDetail): boolean {
  return detail.assignments.some((assignment) => assignment.status === "ACTIVE");
}

function isTerminalStatus(status: OrderStatus): boolean {
  return terminalStatuses.includes(status as (typeof terminalStatuses)[number]);
}

function mapDriverPostgrestError(error: { code?: string; message: string }): BackendError {
  const message = error.message.toLowerCase();

  if (message.includes("driver status transition is not allowed")) {
    return { code: "VALIDATION", message: "That status transition is not allowed for this order." };
  }

  if (message.includes("actively assigned")) {
    return { code: "DENIED", message: "This driver is not actively assigned to the order." };
  }

  return mapPostgrestError(error);
}
