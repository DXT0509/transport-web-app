import { StyleSheet, Text, View } from "react-native";

import type { OrderStatus } from "@transport/shared";

import { PaymentSummaryCard } from "../../../components/cards/PaymentSummaryCard";
import { RouteSummaryCard } from "../../../components/cards/RouteSummaryCard";
import { Notice } from "../../../components/feedback/Notice";
import { Section } from "../../../components/layout/Section";
import { StatusBadge } from "../../../components/status/StatusBadge";
import { StatusTimeline } from "../../../components/status/StatusTimeline";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";
import { StatusActionPanel } from "../components/StatusActionPanel";

type AssignedOrderDetailScreenProps = {
  order: Order;
  allowedStatusTransitions: OrderStatus[];
  onRequestStatusUpdate: (nextStatus: OrderStatus) => void;
};

export function AssignedOrderDetailScreen({ order, allowedStatusTransitions, onRequestStatusUpdate }: AssignedOrderDetailScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>{order.serviceType}</Text>
        <Text style={styles.title}>
          {order.pickup.label} to {order.destination.label}
        </Text>
        <Text style={styles.description}>{order.id}</Text>
        <View style={styles.badges}>
          <StatusBadge status={order.status} />
        </View>
      </View>

      {order.paymentStatus === "REJECTED" ? <Notice title="QR payment rejected. Wait for admin handling before updating this order." tone="danger" /> : null}

      <Section title="Driver visibility">
        <Notice title="Driver view" message="Shows fulfillment route, contact-safe stop details, payment state, next status action, and status history. Admin assignment and payment review controls are hidden." />
      </Section>

      <Section title="Driver action">
        <StatusActionPanel
          allowedTransitions={allowedStatusTransitions}
          hasQrPaymentReview={Boolean(order.paymentReview)}
          paymentStatus={order.paymentStatus}
          status={order.status}
          onRequestStatusUpdate={onRequestStatusUpdate}
        />
      </Section>

      <Section title="Fulfillment details">
        <RouteSummaryCard order={order} role="DRIVER" />
      </Section>

      <Section title="Payment">
        <PaymentSummaryCard order={order} role="DRIVER" />
      </Section>

      <Section title="Status history">
        <StatusTimeline events={order.statusEvents} />
      </Section>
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
  badges: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  }
});
