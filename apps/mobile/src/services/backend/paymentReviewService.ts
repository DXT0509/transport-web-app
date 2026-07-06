import type { BackendResult, PaymentReview } from "@transport/shared";

import { mapException, mapPostgrestError } from "./adminOrdersService";
import { getSupabaseClient } from "./supabaseClient";

export type PaymentReviewDecisionInput = {
  orderId: string;
  decision: Extract<PaymentReview["status"], "CONFIRMED" | "REJECTED">;
  expectedVersion: number;
  rejectionReason?: string;
};

export type PaymentReviewService = {
  listPendingReviews(): Promise<BackendResult<PaymentReview[]>>;
  getReview(orderId: string): Promise<BackendResult<PaymentReview | null>>;
  reviewPayment(input: PaymentReviewDecisionInput): Promise<BackendResult<PaymentReview>>;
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

const paymentReviewSelect = `
  id,
  order_id,
  evidence_reference,
  status,
  reviewed_by_user_id,
  reviewed_at,
  rejection_reason,
  created_at,
  updated_at
`;

export const paymentReviewService: PaymentReviewService = {
  async listPendingReviews() {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("payment_reviews")
        .select(paymentReviewSelect)
        .eq("status", "PENDING_REVIEW")
        .order("created_at", { ascending: false })
        .returns<PaymentReviewRow[]>();

      if (error) {
        return { ok: false, error: mapPostgrestError(error) };
      }

      return { ok: true, data: (data ?? []).map(mapPaymentReviewRow) };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  },

  async getReview(orderId) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("payment_reviews")
        .select(paymentReviewSelect)
        .eq("order_id", orderId)
        .order("created_at", { ascending: false })
        .limit(1)
        .returns<PaymentReviewRow[]>();

      if (error) {
        return { ok: false, error: mapPostgrestError(error) };
      }

      const [review] = data ?? [];
      return { ok: true, data: review ? mapPaymentReviewRow(review) : null };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  },

  async reviewPayment(input) {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.rpc("review_qr_payment", {
        p_decision: input.decision,
        p_expected_version: input.expectedVersion,
        p_order_id: input.orderId,
        p_rejection_reason: input.decision === "REJECTED" ? input.rejectionReason ?? null : null
      });

      if (error) {
        return { ok: false, error: mapPostgrestError(error) };
      }

      const review = await this.getReview(input.orderId);

      if (!review.ok) {
        return review;
      }

      if (!review.data) {
        return {
          ok: false,
          error: {
            code: "UNKNOWN",
            message: "Payment decision was saved, but the review record could not be loaded."
          }
        };
      }

      return { ok: true, data: review.data };
    } catch (error) {
      return { ok: false, error: mapException(error) };
    }
  }
};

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
