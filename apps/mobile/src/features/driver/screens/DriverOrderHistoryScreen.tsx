import { StyleSheet, Text, View } from "react-native";

import { NoOrdersEmptyState } from "../../../components/feedback/EmptyStates";
import { Section } from "../../../components/layout/Section";
import type { MockSession } from "../../../app/mockSession";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";
import { DriverOrderCard } from "../components/DriverOrderCard";

type DriverOrderHistoryScreenProps = {
  session: MockSession;
  orders: Order[];
  dataMessage?: string;
  isLoading?: boolean;
  onOpenOrder: (orderId: string) => void;
};

const historyStatuses = ["COMPLETED", "CANCELLED", "REJECTED"] as const;

export function DriverOrderHistoryScreen({ session, orders, dataMessage, isLoading = false, onOpenOrder }: DriverOrderHistoryScreenProps) {
  const driverId = session.driverProfile?.id;
  const historyOrders = driverId
    ? orders.filter((order) => (order.assignedDriverId === driverId || order.assignments.some((assignment) => assignment.driverId === driverId)) && historyStatuses.includes(order.status as (typeof historyStatuses)[number]))
    : orders.filter((order) => historyStatuses.includes(order.status as (typeof historyStatuses)[number]));

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Driver</Text>
        <Text style={styles.title}>Order history</Text>
        <Text style={styles.description}>Completed, cancelled, and rejected backend assignments for this driver.</Text>
      </View>

      <Section title="History">
        {dataMessage ? <Text style={styles.message}>{dataMessage}</Text> : null}
        {isLoading ? (
          <Text style={styles.message}>Loading assignment history...</Text>
        ) : historyOrders.length === 0 ? (
          <NoOrdersEmptyState />
        ) : (
          historyOrders.map((order) => <DriverOrderCard key={order.id} order={order} onPress={onOpenOrder} />)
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
  message: {
    ...typography.body,
    color: colors.textMuted
  }
});
