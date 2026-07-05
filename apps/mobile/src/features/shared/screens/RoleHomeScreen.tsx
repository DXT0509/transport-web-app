import { Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "../../../components/feedback/EmptyState";
import { Section } from "../../../components/layout/Section";
import { PaymentBadge } from "../../../components/status/PaymentBadge";
import { StatusBadge } from "../../../components/status/StatusBadge";
import type { MockSession } from "../../../app/mockSession";
import { roleHomeScreen, type AppScreenId } from "../../../app/navigationTypes";
import { getNotificationsForUser, getOrdersForRole } from "../../../fixtures/selectors";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";

type RoleHomeScreenProps = {
  session: MockSession;
  onNavigate: (screen: AppScreenId) => void;
};

const roleHomeLabels = {
  CUSTOMER: {
    title: "Customer Home",
    summary: "Create orders, track active requests, and review order history in the next phase.",
    nextAction: "Customer order flow placeholder"
  },
  DRIVER: {
    title: "Driver Home",
    summary: "Assigned orders and status update actions will be wired in the driver phase.",
    nextAction: "Driver operations placeholder"
  },
  ADMIN: {
    title: "Admin Dashboard",
    summary: "Assignment, order monitoring, and payment review screens arrive in the admin phases.",
    nextAction: "Admin operations placeholder"
  }
} as const;

export function RoleHomeScreen({ session, onNavigate }: RoleHomeScreenProps) {
  const orders = getOrdersForRole(session.role, session.user.id);
  const notifications = getNotificationsForUser(session.user.id);
  const homeScreen = roleHomeScreen[session.role];
  const labels = roleHomeLabels[session.role];

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>{homeScreen}</Text>
        <Text style={styles.title}>{labels.title}</Text>
        <Text style={styles.description}>{labels.summary}</Text>
      </View>

      <Section title="Mock snapshot">
        <View style={styles.statRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{orders.length}</Text>
            <Text style={styles.statLabel}>visible orders</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{notifications.filter((item) => !item.read).length}</Text>
            <Text style={styles.statLabel}>unread alerts</Text>
          </View>
        </View>
      </Section>

      <Section title="Home route">
        <EmptyState title={labels.nextAction} message={`Selected role routes to ${homeScreen}. Role-specific business screens are intentionally deferred.`} />
      </Section>

      {orders[0] ? (
        <Section title="Fixture preview">
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>{orders[0].pickup.label} to {orders[0].destination.label}</Text>
            <Text style={styles.previewBody}>{orders[0].serviceType} order {orders[0].id}</Text>
            <View style={styles.badges}>
              <StatusBadge status={orders[0].status} />
              <PaymentBadge status={orders[0].paymentStatus} />
            </View>
          </View>
        </Section>
      ) : null}

      <View style={styles.quickActions}>
        <Pressable accessibilityLabel="Open notifications screen" accessibilityRole="button" onPress={() => onNavigate("notifications")} style={styles.actionButton}>
          <Text style={styles.actionText}>Notifications</Text>
        </Pressable>
        <Pressable accessibilityLabel="Open profile screen" accessibilityRole="button" onPress={() => onNavigate("profile")} style={styles.actionButton}>
          <Text style={styles.actionText}>Profile</Text>
        </Pressable>
      </View>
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
  statRow: {
    flexDirection: "row",
    gap: spacing.md
  },
  stat: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  statValue: {
    ...typography.heading,
    color: colors.text
  },
  statLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: "uppercase"
  },
  previewCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  previewTitle: {
    ...typography.heading,
    color: colors.text
  },
  previewBody: {
    ...typography.body,
    color: colors.textMuted
  },
  badges: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  quickActions: {
    flexDirection: "row",
    gap: spacing.sm
  },
  actionButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  actionText: {
    ...typography.label,
    color: colors.surface
  }
});
