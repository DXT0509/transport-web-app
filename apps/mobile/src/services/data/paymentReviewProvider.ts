import type { BackendResult, PaymentReview } from "@transport/shared";

import type { PaymentReview as MobilePaymentReview, Order } from "../../types/mobile";
import { adminOrdersService, type AdminOrdersService } from "../backend/adminOrdersService";
import { paymentReviewService, type PaymentReviewService } from "../backend/paymentReviewService";
import { mapAdminOrderDetailToMobileOrder } from "./adminOrdersProvider";

export type PaymentReviewDecisionInput = {
  orderId: string;
  expectedVersion: number;
  rejectionReason?: string;
};

export type PaymentReviewDataProvider = {
  listPendingReviews(): Promise<BackendResult<MobilePaymentReview[]>>;
  getReview(orderId: string): Promise<BackendResult<MobilePaymentReview | null>>;
  confirmPayment(input: PaymentReviewDecisionInput): Promise<BackendResult<Order>>;
  rejectPayment(input: PaymentReviewDecisionInput): Promise<BackendResult<Order>>;
};

export function createPaymentReviewProvider(
  service: PaymentReviewService = paymentReviewService,
  orders: AdminOrdersService = adminOrdersService
): PaymentReviewDataProvider {
  return {
    async listPendingReviews() {
      const result = await service.listPendingReviews();
      return mapResult(result, (reviews) => reviews.map(mapPaymentReview));
    },

    async getReview(orderId) {
      const result = await service.getReview(orderId);
      return mapResult(result, (review) => (review ? mapPaymentReview(review) : null));
    },

    async confirmPayment(input) {
      const result = await service.reviewPayment({
        decision: "CONFIRMED",
        expectedVersion: input.expectedVersion,
        orderId: input.orderId
      });

      if (!result.ok) {
        return result;
      }

      return refreshOrder(orders, input.orderId);
    },

    async rejectPayment(input) {
      const result = await service.reviewPayment({
        decision: "REJECTED",
        expectedVersion: input.expectedVersion,
        orderId: input.orderId,
        rejectionReason: input.rejectionReason
      });

      if (!result.ok) {
        return result;
      }

      return refreshOrder(orders, input.orderId);
    }
  };
}

async function refreshOrder(orders: AdminOrdersService, orderId: string): Promise<BackendResult<Order>> {
  const refreshedOrder = await orders.getOrder(orderId);
  return mapResult(refreshedOrder, mapAdminOrderDetailToMobileOrder);
}

function mapPaymentReview(review: PaymentReview): MobilePaymentReview {
  return {
    evidenceLabel: review.evidenceReference,
    id: review.id,
    orderId: review.orderId,
    rejectionReason: review.rejectionReason ?? undefined,
    reviewedAt: review.reviewedAt ?? undefined,
    reviewedByAdminId: review.reviewedByUserId ?? undefined,
    status: review.status
  };
}

function mapResult<Input, Output>(result: BackendResult<Input>, mapper: (input: Input) => Output): BackendResult<Output> {
  if (!result.ok) {
    return result;
  }

  return { ok: true, data: mapper(result.data) };
}
