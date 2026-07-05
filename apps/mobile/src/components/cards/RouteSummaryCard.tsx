import type { UserRole } from "@transport/shared";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import type { LocationDetail, Order } from "../../types/mobile";

type RouteSummaryCardProps = {
  order: Order;
  role: UserRole;
  showSchedule?: boolean;
};

export function RouteSummaryCard({ order, role, showSchedule = true }: RouteSummaryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.service}>{order.serviceType}</Text>
        {showSchedule ? <Text style={styles.schedule}>{order.schedulePreference}</Text> : null}
      </View>
      <RouteStop label="Pickup" location={order.pickup} role={role} />
      <View style={styles.divider} />
      <RouteStop label="Destination" location={order.destination} role={role} />
      {order.notes ? <Text style={styles.notes}>Notes: {order.notes}</Text> : null}
    </View>
  );
}

function RouteStop({ label, location, role }: { label: string; location: LocationDetail; role: UserRole }) {
  const canSeeContact = role === "CUSTOMER" || role === "DRIVER" || role === "ADMIN";

  return (
    <View style={styles.stop}>
      <Text style={styles.stopLabel}>{label}</Text>
      <Text style={styles.stopTitle}>{location.label}</Text>
      <Text style={styles.line}>{location.address}</Text>
      {canSeeContact ? <Text style={styles.line}>{location.contactName}</Text> : null}
      {canSeeContact ? <Text style={styles.line}>{location.contactPhone}</Text> : null}
      {location.instructions ? <Text style={styles.instructions}>{location.instructions}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.md
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  service: {
    ...typography.label,
    color: colors.primary,
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  schedule: {
    ...typography.caption,
    color: colors.textMuted
  },
  stop: {
    gap: spacing.xs
  },
  stopLabel: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  stopTitle: {
    ...typography.label,
    color: colors.text
  },
  line: {
    ...typography.body,
    color: colors.textMuted
  },
  instructions: {
    ...typography.body,
    color: colors.text
  },
  divider: {
    backgroundColor: colors.border,
    height: 1
  },
  notes: {
    ...typography.body,
    color: colors.text
  }
});
