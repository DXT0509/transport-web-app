import { StyleSheet, Text, View } from "react-native";

import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";

type OrderFormValidationProps = {
  missingPickup: boolean;
  missingDestination: boolean;
  missingContact: boolean;
};

export function OrderFormValidation({ missingPickup, missingDestination, missingContact }: OrderFormValidationProps) {
  const messages = [
    missingPickup ? "Pickup address is required." : undefined,
    missingDestination ? "Destination address is required." : undefined,
    missingContact ? "Contact name and phone are required." : undefined
  ].filter((message): message is string => Boolean(message));

  if (messages.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Before review</Text>
      {messages.map((message) => (
        <Text key={message} style={styles.message}>
          {message}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dangerMuted,
    borderColor: colors.danger,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  title: {
    ...typography.label,
    color: colors.text
  },
  message: {
    ...typography.body,
    color: colors.danger
  }
});
