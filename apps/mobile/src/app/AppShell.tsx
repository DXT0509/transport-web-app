import { useEffect, useMemo, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import type { OrderStatus, ServiceType, UserRole } from "@transport/shared";

import { Notice } from "../components/feedback/Notice";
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
import { roleHomeScreen, type AppScreenId } from "./navigationTypes";
import { mockOrders } from "../fixtures/mockOrders";
import {
  createDevMockAuthenticatedSession,
  getCurrentAuthenticatedSession,
  signInWithPassword,
  signOutAuthenticatedSession,
  subscribeToSessionExpiry,
  type AuthenticatedSession,
  type SignInCredentials
} from "../services/auth/sessionService";
import {
  createAdminOrdersProvider,
  createCustomerOrdersProvider,
  createDriverOrdersProvider,
  createFixtureAdminOrdersProvider,
  createFixtureCustomerOrdersProvider,
  createFixtureDriverOrdersProvider,
  createPaymentReviewProvider,
  getAllowedDriverStatusTransitions,
  type AdminDriverProfile
} from "../services/data";
import { backendStateMessage, loadingState, mapBackendErrorState, mapBackendResultState } from "../services/data/backendState";
import { getMigrationFlags, isRoleFlowBackendBacked, resolveDataSourceMode } from "../services/data/dataSourceConfig";
import type { Order } from "../types/mobile";

declare const process: {
  env?: Record<string, string | undefined>;
};
declare const __DEV__: boolean;

export function AppShell() {
  const [selectedDevRole, setSelectedDevRole] = useState<UserRole | undefined>();
  const [session, setSession] = useState<AuthenticatedSession | undefined>();
  const [authMessage, setAuthMessage] = useState<string | undefined>();
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<AppScreenId>("signIn");
  // Local fixture state is dev-only fallback data for mock sessions/fixture mode.
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [driverOrders, setDriverOrders] = useState<Order[]>([]);
  const [eligibleDrivers, setEligibleDrivers] = useState<AdminDriverProfile[]>([]);
  const [customerDataMessage, setCustomerDataMessage] = useState<string | undefined>();
  const [adminDataMessage, setAdminDataMessage] = useState<string | undefined>();
  const [driverDataMessage, setDriverDataMessage] = useState<string | undefined>();
  const [isLoadingCustomerOrders, setIsLoadingCustomerOrders] = useState(false);
  const [isLoadingAdminOrders, setIsLoadingAdminOrders] = useState(false);
  const [isLoadingDriverOrders, setIsLoadingDriverOrders] = useState(false);
  const [isAssigningDriver, setIsAssigningDriver] = useState(false);
  const [isSubmittingCustomerOrder, setIsSubmittingCustomerOrder] = useState(false);
  const [isSubmittingDriverStatus, setIsSubmittingDriverStatus] = useState(false);
  const [isReviewingPayment, setIsReviewingPayment] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>();
  const [customerDraft, setCustomerDraft] = useState<CustomerOrderFormState | undefined>();
  const [assignmentNotice, setAssignmentNotice] = useState<AssignmentNoticeState | undefined>();
  const [pendingDriverStatus, setPendingDriverStatus] = useState<OrderStatus | undefined>();

  const dataSourceMode = useMemo(() => resolveDataSourceMode(), []);
  const migrationFlags = useMemo(() => getMigrationFlags(dataSourceMode), [dataSourceMode]);
  const useBackendCustomerFlow = session?.source === "backend" && session.appUser.role === "CUSTOMER" && isRoleFlowBackendBacked("CUSTOMER", migrationFlags);
  const useBackendAdminFlow = session?.source === "backend" && session.appUser.role === "ADMIN" && isRoleFlowBackendBacked("ADMIN", migrationFlags);
  const useBackendDriverFlow = session?.source === "backend" && session.appUser.role === "DRIVER" && isRoleFlowBackendBacked("DRIVER", migrationFlags);

  const customerProvider = useMemo(() => {
    if (useBackendCustomerFlow) {
      return createCustomerOrdersProvider();
    }

    const customerId = session?.customerProfile?.id;
    return customerId ? createFixtureCustomerOrdersProvider(customerId) : undefined;
  }, [session, useBackendCustomerFlow]);
  const adminProvider = useMemo(() => (useBackendAdminFlow ? createAdminOrdersProvider() : createFixtureAdminOrdersProvider(orders)), [orders, useBackendAdminFlow]);
  const paymentReviewProvider = useMemo(() => (useBackendAdminFlow ? createPaymentReviewProvider() : undefined), [useBackendAdminFlow]);
  const driverProvider = useMemo(() => {
    if (useBackendDriverFlow) {
      return createDriverOrdersProvider();
    }

    const driverId = session?.driverProfile?.id;
    return driverId ? createFixtureDriverOrdersProvider(driverId) : undefined;
  }, [session, useBackendDriverFlow]);
  const selectedOrder = selectedOrderId
    ? session?.appUser.role === "CUSTOMER"
      ? customerOrders.find((order) => order.id === selectedOrderId)
      : session?.appUser.role === "ADMIN"
        ? adminOrders.find((order) => order.id === selectedOrderId)
      : session?.appUser.role === "DRIVER"
        ? driverOrders.find((order) => order.id === selectedOrderId)
      : orders.find((order) => order.id === selectedOrderId)
    : undefined;
  // Mock role switching is intentionally hidden unless a developer opts in.
  const showDevFallback = __DEV__ && process.env?.EXPO_PUBLIC_ENABLE_MOCK_ROLE_FALLBACK === "true";

  useEffect(() => {
    let isMounted = true;

    getCurrentAuthenticatedSession()
      .then((result) => {
        if (!isMounted) {
          return;
        }

        if (result.ok) {
          applySession(result.data);
        } else if (result.error.code !== "UNAUTHENTICATED" && result.error.code !== "CONFIGURATION") {
          resetProtectedState(result.error.message);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsRestoringSession(false);
        }
      });

    let unsubscribe: (() => void) | undefined;

    try {
      unsubscribe = subscribeToSessionExpiry((message) => resetProtectedState(message));
    } catch {
      unsubscribe = undefined;
    }

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (session?.appUser.role === "CUSTOMER") {
      void refreshCustomerOrders();
    }
  }, [session?.appUser.role, session?.source, session?.customerProfile?.id]);

  useEffect(() => {
    if (session?.appUser.role === "ADMIN") {
      void refreshAdminOrders();
      void refreshEligibleDrivers();
    }
  }, [session?.appUser.role, session?.source]);

  useEffect(() => {
    if (session?.appUser.role === "DRIVER") {
      void refreshDriverOrders();
    }
  }, [session?.appUser.role, session?.source, session?.driverProfile?.id]);

  async function signIn(credentials: SignInCredentials) {
    setIsSigningIn(true);
    setAuthMessage(undefined);

    const result = await signInWithPassword(credentials);

    if (result.ok) {
      applySession(result.data);
    } else {
      resetProtectedState(result.error.message);
    }

    setIsSigningIn(false);
  }

  function selectDevRole(role: UserRole) {
    if (!showDevFallback) {
      return;
    }

    setSelectedDevRole(role);
    applySession(createDevMockAuthenticatedSession(role));
  }

  async function signOut() {
    if (session?.source === "backend") {
      try {
        await signOutAuthenticatedSession();
      } catch {
        resetProtectedState("Session ended locally. Please sign in again.");
        return;
      }
    }

    resetProtectedState();
  }

  function applySession(nextSession: AuthenticatedSession) {
    setSession(nextSession);
    setAuthMessage(undefined);
    setSelectedDevRole(nextSession.source === "mockDev" ? nextSession.role : undefined);
    setCurrentScreen(roleHomeScreen[nextSession.appUser.role]);
    setSelectedOrderId(undefined);
    setCustomerDraft(undefined);
    setCustomerOrders([]);
    setAdminOrders([]);
    setDriverOrders([]);
    setEligibleDrivers([]);
    setCustomerDataMessage(undefined);
    setAdminDataMessage(undefined);
    setDriverDataMessage(undefined);
    setAssignmentNotice(undefined);
    setPendingDriverStatus(undefined);
    setIsReviewingPayment(false);
  }

  function resetProtectedState(message?: string) {
    setSession(undefined);
    setSelectedDevRole(undefined);
    setAuthMessage(message);
    setCurrentScreen("signIn");
    setSelectedOrderId(undefined);
    setCustomerDraft(undefined);
    setCustomerOrders([]);
    setAdminOrders([]);
    setDriverOrders([]);
    setEligibleDrivers([]);
    setCustomerDataMessage(undefined);
    setAdminDataMessage(undefined);
    setDriverDataMessage(undefined);
    setAssignmentNotice(undefined);
    setPendingDriverStatus(undefined);
    setIsReviewingPayment(false);
  }

  async function openCustomerOrder(orderId: string) {
    setSelectedOrderId(orderId);
    setCurrentScreen("customerOrderDetail");

    if (customerProvider) {
      const result = await customerProvider.getOrder(orderId);

      if (result.ok) {
        setCustomerOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setCustomerDataMessage(undefined);
      } else {
        setCustomerDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
      }
    }
  }

  async function openAdminOrder(orderId: string) {
    setSelectedOrderId(orderId);
    setAssignmentNotice(undefined);
    setCurrentScreen("adminOrderDetail");

    if (adminProvider) {
      const result = await adminProvider.getOrder(orderId);

      if (result.ok) {
        setAdminOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setAdminDataMessage(undefined);
      } else {
        setAdminDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
      }
    }
  }

  async function openDriverOrder(orderId: string) {
    setSelectedOrderId(orderId);
    setPendingDriverStatus(undefined);
    setCurrentScreen("driverAssignedOrderDetail");

    if (driverProvider) {
      const result = await driverProvider.getOrder(orderId);

      if (result.ok) {
        setDriverOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setDriverDataMessage(undefined);
      } else {
        setDriverDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
      }
    }
  }

  function startCustomerOrder(serviceType: ServiceType) {
    setCustomerDraft(createInitialCustomerDraft(session?.customerProfile?.defaultContactName, session?.customerProfile?.defaultContactPhone, serviceType));
    setCurrentScreen("customerCreateOrder");
  }

  async function submitCustomerOrder() {
    if (!session?.customerProfile || !customerDraft || !customerProvider || isSubmittingCustomerOrder) {
      return;
    }

    setIsSubmittingCustomerOrder(true);
    setCustomerDataMessage(undefined);

    const result = await customerProvider.createOrder(toCustomerOrderDraft(customerDraft));

    if (result.ok) {
      setCustomerOrders((currentOrders) => upsertOrder(currentOrders, result.data));
      setOrders((currentOrders) => upsertOrder(currentOrders, result.data));
      setSelectedOrderId(result.data.id);
      setCustomerDraft(undefined);
      setCurrentScreen("customerOrderDetail");
    } else {
      setCustomerDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
    }

    setIsSubmittingCustomerOrder(false);
  }

  async function refreshCustomerOrders() {
    if (!customerProvider) {
      return;
    }

    setIsLoadingCustomerOrders(true);
    setCustomerDataMessage(backendStateMessage(loadingState("Loading customer orders...")));

    const [activeResult, historyResult] = await Promise.all([customerProvider.listActiveOrders(), customerProvider.listOrderHistory()]);

    if (activeResult.ok && historyResult.ok) {
      setCustomerOrders([...activeResult.data, ...historyResult.data]);
      setCustomerDataMessage(backendStateMessage(mapBackendResultState({ ok: true, data: [...activeResult.data, ...historyResult.data] }, "No customer orders are available yet.")));
    } else {
      setCustomerDataMessage(backendStateMessage(!activeResult.ok ? mapBackendErrorState(activeResult.error) : historyResult.ok ? undefined : mapBackendErrorState(historyResult.error)));
    }

    setIsLoadingCustomerOrders(false);
  }

  async function refreshAdminOrders() {
    setIsLoadingAdminOrders(true);
    setAdminDataMessage(backendStateMessage(loadingState("Loading admin orders...")));

    const result = await adminProvider.listOrders();

    if (result.ok) {
      setAdminOrders(result.data);
      setAdminDataMessage(backendStateMessage(mapBackendResultState(result, "No admin orders are available yet.")));
    } else {
      setAdminDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
    }

    setIsLoadingAdminOrders(false);
  }

  async function refreshEligibleDrivers() {
    if (!adminProvider) {
      return;
    }

    const result = await adminProvider.listEligibleDrivers();

    if (result.ok) {
      setEligibleDrivers(result.data);
      setAdminDataMessage(undefined);
    } else {
      setAdminDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
    }
  }

  async function refreshDriverOrders() {
    if (!driverProvider) {
      return;
    }

    setIsLoadingDriverOrders(true);
    setDriverDataMessage(backendStateMessage(loadingState("Loading driver assignments...")));

    const [activeResult, historyResult] = await Promise.all([driverProvider.listAssignedOrders(), driverProvider.listOrderHistory()]);

    if (activeResult.ok && historyResult.ok) {
      setDriverOrders([...activeResult.data, ...historyResult.data]);
      setDriverDataMessage(backendStateMessage(mapBackendResultState({ ok: true, data: [...activeResult.data, ...historyResult.data] }, "No driver assignments are available yet.")));
    } else {
      setDriverDataMessage(backendStateMessage(!activeResult.ok ? mapBackendErrorState(activeResult.error) : historyResult.ok ? undefined : mapBackendErrorState(historyResult.error)));
    }

    setIsLoadingDriverOrders(false);
  }

  async function assignDriver(driverId: string) {
    if (!session || !selectedOrder) {
      return;
    }

    if (adminProvider) {
      if (isAssigningDriver) {
        return;
      }

      setIsAssigningDriver(true);
      setAdminDataMessage(undefined);

      const currentDriverId = selectedOrder.assignedDriverId;
      const reassignment = Boolean(currentDriverId && currentDriverId !== driverId);
      const result = await adminProvider.assignDriver({
        driverId,
        expectedVersion: selectedOrder.version ?? 1,
        orderId: selectedOrder.id,
        reason: reassignment ? "Admin reassignment from mobile app." : "Admin assignment from mobile app."
      });

      if (result.ok) {
        setAdminOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setAssignmentNotice({
          status: reassignment ? "reassigned" : "assigned",
          message: useBackendAdminFlow
            ? reassignment
              ? "Driver reassignment was saved to the backend."
              : "Driver assignment was saved to the backend."
            : reassignment
              ? "Driver reassignment was applied in local state."
              : "Driver assignment was applied in local state."
        });
      } else {
        setAssignmentNotice({
          status: result.error.code === "STALE_VERSION" ? "stale" : "unavailable",
          message: backendStateMessage(mapBackendErrorState(result.error)) ?? result.error.message
        });
      }

      setIsAssigningDriver(false);
      setCurrentScreen("adminOrderDetail");
      return;
    }
  }

  function requestDriverStatusUpdate(nextStatus: OrderStatus) {
    if (!selectedOrder) {
      return;
    }

    if (selectedOrder?.paymentStatus === "REJECTED") {
      return;
    }

    if (selectedOrder?.paymentStatus === "PENDING_REVIEW" && selectedOrder.paymentReview && nextStatus === "COMPLETED") {
      return;
    }

    const allowedTransitions = driverProvider ? driverProvider.getAllowedStatusTransitions(selectedOrder) : getAllowedDriverStatusTransitions(selectedOrder);

    if (!allowedTransitions.includes(nextStatus)) {
      setDriverDataMessage("That status transition is not available for this order.");
      return;
    }

    setPendingDriverStatus(nextStatus);
    setDriverDataMessage(undefined);
    setCurrentScreen("driverStatusConfirmation");
  }

  async function confirmDriverStatusUpdate() {
    if (!session || !selectedOrder || !pendingDriverStatus || isSubmittingDriverStatus) {
      return;
    }

    const nextStatus = pendingDriverStatus;

    if (driverProvider) {
      setIsSubmittingDriverStatus(true);
      setDriverDataMessage(undefined);

      const result = await driverProvider.updateStatus({
        expectedVersion: selectedOrder.version ?? 1,
        newStatus: nextStatus,
        note: "Driver confirmed status update from mobile app.",
        orderId: selectedOrder.id
      });

      if (result.ok) {
        setDriverOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setPendingDriverStatus(undefined);
        setCurrentScreen("driverAssignedOrderDetail");
      } else {
        setDriverDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
      }

      setIsSubmittingDriverStatus(false);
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
    setDriverDataMessage(undefined);
    setCurrentScreen("driverAssignedOrderDetail");
  }

  async function openPaymentReview() {
    if (!selectedOrder) {
      return;
    }

    setAdminDataMessage(undefined);
    setCurrentScreen("adminQrPaymentReview");

    if (!paymentReviewProvider) {
      return;
    }

    const result = await paymentReviewProvider.getReview(selectedOrder.id);

    if (result.ok) {
      setAdminOrders((currentOrders) => updateOrderPaymentReview(currentOrders, selectedOrder.id, result.data ?? undefined));
    } else {
      setAdminDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
    }
  }

  async function confirmPaymentReview() {
    await applyPaymentReviewDecision("CONFIRMED");
  }

  async function rejectPaymentReview(reason: string) {
    await applyPaymentReviewDecision("REJECTED", reason);
  }

  async function applyPaymentReviewDecision(status: "CONFIRMED" | "REJECTED", rejectionReason?: string) {
    if (!session || session.appUser.role !== "ADMIN" || !selectedOrder) {
      return;
    }

    if (paymentReviewProvider) {
      if (isReviewingPayment) {
        return;
      }

      setIsReviewingPayment(true);
      setAdminDataMessage(undefined);

      const input = {
        expectedVersion: selectedOrder.version ?? 1,
        orderId: selectedOrder.id,
        rejectionReason
      };
      const result = status === "CONFIRMED" ? await paymentReviewProvider.confirmPayment(input) : await paymentReviewProvider.rejectPayment(input);

      if (result.ok) {
        setAdminOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setOrders((currentOrders) => upsertOrder(currentOrders, result.data));
        setCurrentScreen("adminOrderDetail");
      } else {
        setAdminDataMessage(backendStateMessage(mapBackendErrorState(result.error)));
      }

      setIsReviewingPayment(false);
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
    setAdminOrders((currentOrders) =>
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

    setCurrentScreen(session ? roleHomeScreen[session.appUser.role] : "signIn");
  }

  function renderCurrentScreen() {
    if (isRestoringSession) {
      return <Notice title="Checking session" message="Restoring any active Supabase session." />;
    }

    if (!session || currentScreen === "signIn") {
      return (
        <SignInScreen
          errorMessage={authMessage}
          isSigningIn={isSigningIn}
          selectedDevRole={selectedDevRole}
          showDevFallback={showDevFallback}
          onSelectDevRole={selectDevRole}
          onSignIn={signIn}
        />
      );
    }

    if (currentScreen === "notifications") {
      return <NotificationsScreen session={session} />;
    }

    if (currentScreen === "profile") {
      return <ProfileScreen session={session} onSignOut={signOut} />;
    }

    if (session.appUser.role === "CUSTOMER") {
      if (currentScreen === "customerHome") {
        return (
          <CustomerHomeScreen
            dataMessage={customerDataMessage}
            isLoading={isLoadingCustomerOrders}
            session={session}
            orders={customerOrders}
            onCreateOrder={startCustomerOrder}
            onOpenHistory={() => setCurrentScreen("customerOrderHistory")}
            onOpenOrder={openCustomerOrder}
          />
        );
      }

      if (currentScreen === "customerCreateOrder" && customerDraft) {
        return <CreateOrderScreen form={customerDraft} onBack={() => setCurrentScreen("customerHome")} onChange={setCustomerDraft} onReview={() => setCurrentScreen("customerOrderReview")} />;
      }

      if (currentScreen === "customerOrderReview" && customerDraft) {
        return <OrderReviewScreen form={customerDraft} isSubmitting={isSubmittingCustomerOrder} submitErrorMessage={customerDataMessage} onBack={() => setCurrentScreen("customerCreateOrder")} onSubmit={submitCustomerOrder} />;
      }

      if (currentScreen === "customerOrderDetail" && selectedOrder) {
        return <CustomerOrderDetailScreen order={selectedOrder} onBackHome={() => setCurrentScreen("customerHome")} />;
      }

      if (currentScreen === "customerOrderHistory") {
        return <CustomerOrderHistoryScreen dataMessage={customerDataMessage} isLoading={isLoadingCustomerOrders} session={session} orders={customerOrders} onOpenOrder={openCustomerOrder} />;
      }
    }

    if (session.appUser.role === "ADMIN") {
      if (currentScreen === "adminDashboard") {
        return <AdminDashboardScreen dataMessage={adminDataMessage} isLoading={isLoadingAdminOrders} orders={adminOrders} onOpenOrders={() => setCurrentScreen("adminOrderList")} />;
      }

      if (currentScreen === "adminOrderList") {
        return <AdminOrderListScreen dataMessage={adminDataMessage} isLoading={isLoadingAdminOrders} orders={adminOrders} onOpenOrder={openAdminOrder} />;
      }

      if (currentScreen === "adminOrderDetail" && selectedOrder) {
        return (
          <AdminOrderDetailScreen
            assignmentNotice={assignmentNotice ? <AssignmentNotice state={assignmentNotice} /> : undefined}
            order={selectedOrder}
            onAssignDriver={() => setCurrentScreen("adminAssignDriver")}
            onReviewPayment={openPaymentReview}
          />
        );
      }

      if (currentScreen === "adminAssignDriver" && selectedOrder) {
        return (
          <AssignDriverScreen
            drivers={eligibleDrivers}
            isAssigning={isAssigningDriver}
            order={selectedOrder}
            onCancel={() => setCurrentScreen("adminOrderDetail")}
            onSelectDriver={assignDriver}
          />
        );
      }

      if (currentScreen === "adminQrPaymentReview" && selectedOrder) {
        return <QrPaymentReviewScreen errorMessage={adminDataMessage} isSubmitting={isReviewingPayment} order={selectedOrder} onBack={() => setCurrentScreen("adminOrderDetail")} onConfirm={confirmPaymentReview} onReject={rejectPaymentReview} />;
      }
    }

    if (session.appUser.role === "DRIVER") {
      if (currentScreen === "driverHome") {
        return (
          <DriverHomeScreen
            dataMessage={driverDataMessage}
            isLoading={isLoadingDriverOrders}
            session={session}
            orders={driverOrders}
            onOpenHistory={() => setCurrentScreen("driverOrderHistory")}
            onOpenOrder={openDriverOrder}
          />
        );
      }

      if (currentScreen === "driverAssignedOrderDetail" && selectedOrder) {
        return (
          <AssignedOrderDetailScreen
            allowedStatusTransitions={driverProvider ? driverProvider.getAllowedStatusTransitions(selectedOrder) : getAllowedDriverStatusTransitions(selectedOrder)}
            order={selectedOrder}
            onRequestStatusUpdate={requestDriverStatusUpdate}
          />
        );
      }

      if (currentScreen === "driverStatusConfirmation" && selectedOrder && pendingDriverStatus) {
        return (
          <StatusUpdateConfirmationScreen
            errorMessage={driverDataMessage}
            isSubmitting={isSubmittingDriverStatus}
            nextStatus={pendingDriverStatus}
            order={selectedOrder}
            onBack={() => setCurrentScreen("driverAssignedOrderDetail")}
            onConfirm={confirmDriverStatusUpdate}
          />
        );
      }

      if (currentScreen === "driverOrderHistory") {
        return (
          <DriverOrderHistoryScreen
            dataMessage={driverDataMessage}
            isLoading={isLoadingDriverOrders}
            session={session}
            orders={driverOrders}
            onOpenOrder={openDriverOrder}
          />
        );
      }
    }

    return <RoleHomeScreen session={session} onNavigate={setCurrentScreen} />;
  }

  const titleByScreen: Record<AppScreenId, string> = {
    signIn: "Sign in",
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
            role={session.appUser.role}
            title={titleByScreen[currentScreen]}
            canGoBack={currentScreen !== roleHomeScreen[session.appUser.role]}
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
    clientRequestId: `customer-order-${Date.now()}-${Math.random().toString(36).slice(2)}`,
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

function toCustomerOrderDraft(form: CustomerOrderFormState) {
  return {
    clientRequestId: form.clientRequestId,
    destinationAddress: form.destinationAddress,
    destinationContactName: form.contactName,
    destinationContactPhone: form.contactPhone,
    destinationInstructions: form.destinationInstructions,
    destinationLabel: form.destinationLabel,
    notes: form.notes,
    pickupAddress: form.pickupAddress,
    pickupContactName: form.contactName,
    pickupContactPhone: form.contactPhone,
    pickupInstructions: form.pickupInstructions,
    pickupLabel: form.pickupLabel,
    schedulePreference: form.schedulePreference,
    serviceType: form.serviceType
  };
}

function upsertOrder(orders: Order[], nextOrder: Order): Order[] {
  const existingIndex = orders.findIndex((order) => order.id === nextOrder.id);

  if (existingIndex === -1) {
    return [nextOrder, ...orders];
  }

  return orders.map((order) => (order.id === nextOrder.id ? nextOrder : order));
}

function updateOrderPaymentReview(orders: Order[], orderId: string, paymentReview: Order["paymentReview"]): Order[] {
  return orders.map((order) => (order.id === orderId ? { ...order, paymentReview, paymentStatus: paymentReview?.status ?? order.paymentStatus } : order));
}
