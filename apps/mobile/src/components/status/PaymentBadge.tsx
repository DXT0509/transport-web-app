import { StyleSheet, Text, View } from "react-native";

import type { PaymentStatus } from "@transport/shared";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

type PaymentBadgeProps = {
  status: PaymentStatus;
};

const paymentTone: Record<PaymentStatus, { backgroundColor: string; color: string }> = {
  NOT_SUBMITTED: { backgroundColor: colors.surfaceMuted, color: colors.textMuted },
  PENDING_REVIEW: { backgroundColor: colors.warningMuted, color: colors.warning },
  CONFIRMED: { backgroundColor: colors.successMuted, color: colors.success },
  REJECTED: { backgroundColor: colors.dangerMuted, color: colors.danger }
};

export function PaymentBadge({ status }: PaymentBadgeProps) {
  const tone = paymentTone[status];

  return (
    <View style={[styles.badge, { backgroundColor: tone.backgroundColor }]}>
      <Text style={[styles.text, { color: tone.color }]}>{status.replaceAll("_", " ")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  text: {
    ...typography.caption,
    letterSpacing: 0,
    textTransform: "uppercase"
  }
});
