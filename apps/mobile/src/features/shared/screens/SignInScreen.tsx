import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { USER_ROLES, type UserRole } from "@transport/shared";

import { Notice } from "../../../components/feedback/Notice";
import { StatusBadge } from "../../../components/status/StatusBadge";
import { getMockUserForRole } from "../../../app/mockSession";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";

type SignInScreenProps = {
  errorMessage?: string;
  isSigningIn: boolean;
  selectedDevRole?: UserRole;
  showDevFallback: boolean;
  onSelectDevRole: (role: UserRole) => void;
  onSignIn: (credentials: { email: string; password: string }) => void;
};

export function SignInScreen({ errorMessage, isSigningIn, selectedDevRole, showDevFallback, onSelectDevRole, onSignIn }: SignInScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const canSubmit = email.trim().length > 0 && password.length > 0 && !isSigningIn;

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Transport MVP</Text>
        <Text style={styles.title}>Sign in</Text>
        <Text style={styles.description}>Use a seeded Supabase account. Your app role is loaded from the backend profile.</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="seed.customer@example.com"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            value={email}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            autoCapitalize="none"
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            style={styles.input}
            value={password}
          />
        </View>

        {errorMessage ? <Notice title="Sign-in blocked" message={errorMessage} tone="danger" /> : null}

        <Pressable
          accessibilityLabel="Sign in with Supabase credentials"
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSubmit }}
          disabled={!canSubmit}
          onPress={() => onSignIn({ email: email.trim(), password })}
          style={[styles.signInButton, !canSubmit && styles.disabledButton]}
        >
          <Text style={styles.signInButtonText}>{isSigningIn ? "Signing in..." : "Sign in"}</Text>
        </Pressable>
      </View>

      {showDevFallback ? (
        <View style={styles.roleList}>
          <Notice title="Development fallback" message="Mock roles are available only for local migration work. Normal access uses Supabase sign-in." tone="warning" />

          {USER_ROLES.map((role) => {
            const user = getMockUserForRole(role);
            const isSelected = role === selectedDevRole;

            return (
              <Pressable
                accessibilityLabel={`Use development mock ${role}`}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                key={role}
                onPress={() => onSelectDevRole(role)}
                style={[styles.roleCard, isSelected && styles.selectedRoleCard]}
              >
                <View style={styles.cardHeader}>
                  <StatusBadge status={role} />
                  <Text style={styles.name}>{user.displayName}</Text>
                </View>
                <Text style={styles.contact}>{user.contact}</Text>
                <Text style={styles.action}>Use dev {role.replaceAll("_", " ")}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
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
  form: {
    gap: spacing.md
  },
  field: {
    gap: spacing.xs
  },
  label: {
    ...typography.label,
    color: colors.text
  },
  input: {
    ...typography.body,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md
  },
  signInButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md
  },
  signInButtonText: {
    ...typography.label,
    color: colors.surface
  },
  disabledButton: {
    opacity: 0.5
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
