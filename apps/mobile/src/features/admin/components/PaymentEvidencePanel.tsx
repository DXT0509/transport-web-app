import { StyleSheet, Text, View } from "react-native";

import { NoPaymentEvidenceEmptyState } from "../../../components/feedback/EmptyStates";
import { PaymentBadge } from "../../../components/status/PaymentBadge";
import { mockUsers } from "../../../fixtures/mockUsers";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { PaymentReview } from "../../../types/mobile";

type PaymentEvidencePanelProps = {
  paymentReview?: PaymentReview;
};

export function PaymentEvidencePanel({ paymentReview }: PaymentEvidencePanelProps) {
  if (!paymentReview) {
    return <NoPaymentEvidenceEmptyState />;
  }

  const reviewer = paymentReview.reviewedByAdminId ? mockUsers.find((user) => user.id === paymentReview.reviewedByAdminId) : undefined;

  return (
    <View style={styles.panel}>
      <View style={styles.evidenceBox}>
        <Text style={styles.qrText}>QR</Text>
        <Text style={styles.evidenceLabel}>{paymentReview.evidenceLabel}</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>Review status</Text>
        <PaymentBadge status={paymentReview.status} />
      </View>

      <MetaLine label="Evidence ref" value={paymentReview.id} />
      <MetaLine label="Reviewed by" value={reviewer?.displayName ?? paymentReview.reviewedByAdminId ?? "Not reviewed"} />
      <MetaLine label="Reviewed at" value={paymentReview.reviewedAt ? formatDate(paymentReview.reviewedAt) : "Not reviewed"} />
      {paymentReview.rejectionReason ? <MetaLine label="Rejection reason" value={paymentReview.rejectionReason} /> : null}
    </View>
  );
}

function MetaLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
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
  evidenceBox: {
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.xs,
    minHeight: 168,
    justifyContent: "center",
    padding: spacing.md
  },
  qrText: {
    color: colors.primary,
    fontSize: 48,
    fontWeight: "800",
    letterSpacing: 0,
    lineHeight: 56
  },
  evidenceLabel: {
    ...typography.body,
    color: colors.text,
    textAlign: "center"
  },
  metaRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  line: {
    gap: spacing.xxs
  },
  metaLabel: {
    ...typography.caption,
    color: colors.textMuted
  },
  metaValue: {
    ...typography.body,
    color: colors.text
  }
});
