import { Pressable, StyleSheet, Text, View } from "react-native";

import type { OrderStatus } from "@transport/shared";

import { Notice } from "../../../components/feedback/Notice";
import { Section } from "../../../components/layout/Section";
import { StatusBadge } from "../../../components/status/StatusBadge";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";

type StatusUpdateConfirmationScreenProps = {
  order: Order;
  nextStatus: OrderStatus;
  errorMessage?: string;
  isSubmitting?: boolean;
  onBack: () => void;
  onConfirm: () => void;
};

export function StatusUpdateConfirmationScreen({ order, nextStatus, errorMessage, isSubmitting = false, onBack, onConfirm }: StatusUpdateConfirmationScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Confirm status</Text>
        <Text style={styles.title}>{nextStatus.replaceAll("_", " ")}</Text>
        <Text style={styles.description}>{order.pickup.label} to {order.destination.label}</Text>
      </View>

      <Notice title="Backend status update" message="Confirming saves through the backend controlled driver status operation and appends status history." tone="info" />
      {errorMessage ? <Notice title="Status update failed" message={errorMessage} tone="danger" /> : null}

      <Section title="Transition">
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Current</Text>
          <StatusBadge status={order.status} />
          <Text style={styles.summaryLabel}>Next</Text>
          <StatusBadge status={nextStatus} />
        </View>
      </Section>

      <View style={styles.footer}>
        <Pressable accessibilityLabel="Back to assigned order detail" accessibilityRole="button" onPress={onBack} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </Pressable>
        <Pressable
          accessibilityLabel={`Confirm status update to ${nextStatus.replaceAll("_", " ").toLowerCase()}`}
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={onConfirm}
          style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
        >
          <Text style={styles.primaryButtonText}>{isSubmitting ? "Saving..." : "Confirm"}</Text>
        </Pressable>
      </View>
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
  summaryCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: "uppercase"
  },
  footer: {
    flexDirection: "row",
    gap: spacing.sm
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    flex: 1,
    padding: spacing.md
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: spacing.md
  },
  disabledButton: {
    backgroundColor: colors.surfaceMuted
  },
  primaryButtonText: {
    ...typography.label,
    color: colors.surface
  },
  secondaryButtonText: {
    ...typography.label,
    color: colors.text
  }
});
