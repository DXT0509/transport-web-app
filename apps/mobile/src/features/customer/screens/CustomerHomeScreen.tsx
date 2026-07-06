import { Pressable, StyleSheet, Text, View } from "react-native";

import type { ServiceType } from "@transport/shared";

import { NoOrdersEmptyState } from "../../../components/feedback/EmptyStates";
import { Section } from "../../../components/layout/Section";
import type { MockSession } from "../../../app/mockSession";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";
import { CustomerOrderCard } from "../components/CustomerOrderCard";

type CustomerHomeScreenProps = {
  session: MockSession;
  orders: Order[];
  dataMessage?: string;
  isLoading?: boolean;
  onCreateOrder: (serviceType: ServiceType) => void;
  onOpenHistory: () => void;
  onOpenOrder: (orderId: string) => void;
};

const terminalStatuses = ["COMPLETED", "CANCELLED", "REJECTED"] as const;

export function CustomerHomeScreen({ session, orders, dataMessage, isLoading = false, onCreateOrder, onOpenHistory, onOpenOrder }: CustomerHomeScreenProps) {
  const customerId = session.customerProfile?.id;
  const customerOrders = customerId ? orders.filter((order) => order.customerId === customerId) : orders;
  const activeOrders = customerOrders.filter((order) => !terminalStatuses.includes(order.status as (typeof terminalStatuses)[number]));

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Customer</Text>
        <Text style={styles.title}>Create and track orders</Text>
        <Text style={styles.description}>Start a delivery or ride order and track its status.</Text>
      </View>

      <View style={styles.actionRow}>
        <Pressable accessibilityLabel="Create delivery order" accessibilityRole="button" onPress={() => onCreateOrder("DELIVERY")} style={styles.primaryAction}>
          <Text style={styles.primaryActionText}>Delivery</Text>
        </Pressable>
        <Pressable accessibilityLabel="Create ride order" accessibilityRole="button" onPress={() => onCreateOrder("RIDE")} style={styles.secondaryAction}>
          <Text style={styles.secondaryActionText}>Ride</Text>
        </Pressable>
      </View>

      <Pressable accessibilityLabel="Open customer order history" accessibilityRole="button" onPress={onOpenHistory} style={styles.historyButton}>
        <Text style={styles.historyText}>View history</Text>
      </Pressable>

      <Section title="Active orders">
        {dataMessage ? <Text style={styles.message}>{dataMessage}</Text> : null}
        {isLoading ? (
          <Text style={styles.message}>Loading orders...</Text>
        ) : activeOrders.length === 0 ? (
          <NoOrdersEmptyState />
        ) : (
          activeOrders.map((order) => <CustomerOrderCard key={order.id} order={order} onPress={onOpenOrder} />)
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
  actionRow: {
    flexDirection: "row",
    gap: spacing.sm
  },
  primaryAction: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    flex: 1,
    padding: spacing.md
  },
  secondaryAction: {
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: 8,
    flex: 1,
    padding: spacing.md
  },
  primaryActionText: {
    ...typography.label,
    color: colors.surface
  },
  secondaryActionText: {
    ...typography.label,
    color: colors.surface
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
