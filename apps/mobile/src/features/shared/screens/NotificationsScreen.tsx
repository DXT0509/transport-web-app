import { StyleSheet, Text, View } from "react-native";

import { NoNotificationsEmptyState } from "../../../components/feedback/EmptyStates";
import { Section } from "../../../components/layout/Section";
import type { MockSession } from "../../../app/mockSession";
import { getNotificationsForUser } from "../../../fixtures/selectors";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { NotificationType } from "../../../types/mobile";

type NotificationsScreenProps = {
  session: MockSession;
};

const notificationTone: Record<NotificationType, string> = {
  ASSIGNMENT: colors.primary,
  STATUS: colors.info,
  PAYMENT: colors.warning,
  CANCELLATION: colors.danger,
  GENERAL: colors.textMuted
};

export function NotificationsScreen({ session }: NotificationsScreenProps) {
  const notifications = getNotificationsForUser(session.user.id);

  return (
    <View style={styles.container}>
      <Section title={`${session.user.displayName}'s notifications`}>
        {notifications.length === 0 ? (
          <NoNotificationsEmptyState />
        ) : (
          notifications.map((notification) => (
            <View key={notification.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={[styles.type, { color: notificationTone[notification.type] }]}>{notification.type}</Text>
                <Text style={styles.readState}>{notification.read ? "Read" : "Unread"}</Text>
              </View>
              <Text style={styles.title}>{notification.title}</Text>
              <Text style={styles.message}>{notification.message}</Text>
              <Text style={styles.meta}>
                {formatDate(notification.createdAt)}
                {notification.orderId ? ` - ${notification.orderId}` : ""}
              </Text>
            </View>
          ))
        )}
      </Section>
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
  container: {
    gap: spacing.lg
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  type: {
    ...typography.label,
    letterSpacing: 0
  },
  readState: {
    ...typography.caption,
    color: colors.textMuted
  },
  title: {
    ...typography.heading,
    color: colors.text
  },
  message: {
    ...typography.body,
    color: colors.textMuted
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted
  }
});
