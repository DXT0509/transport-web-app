import type {
  Assignment,
  BackendError,
  BackendResult,
  DriverProfile,
  OrderStatusEvent,
  PaymentReview,
  TransportOrder
} from "@transport/shared";

import { getSupabaseClient } from "./supabaseClient";

export type AdminOrderFilters = {
  status?: TransportOrder["status"];
  serviceType?: TransportOrder["serviceType"];
  paymentStatus?: TransportOrder["paymentStatus"];
  assigned?: boolean;
};

export type AdminOrderDetail = {
  order: TransportOrder;
  assignments: Assignment[];
  statusEvents: OrderStatusEvent[];
  paymentReview?: PaymentReview;
};

export type EligibleDriver = DriverProfile & {
  displayName?: string;
  phone?: string | null;
};

export type AdminOrdersService = {
  listOrders(filters?: AdminOrderFilters): Promise<BackendResult<AdminOrderDetail[]>>;
  getOrder(orderId: string): Promise<BackendResult<AdminOrderDetail>>;
  listEligibleDrivers(): Promise<BackendResult<EligibleDriver[]>>;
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

type DriverProfileRow = {
  id: string;
  user_id: string;
  availability: DriverProfile["availability"];
  vehicle_label: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  app_users?: {
    display_name: string;
    phone: string | null;
  } | null;
};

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

const eligibleDriversSelect = `
  id,
  user_id,
  availability,
  vehicle_label,
  is_active,
  created_at,
  updated_at,
  app_users (
    display_name,
    phone
  )
`;

export const adminOrdersService: AdminOrdersService = {
  async listOrders(filters) {
    try {
      const supabase = getSupabaseClient();
      let query = supabase.from("orders").select(orderSelect).order("created_at", { ascending: false });

      if (filters?.status) {
        query = query.eq("status", filters.status);
      }

      if (filters?.serviceType) {
        query = query.eq("service_type", filters.serviceType);
      }

      if (filters?.paymentStatus) {
        query = query.eq("payment_status", filters.paymentStatus);
      }

      const { data, error } = await query.returns<OrderRow[]>();

      if (error) {
        return { ok: false, error: mapPostgrestError(error) };
      }

      const details = (data ?? []).map(mapOrderDetailRow);
      const filteredDetails =
        filters?.assigned === undefined
          ? details
          : details.filter((detail) => detail.assignments.some((assignment) => assignment.status === "ACTIVE") === filters.assigned);

      return { ok: true, data: filteredDetails };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  },

  async getOrder(orderId) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.from("orders").select(orderSelect).eq("id", orderId).maybeSingle<OrderRow>();

      if (error) {
        return { ok: false, error: mapPostgrestError(error) };
      }

      if (!data) {
        return {
          ok: false,
          error: {
            code: "NOT_FOUND",
            message: "Order was not found or is not visible to this admin."
          }
        };
      }

      return { ok: true, data: mapOrderDetailRow(data) };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  },

  async listEligibleDrivers() {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("driver_profiles")
        .select(eligibleDriversSelect)
        .eq("is_active", true)
        .eq("availability", "AVAILABLE")
        .order("created_at", { ascending: true })
        .returns<DriverProfileRow[]>();

      if (error) {
        return { ok: false, error: mapPostgrestError(error) };
      }

      return { ok: true, data: (data ?? []).map(mapDriverProfileRow) };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  }
};

export function mapOrderRow(row: OrderRow): TransportOrder {
  return {
    clientRequestId: row.client_request_id,
    createdAt: row.created_at,
    customerId: row.customer_id,
    destinationAddress: row.destination_address,
    destinationContactName: row.destination_contact_name,
    destinationContactPhone: row.destination_contact_phone,
    destinationInstructions: row.destination_instructions,
    destinationLabel: row.destination_label,
    id: row.id,
    notes: row.notes,
    paymentStatus: row.payment_status,
    pickupAddress: row.pickup_address,
    pickupContactName: row.pickup_contact_name,
    pickupContactPhone: row.pickup_contact_phone,
    pickupInstructions: row.pickup_instructions,
    pickupLabel: row.pickup_label,
    schedulePreference: row.schedule_preference,
    serviceType: row.service_type,
    status: row.status,
    updatedAt: row.updated_at,
    version: row.version
  };
}

function mapOrderDetailRow(row: OrderRow): AdminOrderDetail {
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

function mapDriverProfileRow(row: DriverProfileRow): EligibleDriver {
  return {
    availability: row.availability,
    createdAt: row.created_at,
    displayName: row.app_users?.display_name,
    id: row.id,
    isActive: row.is_active,
    phone: row.app_users?.phone,
    updatedAt: row.updated_at,
    userId: row.user_id,
    vehicleLabel: row.vehicle_label
  };
}

export function mapPostgrestError(error: { code?: string; message: string }): BackendError {
  const message = error.message.toLowerCase();

  if (message.includes("stale order version")) {
    return { code: "STALE_VERSION", message: "This order changed before the assignment was saved. Refresh the order and try again." };
  }

  if (error.code === "PGRST116" || message.includes("not found")) {
    return { code: "NOT_FOUND", message: error.message };
  }

  if (error.code === "42501" || message.includes("only active admin") || message.includes("permission denied")) {
    return { code: "DENIED", message: error.message };
  }

  if (error.code === "23514" || error.code === "23502" || error.code === "22P02" || message.includes("eligible") || message.includes("required")) {
    return { code: "VALIDATION", message: error.message };
  }

  return { code: "UNKNOWN", message: error.message };
}

export function mapException(error: unknown): BackendError {
  const message = error instanceof Error ? error.message : "Unexpected admin order backend error.";
  return {
    code: message.includes("EXPO_PUBLIC_SUPABASE") ? "UNAUTHENTICATED" : "UNKNOWN",
    message
  };
}
