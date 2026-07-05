import { Pressable, StyleSheet, Text, View } from "react-native";

import { PaymentBadge } from "../../../components/status/PaymentBadge";
import { StatusBadge } from "../../../components/status/StatusBadge";
import { mockDrivers, mockUsers } from "../../../fixtures/mockUsers";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";

type CustomerOrderCardProps = {
  order: Order;
  onPress: (orderId: string) => void;
};

export function CustomerOrderCard({ order, onPress }: CustomerOrderCardProps) {
  const driver = order.assignedDriverId ? mockDrivers.find((candidate) => candidate.id === order.assignedDriverId) : undefined;
  const driverUser = driver ? mockUsers.find((user) => user.id === driver.userId) : undefined;

  return (
    <Pressable accessibilityLabel={`Open order ${order.id}`} accessibilityRole="button" onPress={() => onPress(order.id)} style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.service}>{order.serviceType}</Text>
        <Text style={styles.id}>{order.id}</Text>
      </View>

      <Text style={styles.route}>{order.pickup.label} to {order.destination.label}</Text>
      <Text style={styles.address}>{order.pickup.address}</Text>
      <Text style={styles.address}>{order.destination.address}</Text>

      <View style={styles.badges}>
        <StatusBadge status={order.status} />
        <PaymentBadge status={order.paymentStatus} />
      </View>

      <Text style={styles.driver}>{driverUser ? `Driver: ${driverUser.displayName} (${driver?.vehicleLabel})` : "Driver: awaiting assignment"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  service: {
    ...typography.label,
    color: colors.primary
  },
  id: {
    ...typography.caption,
    color: colors.textMuted
  },
  route: {
    ...typography.heading,
    color: colors.text
  },
  address: {
    ...typography.body,
    color: colors.textMuted
  },
  badges: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  driver: {
    ...typography.body,
    color: colors.text
  }
});
