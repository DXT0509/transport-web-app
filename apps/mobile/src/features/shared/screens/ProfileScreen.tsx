import { Pressable, StyleSheet, Text, View } from "react-native";

import { Notice } from "../../../components/feedback/Notice";
import { Section } from "../../../components/layout/Section";
import { StatusBadge } from "../../../components/status/StatusBadge";
import type { AppSession } from "../../../app/mockSession";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";

type ProfileScreenProps = {
  session: AppSession & { source?: "backend" | "mockDev" };
  onSignOut: () => void;
};

export function ProfileScreen({ session, onSignOut }: ProfileScreenProps) {
  const profileRows = [
    ["Name", session.user.displayName],
    ["Contact", session.user.contact],
    ["User ID", session.user.id],
    ["Active", session.user.active ? "Yes" : "No"]
  ] as const;

  return (
    <View style={styles.container}>
      <Section title={session.source === "mockDev" ? "Development identity" : "Account identity"}>
        <View style={styles.identityCard}>
          <StatusBadge status={session.role} />
          {profileRows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </View>
      </Section>

      {session.source === "mockDev" ? (
        <Notice title="Development fallback" message="This session is using local fixture data and is not a trusted backend role." tone="warning" />
      ) : null}

      {session.driverProfile ? (
        <Section title="Driver profile">
          <View style={styles.identityCard}>
            <View style={styles.row}>
              <Text style={styles.label}>Vehicle</Text>
              <Text style={styles.value}>{session.driverProfile.vehicleLabel}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Availability</Text>
              <Text style={styles.value}>{session.driverProfile.availability}</Text>
            </View>
          </View>
        </Section>
      ) : null}

      {session.customerProfile ? (
        <Section title="Customer profile">
          <View style={styles.identityCard}>
            <View style={styles.row}>
              <Text style={styles.label}>Default contact</Text>
              <Text style={styles.value}>{session.customerProfile.defaultContactName}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Phone</Text>
              <Text style={styles.value}>{session.customerProfile.defaultContactPhone}</Text>
            </View>
          </View>
        </Section>
      ) : null}

      <Pressable accessibilityLabel="Sign out" accessibilityRole="button" onPress={onSignOut} style={styles.signOutButton}>
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg
  },
  identityCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  row: {
    gap: spacing.xxs
  },
  label: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: "uppercase"
  },
  value: {
    ...typography.body,
    color: colors.text
  },
  signOutButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md
  },
  signOutText: {
    ...typography.label,
    color: colors.surface
  }
});
