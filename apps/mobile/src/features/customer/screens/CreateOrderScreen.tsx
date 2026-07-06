import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import type { ServiceType } from "@transport/shared";

import { Section } from "../../../components/layout/Section";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import { OrderFormValidation } from "../components/OrderFormValidation";

export type CustomerOrderFormState = {
  clientRequestId: string;
  serviceType: ServiceType;
  pickupLabel: string;
  pickupAddress: string;
  pickupInstructions: string;
  destinationLabel: string;
  destinationAddress: string;
  destinationInstructions: string;
  contactName: string;
  contactPhone: string;
  schedulePreference: string;
  notes: string;
};

type CreateOrderScreenProps = {
  form: CustomerOrderFormState;
  onBack: () => void;
  onChange: (form: CustomerOrderFormState) => void;
  onReview: () => void;
};

export function CreateOrderScreen({ form, onBack, onChange, onReview }: CreateOrderScreenProps) {
  const missingPickup = form.pickupAddress.trim().length === 0;
  const missingDestination = form.destinationAddress.trim().length === 0;
  const missingContact = form.contactName.trim().length === 0 || form.contactPhone.trim().length === 0;
  const canReview = !missingPickup && !missingDestination && !missingContact;

  function updateField<Key extends keyof CustomerOrderFormState>(key: Key, value: CustomerOrderFormState[Key]) {
    onChange({ ...form, [key]: value });
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>{form.serviceType}</Text>
        <Text style={styles.title}>Order details</Text>
        <Text style={styles.description}>Capture the route, contact, schedule, and notes for this order.</Text>
      </View>

      <Section title="Service type">
        <View style={styles.segmented}>
          {(["DELIVERY", "RIDE"] as const).map((serviceType) => (
            <Pressable
              accessibilityLabel={`Select ${serviceType.toLowerCase()} service type`}
              accessibilityRole="button"
              accessibilityState={{ selected: form.serviceType === serviceType }}
              key={serviceType}
              onPress={() => updateField("serviceType", serviceType)}
              style={[styles.segment, form.serviceType === serviceType && styles.activeSegment]}
            >
              <Text style={[styles.segmentText, form.serviceType === serviceType && styles.activeSegmentText]}>{serviceType}</Text>
            </Pressable>
          ))}
        </View>
      </Section>

      <Section title="Pickup">
        <Field label="Label" value={form.pickupLabel} onChangeText={(value) => updateField("pickupLabel", value)} />
        <Field label="Address" value={form.pickupAddress} onChangeText={(value) => updateField("pickupAddress", value)} />
        <Field label="Instructions" value={form.pickupInstructions} onChangeText={(value) => updateField("pickupInstructions", value)} />
      </Section>

      <Section title="Destination">
        <Field label="Label" value={form.destinationLabel} onChangeText={(value) => updateField("destinationLabel", value)} />
        <Field label="Address" value={form.destinationAddress} onChangeText={(value) => updateField("destinationAddress", value)} />
        <Field label="Instructions" value={form.destinationInstructions} onChangeText={(value) => updateField("destinationInstructions", value)} />
      </Section>

      <Section title="Contact and schedule">
        <Field label="Contact name" value={form.contactName} onChangeText={(value) => updateField("contactName", value)} />
        <Field label="Contact phone" keyboardType="phone-pad" value={form.contactPhone} onChangeText={(value) => updateField("contactPhone", value)} />
        <Field label="Schedule" value={form.schedulePreference} onChangeText={(value) => updateField("schedulePreference", value)} />
        <Field label="Notes" multiline value={form.notes} onChangeText={(value) => updateField("notes", value)} />
      </Section>

      <OrderFormValidation missingPickup={missingPickup} missingDestination={missingDestination} missingContact={missingContact} />

      <View style={styles.footer}>
        <Pressable accessibilityLabel="Cancel order creation" accessibilityRole="button" onPress={onBack} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </Pressable>
        <Pressable accessibilityLabel="Review order details" accessibilityRole="button" accessibilityState={{ disabled: !canReview }} disabled={!canReview} onPress={onReview} style={[styles.primaryButton, !canReview && styles.disabledButton]}>
          <Text style={styles.primaryButtonText}>Review</Text>
        </Pressable>
      </View>
    </View>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: "default" | "phone-pad";
  multiline?: boolean;
};

function Field({ label, value, onChangeText, keyboardType = "default", multiline = false }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType={keyboardType}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={label}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, multiline && styles.multilineInput]}
        value={value}
      />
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
  segmented: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    flexDirection: "row",
    gap: spacing.xs,
    padding: spacing.xs
  },
  segment: {
    alignItems: "center",
    borderRadius: 8,
    flex: 1,
    padding: spacing.sm
  },
  activeSegment: {
    backgroundColor: colors.surface
  },
  segmentText: {
    ...typography.label,
    color: colors.textMuted
  },
  activeSegmentText: {
    color: colors.primary
  },
  field: {
    gap: spacing.xs
  },
  fieldLabel: {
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
    paddingVertical: spacing.sm
  },
  multilineInput: {
    minHeight: 88,
    textAlignVertical: "top"
  },
  footer: {
    flexDirection: "row",
    gap: spacing.sm
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    flex: 1,
    padding: spacing.md
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: spacing.md
  },
  disabledButton: {
    opacity: 0.5
  },
  primaryButtonText: {
    ...typography.label,
    color: colors.surface
  },
  secondaryButtonText: {
    ...typography.label,
    color: colors.text
  }
});
