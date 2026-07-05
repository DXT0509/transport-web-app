import { StyleSheet, Text, View } from "react-native";

import { NoOrdersEmptyState } from "../../../components/feedback/EmptyStates";
import { Section } from "../../../components/layout/Section";
import type { MockSession } from "../../../app/mockSession";
import { getCustomerIdForUser } from "../../../fixtures/selectors";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";
import { CustomerOrderCard } from "../components/CustomerOrderCard";

type CustomerOrderHistoryScreenProps = {
  session: MockSession;
  orders: Order[];
  onOpenOrder: (orderId: string) => void;
};

const historyStatuses = ["COMPLETED", "CANCELLED", "REJECTED"] as const;

export function CustomerOrderHistoryScreen({ session, orders, onOpenOrder }: CustomerOrderHistoryScreenProps) {
  const customerId = getCustomerIdForUser(session.user.id);
  const historyOrders = orders.filter((order) => order.customerId === customerId && historyStatuses.includes(order.status as (typeof historyStatuses)[number]));

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Customer</Text>
        <Text style={styles.title}>Order history</Text>
        <Text style={styles.description}>Completed, cancelled, and rejected customer orders.</Text>
      </View>

      <Section title="History">
        {historyOrders.length === 0 ? (
          <NoOrdersEmptyState />
        ) : (
          historyOrders.map((order) => <CustomerOrderCard key={order.id} order={order} onPress={onOpenOrder} />)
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
  }
});
