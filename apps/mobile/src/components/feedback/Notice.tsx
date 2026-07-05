import { StyleSheet, Text, View } from "react-native";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

type NoticeTone = "info" | "success" | "warning" | "danger";

type NoticeProps = {
  title: string;
  message?: string;
  tone?: NoticeTone;
};

const toneStyles: Record<NoticeTone, { backgroundColor: string; borderColor: string }> = {
  info: { backgroundColor: colors.infoMuted, borderColor: colors.info },
  success: { backgroundColor: colors.successMuted, borderColor: colors.success },
  warning: { backgroundColor: colors.warningMuted, borderColor: colors.warning },
  danger: { backgroundColor: colors.dangerMuted, borderColor: colors.danger }
};

export function Notice({ title, message, tone = "info" }: NoticeProps) {
  return (
    <View style={[styles.container, toneStyles[tone]]}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderLeftWidth: 4,
    borderRadius: 8,
    gap: spacing.xs,
    padding: spacing.md
  },
  title: {
    ...typography.label,
    color: colors.text
  },
  message: {
    ...typography.body,
    color: colors.textMuted
  }
});
