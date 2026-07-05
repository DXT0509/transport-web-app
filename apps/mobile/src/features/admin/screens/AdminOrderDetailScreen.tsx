import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { PaymentSummaryCard } from "../../../components/cards/PaymentSummaryCard";
import { RouteSummaryCard } from "../../../components/cards/RouteSummaryCard";
import { Notice } from "../../../components/feedback/Notice";
import { Section } from "../../../components/layout/Section";
import { StatusBadge } from "../../../components/status/StatusBadge";
import { StatusTimeline } from "../../../components/status/StatusTimeline";
import { mockCustomers, mockDrivers, mockUsers } from "../../../fixtures/mockUsers";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";

type AdminOrderDetailScreenProps = {
  order: Order;
  assignmentNotice?: ReactNode;
  onAssignDriver: () => void;
  onReviewPayment: () => void;
};

export function AdminOrderDetailScreen({ order, assignmentNotice, onAssignDriver, onReviewPayment }: AdminOrderDetailScreenProps) {
  const customer = mockCustomers.find((candidate) => candidate.id === order.customerId);
  const customerUser = customer ? mockUsers.find((user) => user.id === customer.userId) : undefined;
  const driver = order.assignedDriverId ? mockDrivers.find((candidate) => candidate.id === order.assignedDriverId) : undefined;
  const driverUser = driver ? mockUsers.find((user) => user.id === driver.userId) : undefined;

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>{order.serviceType}</Text>
        <Text style={styles.title}>
          {order.pickup.label} to {order.destination.label}
        </Text>
        <Text style={styles.description}>{order.id}</Text>
        <View style={styles.badges}>
          <StatusBadge status={order.status} />
        </View>
      </View>

      {assignmentNotice}

      <Section title="Admin visibility">
        <Notice title="Admin view" message="Shows customer identity, full route details, assignment state, payment evidence, payment review controls, and full status history. Driver status update controls are hidden." />
      </Section>

      <Section title="Operations">
        <DetailCard title="Customer" lines={[customerUser?.displayName ?? order.customerId, customerUser?.contact]} />
        <DetailCard title="Assignment" lines={[driverUser ? `${driverUser.displayName} (${driver?.vehicleLabel})` : "Unassigned", order.assignedDriverId ? "Active assignment shown in mock state." : "Ready for admin assignment."]} />
      </Section>

      <Section title="Route details">
        <RouteSummaryCard order={order} role="ADMIN" />
      </Section>

      <Section title="Payment">
        <PaymentSummaryCard order={order} role="ADMIN" onReviewPayment={onReviewPayment} />
      </Section>

      <Pressable accessibilityLabel={order.assignedDriverId ? "Reassign driver" : "Assign driver"} accessibilityRole="button" onPress={onAssignDriver} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>{order.assignedDriverId ? "Reassign driver" : "Assign driver"}</Text>
      </Pressable>

      <Section title="Audit history">
        <StatusTimeline events={order.statusEvents} />
      </Section>
    </View>
  );
}

function DetailCard({ title, lines }: { title: string; lines: Array<string | undefined> }) {
  return (
    <View style={styles.detailCard}>
      <Text style={styles.detailTitle}>{title}</Text>
      {lines.filter(Boolean).map((line) => (
        <Text key={line} style={styles.detailLine}>
          {line}
        </Text>
      ))}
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
  detailCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  detailTitle: {
    ...typography.label,
    color: colors.text
  },
  detailLine: {
    ...typography.body,
    color: colors.textMuted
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
