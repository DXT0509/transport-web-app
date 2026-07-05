import { Pressable, StyleSheet, Text, View } from "react-native";

import { USER_ROLES, type UserRole } from "@transport/shared";

import { Notice } from "../../../components/feedback/Notice";
import { StatusBadge } from "../../../components/status/StatusBadge";
import { getMockUserForRole } from "../../../app/mockSession";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";

type SignInScreenProps = {
  selectedRole?: UserRole;
  onSelectRole: (role: UserRole) => void;
};

export function SignInScreen({ selectedRole, onSelectRole }: SignInScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Transport MVP</Text>
        <Text style={styles.title}>Choose a mock role</Text>
        <Text style={styles.description}>Select a fixture user to enter the local demo app. No credentials are used.</Text>
      </View>

      <View style={styles.roleList}>
        {USER_ROLES.map((role) => {
          const user = getMockUserForRole(role);
          const isSelected = role === selectedRole;

          return (
            <Pressable
              accessibilityLabel={`Sign in as ${role}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              key={role}
              onPress={() => onSelectRole(role)}
              style={[styles.roleCard, isSelected && styles.selectedRoleCard]}
            >
              <View style={styles.cardHeader}>
                <StatusBadge status={role} />
                <Text style={styles.name}>{user.displayName}</Text>
              </View>
              <Text style={styles.contact}>{user.contact}</Text>
              <Text style={styles.action}>Continue as {role.replaceAll("_", " ")}</Text>
            </Pressable>
          );
        })}
      </View>

      <Notice title="Mock access only" message="Role switching is local state for the MVP demo. No backend, production authentication, or secrets are connected." />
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
  roleList: {
    gap: spacing.md
  },
  roleCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  selectedRoleCard: {
    borderColor: colors.primary,
    borderWidth: 2
  },
  cardHeader: {
    gap: spacing.sm
  },
  name: {
    ...typography.heading,
    color: colors.text
  },
  contact: {
    ...typography.body,
    color: colors.textMuted
  },
  action: {
    ...typography.label,
    color: colors.primary
  }
});
