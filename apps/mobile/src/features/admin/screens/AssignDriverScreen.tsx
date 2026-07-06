import { Pressable, StyleSheet, Text, View } from "react-native";

import { NoDriversEmptyState } from "../../../components/feedback/EmptyStates";
import { Section } from "../../../components/layout/Section";
import type { AdminDriverProfile } from "../../../services/data";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";
import { DriverPicker } from "../components/DriverPicker";

type AssignDriverScreenProps = {
  drivers: AdminDriverProfile[];
  isAssigning?: boolean;
  order: Order;
  onCancel: () => void;
  onSelectDriver: (driverId: string) => void;
};

export function AssignDriverScreen({ drivers, isAssigning = false, order, onCancel, onSelectDriver }: AssignDriverScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Assignment</Text>
        <Text style={styles.title}>{order.assignedDriverId ? "Reassign driver" : "Assign driver"}</Text>
        <Text style={styles.description}>{isAssigning ? "Saving driver assignment." : "Choose from backend eligible driver profiles."}</Text>
      </View>

      <Section title="Order">
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{order.pickup.label} to {order.destination.label}</Text>
          <Text style={styles.summaryText}>{order.id}</Text>
        </View>
      </Section>

      <Section title="Drivers">
        {drivers.length === 0 ? <NoDriversEmptyState /> : <DriverPicker drivers={drivers} selectedDriverId={order.assignedDriverId} onSelectDriver={onSelectDriver} />}
      </Section>

      <Pressable accessibilityLabel="Cancel driver assignment" accessibilityRole="button" onPress={onCancel} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>Cancel</Text>
      </Pressable>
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
  summaryTitle: {
    ...typography.heading,
    color: colors.text
  },
  summaryText: {
    ...typography.body,
    color: colors.textMuted
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md
  },
  secondaryButtonText: {
    ...typography.label,
    color: colors.text
  }
});
