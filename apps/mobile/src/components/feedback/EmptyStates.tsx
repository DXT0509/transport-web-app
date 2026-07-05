import { EmptyState } from "./EmptyState";

export function NoOrdersEmptyState() {
  return <EmptyState title="No orders found" message="Orders for this role and filter will appear here." />;
}

export function NoDriversEmptyState() {
  return <EmptyState title="No drivers available" message="Driver profiles eligible for assignment will appear here." />;
}

export function NoNotificationsEmptyState() {
  return <EmptyState title="No notifications" message="Role-specific order, assignment, and payment notifications will appear here." />;
}

export function NoPaymentEvidenceEmptyState() {
  return <EmptyState title="No QR payment evidence" message="Submitted QR payment evidence will appear here for admin review." />;
}
