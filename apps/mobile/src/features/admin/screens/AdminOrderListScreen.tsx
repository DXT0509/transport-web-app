import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { OrderStatus, PaymentStatus, ServiceType } from "@transport/shared";

import { NoOrdersEmptyState } from "../../../components/feedback/EmptyStates";
import { Section } from "../../../components/layout/Section";
import { colors } from "../../../theme/colors";
import { spacing } from "../../../theme/spacing";
import { typography } from "../../../theme/typography";
import type { Order } from "../../../types/mobile";
import { AdminOrderCard } from "../components/AdminOrderCard";

type AdminOrderListScreenProps = {
  dataMessage?: string;
  isLoading?: boolean;
  orders: Order[];
  onOpenOrder: (orderId: string) => void;
};

type AssignmentFilter = "ALL" | "UNASSIGNED" | "ASSIGNED";

export function AdminOrderListScreen({ dataMessage, isLoading = false, orders, onOpenOrder }: AdminOrderListScreenProps) {
  const [serviceType, setServiceType] = useState<ServiceType | "ALL">("ALL");
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [assignment, setAssignment] = useState<AssignmentFilter>("ALL");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "ALL">("ALL");

  const filteredOrders = useMemo(
    () =>
      orders.filter((order) => {
        const matchesService = serviceType === "ALL" || order.serviceType === serviceType;
        const matchesStatus = status === "ALL" || order.status === status;
        const matchesAssignment = assignment === "ALL" || (assignment === "ASSIGNED" ? Boolean(order.assignedDriverId) : !order.assignedDriverId);
        const matchesPayment = paymentStatus === "ALL" || order.paymentStatus === paymentStatus;

        return matchesService && matchesStatus && matchesAssignment && matchesPayment;
      }),
    [assignment, orders, paymentStatus, serviceType, status]
  );

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Admin</Text>
        <Text style={styles.title}>Orders</Text>
        <Text style={styles.description}>{isLoading ? "Loading orders from the backend." : "Filter backend orders by status before assigning drivers."}</Text>
      </View>

      {dataMessage ? <Text style={styles.message}>{dataMessage}</Text> : null}

      <Section title="Filters">
        <FilterRow label="Service" options={["ALL", "DELIVERY", "RIDE"]} selected={serviceType} onSelect={(value) => setServiceType(value as ServiceType | "ALL")} />
        <FilterRow label="Status" options={["ALL", "SUBMITTED", "ASSIGNED", "COMPLETED"]} selected={status} onSelect={(value) => setStatus(value as OrderStatus | "ALL")} />
        <FilterRow label="Assignment" options={["ALL", "UNASSIGNED", "ASSIGNED"]} selected={assignment} onSelect={(value) => setAssignment(value as AssignmentFilter)} />
        <FilterRow label="Payment" options={["ALL", "NOT_SUBMITTED", "PENDING_REVIEW", "CONFIRMED"]} selected={paymentStatus} onSelect={(value) => setPaymentStatus(value as PaymentStatus | "ALL")} />
      </Section>

      <Section title={`${filteredOrders.length} matching orders`}>
        {filteredOrders.length === 0 ? (
          <NoOrdersEmptyState />
        ) : (
          filteredOrders.map((order) => <AdminOrderCard key={order.id} order={order} onPress={onOpenOrder} />)
        )}
      </Section>
    </View>
  );
}

function FilterRow({ label, options, selected, onSelect }: { label: string; options: string[]; selected: string; onSelect: (value: string) => void }) {
  return (
    <View style={styles.filterGroup}>
      <Text style={styles.filterLabel}>{label}</Text>
      <View style={styles.chips}>
        {options.map((option) => {
          const active = option === selected;

          return (
            <Pressable
              accessibilityLabel={`Set ${label.toLowerCase()} filter to ${option.replaceAll("_", " ").toLowerCase()}`}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              key={option}
              onPress={() => onSelect(option)}
              style={[styles.chip, active && styles.activeChip]}
            >
              <Text style={[styles.chipText, active && styles.activeChipText]}>{option.replaceAll("_", " ")}</Text>
            </Pressable>
          );
        })}
      </View>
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
  filterGroup: {
    gap: spacing.xs
  },
  filterLabel: {
    ...typography.label,
    color: colors.text
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  activeChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  chipText: {
    ...typography.caption,
    color: colors.text
  },
  activeChipText: {
    color: colors.surface
  },
  message: {
    ...typography.body,
    color: colors.danger
  }
});
