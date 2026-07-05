import { Pressable, StyleSheet, Text, View } from "react-native";

import { Section } from "../../../components/layout/Section";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";

type AdminDashboardScreenProps = {
  orders: Order[];
  onOpenOrders: () => void;
};

export function AdminDashboardScreen({ orders, onOpenOrders }: AdminDashboardScreenProps) {
  const unassignedCount = orders.filter((order) => !order.assignedDriverId && order.status === "SUBMITTED").length;
  const paymentReviewCount = orders.filter((order) => order.paymentStatus === "PENDING_REVIEW").length;
  const activeCount = orders.filter((order) => !["COMPLETED", "CANCELLED", "REJECTED"].includes(order.status)).length;

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Admin</Text>
        <Text style={styles.title}>Operations dashboard</Text>
        <Text style={styles.description}>Monitor mock orders and assign drivers from local state.</Text>
      </View>

      <Section title="Operational snapshot">
        <View style={styles.grid}>
          <Metric label="unassigned" value={unassignedCount} />
          <Metric label="payment review" value={paymentReviewCount} />
          <Metric label="active" value={activeCount} />
        </View>
      </Section>

      <Pressable accessibilityLabel="Open admin order list" accessibilityRole="button" onPress={onOpenOrders} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>Open order list</Text>
      </Pressable>
    </View>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  metric: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexGrow: 1,
    gap: spacing.xs,
    minWidth: 120,
    padding: spacing.md
  },
  metricValue: {
    ...typography.heading,
    color: colors.text
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: "uppercase"
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md
  },
  primaryButtonText: {
    ...typography.label,
    color: colors.surface
  }
});
