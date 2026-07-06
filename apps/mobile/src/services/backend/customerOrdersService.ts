import type { BackendError, BackendResult, TransportOrder } from "@transport/shared";

import { getSupabaseClient } from "./supabaseClient";

export type CreateCustomerOrderInput = Omit<
  TransportOrder,
  "id" | "customerId" | "status" | "paymentStatus" | "version" | "createdAt" | "updatedAt"
>;

export type CustomerOrdersService = {
  createOrder(input: CreateCustomerOrderInput): Promise<BackendResult<TransportOrder>>;
  listOrders(): Promise<BackendResult<TransportOrder[]>>;
  getOrder(orderId: string): Promise<BackendResult<TransportOrder>>;
};

type CustomerProfileRow = {
  id: string;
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
  updated_at
`;

export const customerOrdersService: CustomerOrdersService = {
  async createOrder(input) {
    const validationError = validateOrderInput(input);

    if (validationError) {
      return { ok: false, error: validationError };
    }

    try {
      const customerResult = await getCurrentCustomerProfileId();

      if (!customerResult.ok) {
        return customerResult;
      }

      const supabase = getSupabaseClient();
      const insertPayload = {
        client_request_id: input.clientRequestId ?? null,
        customer_id: customerResult.data,
        destination_address: input.destinationAddress.trim(),
        destination_contact_name: input.destinationContactName.trim(),
        destination_contact_phone: input.destinationContactPhone.trim(),
        destination_instructions: nullableTrim(input.destinationInstructions),
        destination_label: nullableTrim(input.destinationLabel),
        notes: nullableTrim(input.notes),
        pickup_address: input.pickupAddress.trim(),
        pickup_contact_name: input.pickupContactName.trim(),
        pickup_contact_phone: input.pickupContactPhone.trim(),
        pickup_instructions: nullableTrim(input.pickupInstructions),
        pickup_label: nullableTrim(input.pickupLabel),
        schedule_preference: input.schedulePreference.trim(),
        service_type: input.serviceType
      };

      const { data, error } = await supabase.from("orders").insert(insertPayload).select(orderSelect).single<OrderRow>();

      if (error) {
        if (isDuplicateClientRequest(error) && input.clientRequestId) {
          return findOrderByClientRequestId(customerResult.data, input.clientRequestId);
        }

        return { ok: false, error: mapPostgrestError(error) };
      }

      return { ok: true, data: mapOrderRow(data) };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  },

  async listOrders() {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.from("orders").select(orderSelect).order("created_at", { ascending: false }).returns<OrderRow[]>();

      if (error) {
        return { ok: false, error: mapPostgrestError(error) };
      }

      return { ok: true, data: (data ?? []).map(mapOrderRow) };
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
            message: "Order was not found or is not visible to this customer."
          }
        };
      }

      return { ok: true, data: mapOrderRow(data) };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  }
};

async function getCurrentCustomerProfileId(): Promise<BackendResult<string>> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from("customer_profiles").select("id").maybeSingle<CustomerProfileRow>();

  if (error) {
    return { ok: false, error: mapPostgrestError(error) };
  }

  if (!data) {
    return {
      ok: false,
      error: {
        code: "DENIED",
        message: "Current session does not have a customer profile."
      }
    };
  }

  return { ok: true, data: data.id };
}

async function findOrderByClientRequestId(customerId: string, clientRequestId: string): Promise<BackendResult<TransportOrder>> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .select(orderSelect)
    .eq("customer_id", customerId)
    .eq("client_request_id", clientRequestId)
    .maybeSingle<OrderRow>();

  if (error) {
    return { ok: false, error: mapPostgrestError(error) };
  }

  if (!data) {
    return {
      ok: false,
      error: {
        code: "UNKNOWN",
        message: "Duplicate order submission was detected, but the existing order could not be loaded."
      }
    };
  }

  return { ok: true, data: mapOrderRow(data) };
}

function validateOrderInput(input: CreateCustomerOrderInput): BackendError | undefined {
  const requiredFields = [
    ["pickup address", input.pickupAddress],
    ["pickup contact name", input.pickupContactName],
    ["pickup contact phone", input.pickupContactPhone],
    ["destination address", input.destinationAddress],
    ["destination contact name", input.destinationContactName],
    ["destination contact phone", input.destinationContactPhone],
    ["schedule", input.schedulePreference]
  ] as const;

  const missingField = requiredFields.find(([, value]) => value.trim().length === 0);

  if (missingField) {
    return {
      code: "VALIDATION",
      message: `Missing ${missingField[0]}.`
    };
  }

  if (input.clientRequestId !== undefined && input.clientRequestId !== null && input.clientRequestId.trim().length === 0) {
    return {
      code: "VALIDATION",
      message: "clientRequestId must be omitted or non-blank."
    };
  }

  return undefined;
}

function mapOrderRow(row: OrderRow): TransportOrder {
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

function nullableTrim(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function isDuplicateClientRequest(error: { code?: string; message?: string }): boolean {
  return error.code === "23505" || error.message?.includes("orders_customer_client_request_id_idx") === true;
}

function mapPostgrestError(error: { code?: string; message: string }): BackendError {
  if (error.code === "PGRST116") {
    return { code: "NOT_FOUND", message: "Requested customer order was not found." };
  }

  if (error.code === "42501") {
    return { code: "DENIED", message: error.message };
  }

  if (error.code === "23514" || error.code === "23502" || error.code === "22P02") {
    return { code: "VALIDATION", message: error.message };
  }

  return { code: "UNKNOWN", message: error.message };
}

function mapException(error: unknown): BackendError {
  const message = error instanceof Error ? error.message : "Unexpected customer order backend error.";
  return {
    code: message.includes("EXPO_PUBLIC_SUPABASE") ? "UNAUTHENTICATED" : "UNKNOWN",
    message
  };
}
