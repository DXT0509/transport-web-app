import { useMemo, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import type { OrderStatus, ServiceType, UserRole } from "@transport/shared";

import { Screen } from "../components/layout/Screen";
import { AssignmentNotice, type AssignmentNoticeState } from "../features/admin/components/AssignmentNotice";
import { AdminDashboardScreen } from "../features/admin/screens/AdminDashboardScreen";
import { AdminOrderDetailScreen } from "../features/admin/screens/AdminOrderDetailScreen";
import { AdminOrderListScreen } from "../features/admin/screens/AdminOrderListScreen";
import { AssignDriverScreen } from "../features/admin/screens/AssignDriverScreen";
import { QrPaymentReviewScreen } from "../features/admin/screens/QrPaymentReviewScreen";
import { CustomerOrderDetailScreen } from "../features/customer/screens/CustomerOrderDetailScreen";
import { CustomerOrderHistoryScreen } from "../features/customer/screens/CustomerOrderHistoryScreen";
import { CustomerHomeScreen } from "../features/customer/screens/CustomerHomeScreen";
import { CreateOrderScreen, type CustomerOrderFormState } from "../features/customer/screens/CreateOrderScreen";
import { OrderReviewScreen } from "../features/customer/screens/OrderReviewScreen";
import { AssignedOrderDetailScreen } from "../features/driver/screens/AssignedOrderDetailScreen";
import { DriverHomeScreen } from "../features/driver/screens/DriverHomeScreen";
import { DriverOrderHistoryScreen } from "../features/driver/screens/DriverOrderHistoryScreen";
import { StatusUpdateConfirmationScreen } from "../features/driver/screens/StatusUpdateConfirmationScreen";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { AppHeader } from "../features/shared/components/AppHeader";
import { NotificationsScreen } from "../features/shared/screens/NotificationsScreen";
import { ProfileScreen } from "../features/shared/screens/ProfileScreen";
import { RoleHomeScreen } from "../features/shared/screens/RoleHomeScreen";
import { SignInScreen } from "../features/shared/screens/SignInScreen";
import { createMockSession } from "./mockSession";
import { roleHomeScreen, type AppScreenId } from "./navigationTypes";
import { mockOrders } from "../fixtures/mockOrders";
import { mockDrivers } from "../fixtures/mockUsers";
import type { Order } from "../types/mobile";

export function AppShell() {
  const [selectedRole, setSelectedRole] = useState<UserRole | undefined>();
  const [currentScreen, setCurrentScreen] = useState<AppScreenId>("signIn");
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>();
  const [customerDraft, setCustomerDraft] = useState<CustomerOrderFormState | undefined>();
  const [assignmentNotice, setAssignmentNotice] = useState<AssignmentNoticeState | undefined>();
  const [pendingDriverStatus, setPendingDriverStatus] = useState<OrderStatus | undefined>();

  const session = useMemo(() => (selectedRole ? createMockSession(selectedRole) : undefined), [selectedRole]);
  const selectedOrder = selectedOrderId ? orders.find((order) => order.id === selectedOrderId) : undefined;

  function selectRole(role: UserRole) {
    setSelectedRole(role);
    setCurrentScreen(roleHomeScreen[role]);
    setSelectedOrderId(undefined);
    setCustomerDraft(undefined);
    setAssignmentNotice(undefined);
    setPendingDriverStatus(undefined);
  }

  function signOut() {
    setSelectedRole(undefined);
    setCurrentScreen("signIn");
    setSelectedOrderId(undefined);
    setCustomerDraft(undefined);
    setAssignmentNotice(undefined);
    setPendingDriverStatus(undefined);
  }

  function openCustomerOrder(orderId: string) {
    setSelectedOrderId(orderId);
    setCurrentScreen("customerOrderDetail");
  }

  function openAdminOrder(orderId: string) {
    setSelectedOrderId(orderId);
    setAssignmentNotice(undefined);
    setCurrentScreen("adminOrderDetail");
  }

  function openDriverOrder(orderId: string) {
    setSelectedOrderId(orderId);
    setPendingDriverStatus(undefined);
    setCurrentScreen("driverAssignedOrderDetail");
  }

  function startCustomerOrder(serviceType: ServiceType) {
    setCustomerDraft(createInitialCustomerDraft(session?.customerProfile?.defaultContactName, session?.customerProfile?.defaultContactPhone, serviceType));
    setCurrentScreen("customerCreateOrder");
  }

  function submitCustomerOrder() {
    if (!session?.customerProfile || !customerDraft) {
      return;
    }

    const now = new Date().toISOString();
    const orderId = `order-local-${Date.now()}`;
    const newOrder: Order = {
      id: orderId,
      serviceType: customerDraft.serviceType,
      customerId: session.customerProfile.id,
      pickup: {
        label: customerDraft.pickupLabel || "Pickup",
        address: customerDraft.pickupAddress,
        contactName: customerDraft.contactName,
        contactPhone: customerDraft.contactPhone,
        instructions: customerDraft.pickupInstructions || undefined
      },
      destination: {
        label: customerDraft.destinationLabel || "Destination",
        address: customerDraft.destinationAddress,
        contactName: customerDraft.contactName,
        contactPhone: customerDraft.contactPhone,
        instructions: customerDraft.destinationInstructions || undefined
      },
      notes: customerDraft.notes || undefined,
      schedulePreference: customerDraft.schedulePreference,
      status: "SUBMITTED",
      paymentStatus: "NOT_SUBMITTED",
      createdAt: now,
      updatedAt: now,
      assignments: [],
      statusEvents: [
        {
          id: `event-local-${Date.now()}`,
          orderId,
          newStatus: "SUBMITTED",
          actorId: session.user.id,
          actorRole: "CUSTOMER",
          timestamp: now,
          note: "Customer submitted mock order."
        }
      ]
    };

    setOrders((currentOrders) => [newOrder, ...currentOrders]);
    setSelectedOrderId(newOrder.id);
    setCustomerDraft(undefined);
    setCurrentScreen("customerOrderDetail");
  }

  function assignDriver(driverId: string) {
    if (!session || !selectedOrder) {
      return;
    }

    const currentDriverId = selectedOrder.assignedDriverId;
    const driver = mockDrivers.find((candidate) => candidate.id === driverId);

    if (!driver || driver.availability !== "AVAILABLE") {
      setAssignmentNotice({
        status: "unavailable",
        message: driver ? `${driver.vehicleLabel} is ${driver.availability.toLowerCase()} in mock data.` : "Selected driver is unavailable."
      });
      setCurrentScreen("adminOrderDetail");
      return;
    }

    const now = new Date().toISOString();
    const reassignment = Boolean(currentDriverId && currentDriverId !== driverId);

    setOrders((currentOrders) =>
      currentOrders.map((order) => {
        if (order.id !== selectedOrder.id) {
          return order;
        }

        const assignmentId = `assignment-local-${Date.now()}`;
        const eventId = `event-local-${Date.now()}`;

        return {
          ...order,
          assignedDriverId: driverId,
          status: order.status === "SUBMITTED" ? "ASSIGNED" : order.status,
          updatedAt: now,
          assignments: [
            ...order.assignments.map((assignment) => ({ ...assignment, active: false })),
            {
              id: assignmentId,
              orderId: order.id,
              driverId,
              assignedByAdminId: session.user.id,
              assignedAt: now,
              active: true,
              reason: reassignment ? "Mock reassignment from admin flow." : undefined
            }
          ],
          statusEvents: [
            ...order.statusEvents,
            {
              id: eventId,
              orderId: order.id,
              previousStatus: order.status,
              newStatus: order.status === "SUBMITTED" ? "ASSIGNED" : order.status,
              actorId: session.user.id,
              actorRole: "ADMIN",
              timestamp: now,
              note: reassignment ? "Admin reassigned mock driver." : "Admin assigned mock driver."
            }
          ]
        };
      })
    );

    setAssignmentNotice({
      status: reassignment ? "reassigned" : "assigned",
      message: reassignment ? "Driver reassignment was applied in local state." : "Driver assignment was applied in local state."
    });
    setCurrentScreen("adminOrderDetail");
  }

  function requestDriverStatusUpdate(nextStatus: OrderStatus) {
    if (selectedOrder?.paymentStatus === "REJECTED") {
      return;
    }

    if (selectedOrder?.paymentStatus === "PENDING_REVIEW" && selectedOrder.paymentReview && nextStatus === "COMPLETED") {
      return;
    }

    setPendingDriverStatus(nextStatus);
    setCurrentScreen("driverStatusConfirmation");
  }

  function confirmDriverStatusUpdate() {
    if (!session || !selectedOrder || !pendingDriverStatus) {
      return;
    }

    const now = new Date().toISOString();
    const nextStatus = pendingDriverStatus;

    setOrders((currentOrders) =>
      currentOrders.map((order) => {
        if (order.id !== selectedOrder.id) {
          return order;
        }

        return {
          ...order,
          status: nextStatus,
          updatedAt: now,
          statusEvents: [
            ...order.statusEvents,
            {
              id: `event-local-${Date.now()}`,
              orderId: order.id,
              previousStatus: order.status,
              newStatus: nextStatus,
              actorId: session.user.id,
              actorRole: "DRIVER",
              timestamp: now,
              note: "Driver confirmed mock status update."
            }
          ]
        };
      })
    );

    setPendingDriverStatus(undefined);
    setCurrentScreen("driverAssignedOrderDetail");
  }

  function confirmPaymentReview() {
    applyPaymentReviewDecision("CONFIRMED");
  }

  function rejectPaymentReview(reason: string) {
    applyPaymentReviewDecision("REJECTED", reason);
  }

  function applyPaymentReviewDecision(status: "CONFIRMED" | "REJECTED", rejectionReason?: string) {
    if (!session || session.role !== "ADMIN" || !selectedOrder) {
      return;
    }

    const now = new Date().toISOString();

    setOrders((currentOrders) =>
      currentOrders.map((order) => {
        if (order.id !== selectedOrder.id) {
          return order;
        }

        return {
          ...order,
          paymentStatus: status,
          updatedAt: now,
          paymentReview: {
            id: order.paymentReview?.id ?? `payment-review-local-${Date.now()}`,
            orderId: order.id,
            evidenceLabel: order.paymentReview?.evidenceLabel ?? "QR transfer screenshot",
            status,
            reviewedByAdminId: session.user.id,
            reviewedAt: now,
            rejectionReason: status === "REJECTED" ? rejectionReason : undefined
          },
          statusEvents: [
            ...order.statusEvents,
            {
              id: `event-local-${Date.now()}`,
              orderId: order.id,
              previousStatus: order.status,
              newStatus: order.status,
              actorId: session.user.id,
              actorRole: "ADMIN",
              timestamp: now,
              note: status === "CONFIRMED" ? "Admin confirmed mock QR payment." : `Admin rejected mock QR payment: ${rejectionReason}`
            }
          ]
        };
      })
    );

    setCurrentScreen("adminOrderDetail");
  }

  function goBack() {
    if (currentScreen === "customerOrderReview") {
      setCurrentScreen("customerCreateOrder");
      return;
    }

    if (currentScreen === "customerCreateOrder" || currentScreen === "customerOrderDetail" || currentScreen === "customerOrderHistory") {
      setCurrentScreen("customerHome");
      return;
    }

    if (currentScreen === "adminAssignDriver") {
      setCurrentScreen("adminOrderDetail");
      return;
    }

    if (currentScreen === "adminQrPaymentReview") {
      setCurrentScreen("adminOrderDetail");
      return;
    }

    if (currentScreen === "adminOrderDetail") {
      setCurrentScreen("adminOrderList");
      return;
    }

    if (currentScreen === "adminOrderList") {
      setCurrentScreen("adminDashboard");
      return;
    }

    if (currentScreen === "driverStatusConfirmation") {
      setCurrentScreen("driverAssignedOrderDetail");
      return;
    }

    if (currentScreen === "driverAssignedOrderDetail" || currentScreen === "driverOrderHistory") {
      setCurrentScreen("driverHome");
      return;
    }

    setCurrentScreen(session ? roleHomeScreen[session.role] : "signIn");
  }

  function renderCurrentScreen() {
    if (!session || currentScreen === "signIn") {
      return <SignInScreen selectedRole={selectedRole} onSelectRole={selectRole} />;
    }

    if (currentScreen === "notifications") {
      return <NotificationsScreen session={session} />;
    }

    if (currentScreen === "profile") {
      return <ProfileScreen session={session} onSignOut={signOut} />;
    }

    if (session.role === "CUSTOMER") {
      if (currentScreen === "customerHome") {
        return <CustomerHomeScreen session={session} orders={orders} onCreateOrder={startCustomerOrder} onOpenHistory={() => setCurrentScreen("customerOrderHistory")} onOpenOrder={openCustomerOrder} />;
      }

      if (currentScreen === "customerCreateOrder" && customerDraft) {
        return <CreateOrderScreen form={customerDraft} onBack={() => setCurrentScreen("customerHome")} onChange={setCustomerDraft} onReview={() => setCurrentScreen("customerOrderReview")} />;
      }

      if (currentScreen === "customerOrderReview" && customerDraft) {
        return <OrderReviewScreen form={customerDraft} onBack={() => setCurrentScreen("customerCreateOrder")} onSubmit={submitCustomerOrder} />;
      }

      if (currentScreen === "customerOrderDetail" && selectedOrder) {
        return <CustomerOrderDetailScreen order={selectedOrder} onBackHome={() => setCurrentScreen("customerHome")} />;
      }

      if (currentScreen === "customerOrderHistory") {
        return <CustomerOrderHistoryScreen session={session} orders={orders} onOpenOrder={openCustomerOrder} />;
      }
    }

    if (session.role === "ADMIN") {
      if (currentScreen === "adminDashboard") {
        return <AdminDashboardScreen orders={orders} onOpenOrders={() => setCurrentScreen("adminOrderList")} />;
      }

      if (currentScreen === "adminOrderList") {
        return <AdminOrderListScreen orders={orders} onOpenOrder={openAdminOrder} />;
      }

      if (currentScreen === "adminOrderDetail" && selectedOrder) {
        return (
          <AdminOrderDetailScreen
            assignmentNotice={assignmentNotice ? <AssignmentNotice state={assignmentNotice} /> : undefined}
            order={selectedOrder}
            onAssignDriver={() => setCurrentScreen("adminAssignDriver")}
            onReviewPayment={() => setCurrentScreen("adminQrPaymentReview")}
          />
        );
      }

      if (currentScreen === "adminAssignDriver" && selectedOrder) {
        return <AssignDriverScreen order={selectedOrder} onCancel={() => setCurrentScreen("adminOrderDetail")} onSelectDriver={assignDriver} />;
      }

      if (currentScreen === "adminQrPaymentReview" && selectedOrder) {
        return <QrPaymentReviewScreen order={selectedOrder} onBack={() => setCurrentScreen("adminOrderDetail")} onConfirm={confirmPaymentReview} onReject={rejectPaymentReview} />;
      }
    }

    if (session.role === "DRIVER") {
      if (currentScreen === "driverHome") {
        return <DriverHomeScreen session={session} orders={orders} onOpenHistory={() => setCurrentScreen("driverOrderHistory")} onOpenOrder={openDriverOrder} />;
      }

      if (currentScreen === "driverAssignedOrderDetail" && selectedOrder) {
        return <AssignedOrderDetailScreen order={selectedOrder} onRequestStatusUpdate={requestDriverStatusUpdate} />;
      }

      if (currentScreen === "driverStatusConfirmation" && selectedOrder && pendingDriverStatus) {
        return <StatusUpdateConfirmationScreen nextStatus={pendingDriverStatus} order={selectedOrder} onBack={() => setCurrentScreen("driverAssignedOrderDetail")} onConfirm={confirmDriverStatusUpdate} />;
      }

      if (currentScreen === "driverOrderHistory") {
        return <DriverOrderHistoryScreen session={session} orders={orders} onOpenOrder={openDriverOrder} />;
      }
    }

    return <RoleHomeScreen session={session} onNavigate={setCurrentScreen} />;
  }

  const titleByScreen: Record<AppScreenId, string> = {
    signIn: "Mock sign in",
    roleHome: "Home",
    notifications: "Notifications",
    profile: "Profile",
    customerHome: "Customer Home",
    customerCreateOrder: "Create Order",
    customerOrderReview: "Review Order",
    customerOrderDetail: "Order Detail",
    customerOrderHistory: "Order History",
    driverHome: "Driver Home",
    driverAssignedOrderDetail: "Assigned Order",
    driverStatusConfirmation: "Confirm Status",
    driverOrderHistory: "Driver History",
    adminDashboard: "Admin Dashboard",
    adminOrderList: "Orders",
    adminOrderDetail: "Order Detail",
    adminAssignDriver: "Assign Driver",
    adminQrPaymentReview: "QR Payment Review",
    adminDriverList: "Drivers"
  };

  return (
    <SafeAreaProvider>
      <View style={styles.app}>
        {session ? (
          <AppHeader
            role={session.role}
            title={titleByScreen[currentScreen]}
            canGoBack={currentScreen !== roleHomeScreen[session.role]}
            onBack={goBack}
            onNotifications={() => setCurrentScreen("notifications")}
            onProfile={() => setCurrentScreen("profile")}
          />
        ) : null}
        <Screen style={styles.screen}>{renderCurrentScreen()}</Screen>
      </View>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: colors.background
  },
  screen: {
    paddingTop: spacing.md
  }
});

function createInitialCustomerDraft(defaultContactName = "", defaultContactPhone = "", serviceType: ServiceType = "DELIVERY"): CustomerOrderFormState {
  return {
    serviceType,
    pickupLabel: serviceType === "DELIVERY" ? "Warehouse" : "Home",
    pickupAddress: "",
    pickupInstructions: "",
    destinationLabel: serviceType === "DELIVERY" ? "Office" : "Destination",
    destinationAddress: "",
    destinationInstructions: "",
    contactName: defaultContactName,
    contactPhone: defaultContactPhone,
    schedulePreference: "Now",
    notes: ""
  };
}
