import { Pressable, StyleSheet, Text, View } from "react-native";

import { Notice } from "../../../components/feedback/Notice";
import { Section } from "../../../components/layout/Section";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { CustomerOrderFormState } from "./CreateOrderScreen";

type OrderReviewScreenProps = {
  form: CustomerOrderFormState;
  isSubmitting?: boolean;
  submitErrorMessage?: string;
  onBack: () => void;
  onSubmit: () => void;
};

export function OrderReviewScreen({ form, isSubmitting = false, submitErrorMessage, onBack, onSubmit }: OrderReviewScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>{form.serviceType}</Text>
        <Text style={styles.title}>Review order</Text>
        <Text style={styles.description}>Confirm the order details before submitting.</Text>
      </View>

      <Notice title="Duplicate protection" message="This submission uses a client request ID so retrying does not create the same order twice." />
      {submitErrorMessage ? <Notice title="Submission issue" message={submitErrorMessage} /> : null}

      <Section title="Route">
        <SummaryRow label="Pickup" value={`${form.pickupLabel}: ${form.pickupAddress}`} />
        <SummaryRow label="Destination" value={`${form.destinationLabel}: ${form.destinationAddress}`} />
      </Section>

      <Section title="Contact">
        <SummaryRow label="Name" value={form.contactName} />
        <SummaryRow label="Phone" value={form.contactPhone} />
        <SummaryRow label="Schedule" value={form.schedulePreference} />
      </Section>

      <Section title="Notes">
        <View style={styles.summaryCard}>
          <Text style={styles.value}>{form.notes || "No notes provided."}</Text>
        </View>
      </Section>

      <View style={styles.footer}>
        <Pressable accessibilityLabel="Back to order form" accessibilityRole="button" onPress={onBack} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Submit order"
          accessibilityRole="button"
          accessibilityState={{ disabled: isSubmitting }}
          disabled={isSubmitting}
          onPress={onSubmit}
          style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
        >
          <Text style={styles.primaryButtonText}>{isSubmitting ? "Submitting..." : "Submit order"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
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
    gap: spacing.xs,
    padding: spacing.md
  },
  label: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: "uppercase"
  },
  value: {
    ...typography.body,
    color: colors.text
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
    opacity: 0.5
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
