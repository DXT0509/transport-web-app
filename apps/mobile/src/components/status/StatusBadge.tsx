import { StyleSheet, Text, View } from "react-native";

import type { OrderStatus, UserRole } from "@transport/shared";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

type StatusBadgeProps = {
  status: OrderStatus | UserRole;
};

const statusTone: Record<OrderStatus | UserRole, { backgroundColor: string; color: string }> = {
  CUSTOMER: { backgroundColor: colors.primaryMuted, color: colors.primary },
  DRIVER: { backgroundColor: colors.infoMuted, color: colors.info },
  ADMIN: { backgroundColor: colors.warningMuted, color: colors.warning },
  DRAFT: { backgroundColor: colors.surfaceMuted, color: colors.textMuted },
  SUBMITTED: { backgroundColor: colors.infoMuted, color: colors.info },
  ASSIGNED: { backgroundColor: colors.primaryMuted, color: colors.primary },
  ACCEPTED: { backgroundColor: colors.primaryMuted, color: colors.primary },
  EN_ROUTE_TO_PICKUP: { backgroundColor: colors.warningMuted, color: colors.warning },
  PICKED_UP: { backgroundColor: colors.warningMuted, color: colors.warning },
  EN_ROUTE_TO_DESTINATION: { backgroundColor: colors.warningMuted, color: colors.warning },
  COMPLETED: { backgroundColor: colors.successMuted, color: colors.success },
  CANCELLED: { backgroundColor: colors.dangerMuted, color: colors.danger },
  REJECTED: { backgroundColor: colors.dangerMuted, color: colors.danger }
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const tone = statusTone[status];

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
