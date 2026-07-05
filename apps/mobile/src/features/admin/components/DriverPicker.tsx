import { Pressable, StyleSheet, Text, View } from "react-native";

import { mockUsers } from "../../../fixtures/mockUsers";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { DriverProfile } from "../../../types/mobile";

type DriverPickerProps = {
  drivers: DriverProfile[];
  selectedDriverId?: string;
  onSelectDriver: (driverId: string) => void;
};

const availabilityTone: Record<DriverProfile["availability"], string> = {
  AVAILABLE: colors.success,
  BUSY: colors.warning,
  INACTIVE: colors.danger
};

export function DriverPicker({ drivers, selectedDriverId, onSelectDriver }: DriverPickerProps) {
  return (
    <View style={styles.list}>
      {drivers.map((driver) => {
        const user = mockUsers.find((candidate) => candidate.id === driver.userId);
        const selected = driver.id === selectedDriverId;

        return (
          <Pressable
            accessibilityLabel={`Select driver ${user?.displayName ?? driver.id}`}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            key={driver.id}
            onPress={() => onSelectDriver(driver.id)}
            style={[styles.card, selected && styles.selectedCard]}
          >
            <View style={styles.header}>
              <Text style={styles.name}>{user?.displayName ?? driver.id}</Text>
              <Text style={[styles.availability, { color: availabilityTone[driver.availability] }]}>{driver.availability}</Text>
            </View>
            <Text style={styles.vehicle}>{driver.vehicleLabel}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  selectedCard: {
    borderColor: colors.primary,
    borderWidth: 2
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  name: {
    ...typography.heading,
    color: colors.text
  },
  availability: {
    ...typography.label
  },
  vehicle: {
    ...typography.body,
    color: colors.textMuted
  }
});
