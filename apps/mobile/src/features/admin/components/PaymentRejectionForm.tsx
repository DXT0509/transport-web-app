import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";

type PaymentRejectionFormProps = {
  isSubmitting?: boolean;
  onReject: (reason: string) => void;
};

export function PaymentRejectionForm({ isSubmitting = false, onReject }: PaymentRejectionFormProps) {
  const [reason, setReason] = useState("");
  const trimmedReason = reason.trim();
  const canReject = trimmedReason.length > 0 && !isSubmitting;

  return (
    <View style={styles.form}>
      <Text style={styles.title}>Reject payment</Text>
      <TextInput
        accessibilityLabel="Payment rejection reason"
        multiline
        onChangeText={setReason}
        placeholder="Reason for customer correction"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        textAlignVertical="top"
        value={reason}
      />
      <Pressable accessibilityLabel="Reject QR payment" accessibilityRole="button" accessibilityState={{ disabled: !canReject }} disabled={!canReject} onPress={() => onReject(trimmedReason)} style={[styles.button, !canReject && styles.disabledButton]}>
        <Text style={styles.buttonText}>{isSubmitting ? "Saving decision..." : "Reject with reason"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  title: {
    ...typography.label,
    color: colors.text
  },
  input: {
    ...typography.body,
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    minHeight: 112,
    padding: spacing.md
  },
  button: {
    alignItems: "center",
    backgroundColor: colors.danger,
    borderRadius: 8,
    padding: spacing.md
  },
  disabledButton: {
    backgroundColor: colors.surfaceMuted
  },
  buttonText: {
    ...typography.label,
    color: colors.surface
  }
});
