import { Pressable, StyleSheet, Text, View } from "react-native";

import type { OrderStatus, PaymentStatus } from "@transport/shared";

import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";

type StatusActionPanelProps = {
  allowedTransitions?: OrderStatus[];
  hasQrPaymentReview?: boolean;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  onRequestStatusUpdate: (nextStatus: OrderStatus) => void;
};

const nextStatusByStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  ASSIGNED: "ACCEPTED",
  ACCEPTED: "EN_ROUTE_TO_PICKUP",
  EN_ROUTE_TO_PICKUP: "PICKED_UP",
  PICKED_UP: "EN_ROUTE_TO_DESTINATION",
  EN_ROUTE_TO_DESTINATION: "COMPLETED"
};

export function getNextDriverStatus(status: OrderStatus): OrderStatus | undefined {
  return nextStatusByStatus[status];
}

export function StatusActionPanel({ allowedTransitions, hasQrPaymentReview = false, paymentStatus, status, onRequestStatusUpdate }: StatusActionPanelProps) {
  const nextStatus = allowedTransitions ? allowedTransitions[0] : getNextDriverStatus(status);
  const blockedReason = getPaymentBlockedReason(paymentStatus, nextStatus, hasQrPaymentReview);

  if (!nextStatus) {
    return (
      <View style={styles.panel}>
        <Text style={styles.title}>No status action</Text>
        <Text style={styles.body}>This order has no next driver action from the current status.</Text>
      </View>
    );
  }

  if (blockedReason) {
    return (
      <View style={styles.panel}>
        <Text style={styles.title}>Status action blocked</Text>
        <Text style={styles.body}>{blockedReason}</Text>
        <View style={styles.disabledButton}>
          <Text style={styles.disabledButtonText}>{actionLabel(nextStatus)}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.panel}>
      <Text style={styles.title}>Next driver action</Text>
      <Text style={styles.body}>{status.replaceAll("_", " ")} to {nextStatus.replaceAll("_", " ")}</Text>
      <Pressable accessibilityLabel={`Request status update to ${nextStatus.replaceAll("_", " ").toLowerCase()}`} accessibilityRole="button" onPress={() => onRequestStatusUpdate(nextStatus)} style={styles.button}>
        <Text style={styles.buttonText}>{actionLabel(nextStatus)}</Text>
      </Pressable>
    </View>
  );
}

function getPaymentBlockedReason(paymentStatus: PaymentStatus, nextStatus: OrderStatus | undefined, hasQrPaymentReview: boolean): string | undefined {
  if (paymentStatus === "REJECTED") {
    return "Payment review was rejected. Wait for admin handling before changing this order status.";
  }

  if (paymentStatus === "PENDING_REVIEW" && hasQrPaymentReview && nextStatus === "COMPLETED") {
    return "QR payment is still pending review. Completion is blocked until admin confirms payment.";
  }

  return undefined;
}

function actionLabel(status: OrderStatus): string {
  const labels: Partial<Record<OrderStatus, string>> = {
    ACCEPTED: "Accept order",
    EN_ROUTE_TO_PICKUP: "Start pickup route",
    PICKED_UP: "Mark picked up",
    EN_ROUTE_TO_DESTINATION: "Start destination route",
    COMPLETED: "Complete order"
  };

  return labels[status] ?? `Move to ${status.replaceAll("_", " ")}`;
}

const styles = StyleSheet.create({
  panel: {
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
  body: {
    ...typography.body,
    color: colors.textMuted
  },
  button: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md
  },
  buttonText: {
    ...typography.label,
    color: colors.surface
  },
  disabledButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    padding: spacing.md
  },
  disabledButtonText: {
    ...typography.label,
    color: colors.textMuted
  }
});
