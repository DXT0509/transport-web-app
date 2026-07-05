import type { UserRole } from "@transport/shared";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import type { Order } from "../../types/mobile";
import { PaymentBadge } from "../status/PaymentBadge";

type PaymentSummaryCardProps = {
  order: Order;
  role: UserRole;
  onReviewPayment?: () => void;
};

export function PaymentSummaryCard({ order, role, onReviewPayment }: PaymentSummaryCardProps) {
  const review = order.paymentReview;
  const canReviewPayment = role === "ADMIN" && order.paymentStatus === "PENDING_REVIEW" && Boolean(review) && Boolean(onReviewPayment);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Payment</Text>
        <PaymentBadge status={order.paymentStatus} />
      </View>
      {review ? <Text style={styles.line}>{role === "ADMIN" ? review.evidenceLabel : "QR payment evidence submitted."}</Text> : <Text style={styles.line}>No QR payment evidence attached.</Text>}
      {review?.reviewedAt ? <Text style={styles.line}>Reviewed {formatDate(review.reviewedAt)}</Text> : null}
      {review?.rejectionReason ? <Text style={styles.rejection}>Rejected: {review.rejectionReason}</Text> : null}
      {role === "DRIVER" && order.paymentStatus === "REJECTED" ? <Text style={styles.rejection}>Driver status updates are blocked until admin handling is complete.</Text> : null}
      {canReviewPayment ? (
        <Pressable accessibilityLabel={`Review QR payment for ${order.id}`} accessibilityRole="button" onPress={onReviewPayment} style={styles.reviewButton}>
          <Text style={styles.reviewButtonText}>Review QR payment</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  title: {
    ...typography.label,
    color: colors.text
  },
  line: {
    ...typography.body,
    color: colors.textMuted
  },
  rejection: {
    ...typography.body,
    color: colors.danger
  },
  reviewButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md
  },
  reviewButtonText: {
    ...typography.label,
    color: colors.text
  }
});
