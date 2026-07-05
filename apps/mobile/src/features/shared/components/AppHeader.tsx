import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { UserRole } from "@transport/shared";

import { StatusBadge } from "../../../components/status/StatusBadge";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";

type AppHeaderProps = {
  role: UserRole;
  title: string;
  canGoBack: boolean;
  onBack: () => void;
  onNotifications: () => void;
  onProfile: () => void;
};

export function AppHeader({ role, title, canGoBack, onBack, onNotifications, onProfile }: AppHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoBack }}
          disabled={!canGoBack}
          onPress={onBack}
          style={[styles.iconButton, !canGoBack && styles.disabledButton]}
        >
          <Ionicons name="chevron-back" size={22} color={canGoBack ? colors.text : colors.textMuted} />
        </Pressable>

        <View style={styles.titleGroup}>
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          <StatusBadge status={role} />
        </View>

        <View style={styles.actions}>
          <Pressable accessibilityLabel="Open notifications screen" accessibilityRole="button" onPress={onNotifications} style={styles.iconButton}>
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
          </Pressable>
          <Pressable accessibilityLabel="Open profile screen" accessibilityRole="button" onPress={onProfile} style={styles.iconButton}>
            <Ionicons name="person-circle-outline" size={23} color={colors.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  titleGroup: {
    flex: 1,
    gap: spacing.xs
  },
  title: {
    ...typography.heading,
    color: colors.text
  },
  actions: {
    flexDirection: "row",
    gap: spacing.xs
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  disabledButton: {
    opacity: 0.45
  }
});
