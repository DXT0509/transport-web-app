import { StyleSheet, Text, View } from "react-native";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";
import type { OrderStatusEvent } from "../../types/mobile";
import { StatusBadge } from "./StatusBadge";

type StatusTimelineProps = {
  events: OrderStatusEvent[];
};

export function StatusTimeline({ events }: StatusTimelineProps) {
  const chronologicalEvents = [...events].sort((first, second) => new Date(first.timestamp).getTime() - new Date(second.timestamp).getTime());

  return (
    <View style={styles.timeline}>
      {chronologicalEvents.map((event, index) => (
        <View key={event.id} style={styles.row}>
          <View style={styles.markerColumn}>
            <View style={styles.marker} />
            {index < chronologicalEvents.length - 1 ? <View style={styles.line} /> : null}
          </View>
          <View style={styles.card}>
            <StatusBadge status={event.newStatus} />
            <Text style={styles.meta}>
              {formatDate(event.timestamp)} by {event.actorRole}
            </Text>
            {event.previousStatus ? <Text style={styles.detail}>From {event.previousStatus.replaceAll("_", " ")}</Text> : null}
            {event.note ? <Text style={styles.note}>{event.note}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

const styles = StyleSheet.create({
  timeline: {
    gap: spacing.sm
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm
  },
  markerColumn: {
    alignItems: "center",
    width: 16
  },
  marker: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 10,
    marginTop: spacing.md,
    width: 10
  },
  line: {
    backgroundColor: colors.border,
    flex: 1,
    marginTop: spacing.xs,
    width: 2
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted
  },
  detail: {
    ...typography.caption,
    color: colors.textMuted
  },
  note: {
    ...typography.body,
    color: colors.text
  }
});
