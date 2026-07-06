import { Pressable, StyleSheet, Text, View } from "react-native";

import { Section } from "../../../components/layout/Section";
import { PaymentBadge } from "../../../components/status/PaymentBadge";
import { StatusBadge } from "../../../components/status/StatusBadge";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";
import { PaymentEvidencePanel } from "../components/PaymentEvidencePanel";
import { PaymentRejectionForm } from "../components/PaymentRejectionForm";

type QrPaymentReviewScreenProps = {
  errorMessage?: string;
  isSubmitting?: boolean;
  order: Order;
  onBack: () => void;
  onConfirm: () => void;
  onReject: (reason: string) => void;
};

export function QrPaymentReviewScreen({ errorMessage, isSubmitting = false, order, onBack, onConfirm, onReject }: QrPaymentReviewScreenProps) {
  const isPending = order.paymentStatus === "PENDING_REVIEW";

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>QR payment</Text>
        <Text style={styles.title}>Review evidence</Text>
        <Text style={styles.description}>{order.id}</Text>
        <View style={styles.badges}>
          <StatusBadge status={order.status} />
          <PaymentBadge status={order.paymentStatus} />
        </View>
      </View>

      <Section title="Order summary">
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{order.pickup.label} to {order.destination.label}</Text>
          <Text style={styles.summaryText}>{order.serviceType} - {order.schedulePreference}</Text>
        </View>
      </Section>

      <Section title="Evidence">
        <PaymentEvidencePanel paymentReview={order.paymentReview} />
      </Section>

      {isPending ? (
        <Section title="Decision">
          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
          <Pressable accessibilityLabel={`Confirm QR payment for ${order.id}`} accessibilityRole="button" accessibilityState={{ disabled: isSubmitting }} disabled={isSubmitting} onPress={onConfirm} style={[styles.confirmButton, isSubmitting && styles.disabledButton]}>
            <Text style={styles.confirmButtonText}>{isSubmitting ? "Saving decision..." : "Confirm payment"}</Text>
          </Pressable>
          <PaymentRejectionForm isSubmitting={isSubmitting} onReject={onReject} />
        </Section>
      ) : (
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Review complete</Text>
          <Text style={styles.noticeText}>This payment is already {order.paymentStatus.replaceAll("_", " ").toLowerCase()} in local state.</Text>
        </View>
      )}

      <Pressable accessibilityLabel="Back to admin order detail" accessibilityRole="button" onPress={onBack} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>Back to order detail</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg
  },
  hero: {
    gap: spacing.sm
  },
  kicker: {
    ...typography.label,
    color: colors.primary,
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  title: {
    ...typography.title,
    color: colors.text
  },
  description: {
    ...typography.body,
    color: colors.textMuted
  },
  badges: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  summaryTitle: {
    ...typography.heading,
    color: colors.text
  },
  summaryText: {
    ...typography.body,
    color: colors.textMuted
  },
  confirmButton: {
    alignItems: "center",
    backgroundColor: colors.success,
    borderRadius: 8,
    padding: spacing.md
  },
  disabledButton: {
    backgroundColor: colors.surfaceMuted
  },
  confirmButtonText: {
    ...typography.label,
    color: colors.surface
  },
  errorText: {
    ...typography.body,
    color: colors.danger
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md
  },
  secondaryButtonText: {
    ...typography.label,
    color: colors.text
  },
  notice: {
    backgroundColor: colors.infoMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  noticeTitle: {
    ...typography.label,
    color: colors.info
  },
  noticeText: {
    ...typography.body,
    color: colors.text
  }
});
