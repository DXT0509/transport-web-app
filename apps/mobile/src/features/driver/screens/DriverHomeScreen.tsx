import { Pressable, StyleSheet, Text, View } from "react-native";

import { NoOrdersEmptyState } from "../../../components/feedback/EmptyStates";
import { Section } from "../../../components/layout/Section";
import type { MockSession } from "../../../app/mockSession";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";
import { DriverOrderCard } from "../components/DriverOrderCard";

type DriverHomeScreenProps = {
  session: MockSession;
  orders: Order[];
  dataMessage?: string;
  isLoading?: boolean;
  onOpenHistory: () => void;
  onOpenOrder: (orderId: string) => void;
};

const terminalStatuses = ["COMPLETED", "CANCELLED", "REJECTED"] as const;

export function DriverHomeScreen({ session, orders, dataMessage, isLoading = false, onOpenHistory, onOpenOrder }: DriverHomeScreenProps) {
  const driverId = session.driverProfile?.id;
  const assignedOrders = driverId ? orders.filter((order) => order.assignedDriverId === driverId || order.assignments.some((assignment) => assignment.driverId === driverId)) : orders;
  const activeOrders = assignedOrders.filter((order) => !terminalStatuses.includes(order.status as (typeof terminalStatuses)[number]));

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Driver</Text>
        <Text style={styles.title}>Assigned orders</Text>
        <Text style={styles.description}>Only backend orders assigned to {session.user.displayName} appear in this driver queue.</Text>
      </View>

      <Pressable accessibilityLabel="Open driver order history" accessibilityRole="button" onPress={onOpenHistory} style={styles.historyButton}>
        <Text style={styles.historyText}>View history</Text>
      </Pressable>

      <Section title="Active assignments">
        {dataMessage ? <Text style={styles.message}>{dataMessage}</Text> : null}
        {isLoading ? (
          <Text style={styles.message}>Loading assigned orders...</Text>
        ) : activeOrders.length === 0 ? (
          <NoOrdersEmptyState />
        ) : (
          activeOrders.map((order) => <DriverOrderCard key={order.id} order={order} onPress={onOpenOrder} />)
        )}
      </Section>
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
  historyButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md
  },
  historyText: {
    ...typography.label,
    color: colors.text
  },
  message: {
    ...typography.body,
    color: colors.textMuted
  }
});
