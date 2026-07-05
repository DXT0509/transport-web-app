# Tasks: Mobile MVP

**Input**: Design documents from `specs/001-mobile-mvp/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/ui-flow-contract.md](./contracts/ui-flow-contract.md), [quickstart.md](./quickstart.md)

**Tests**: Automated UI tests are deferred. This task list uses `npm run typecheck` and manual quickstart validation for the mock UI phase.

**Organization**: Tasks are grouped by user story so each role flow can be implemented and demoed independently after shared foundations are complete.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other marked tasks in the same phase because it touches different files and has no dependency on unfinished tasks.
- **[Story]**: Maps to user stories in `spec.md`.
- Every task includes a concrete output and file path.

## Phase 1: Setup (Mobile App Structure)

**Purpose**: Create the folder structure and app-level scaffolding for a single Expo React Native mobile app.

- [X] T001 Create mobile source directory structure from `plan.md` under `apps/mobile/src/` with `app`, `components`, `features`, `fixtures`, `theme`, and `types` folders; output is empty committed directories with `.gitkeep` placeholders where needed.
- [X] T002 Replace the temporary shell in `apps/mobile/App.tsx` so it delegates to `apps/mobile/src/app/AppShell.tsx`; output is a minimal app entry that keeps Expo boot working.
- [X] T003 [P] Create theme tokens in `apps/mobile/src/theme/colors.ts`, `apps/mobile/src/theme/spacing.ts`, and `apps/mobile/src/theme/typography.ts`; output is reusable constants for mock screens.
- [X] T004 [P] Create base layout components in `apps/mobile/src/components/layout/Screen.tsx` and `apps/mobile/src/components/layout/Section.tsx`; output is reusable wrappers for consistent spacing and safe areas.
- [X] T005 [P] Create base feedback components in `apps/mobile/src/components/feedback/EmptyState.tsx` and `apps/mobile/src/components/feedback/Notice.tsx`; output is reusable mock empty/error/info states.
- [X] T006 [P] Create status display components in `apps/mobile/src/components/status/StatusBadge.tsx` and `apps/mobile/src/components/status/PaymentBadge.tsx`; output is reusable role/order/payment badges.

**Checkpoint**: App has a clean source structure and reusable visual primitives, but no role flows yet.

---

## Phase 2: Foundational (Types, Fixtures, Mock Session)

**Purpose**: Define shared MVP data shapes and mock state required before any role screen is built.

**CRITICAL**: No role story work should begin until this phase is complete.

- [X] T007 Extend shared MVP domain types in `packages/shared/src/index.ts`; output includes `UserRole`, `ServiceType`, `OrderStatus`, and `PaymentStatus`.
- [X] T008 Create mobile view types in `apps/mobile/src/types/mobile.ts`; output includes UI-facing `User`, `DriverProfile`, `Order`, `LocationDetail`, `OrderStatusEvent`, `PaymentReview`, and `Notification` types.
- [X] T009 [P] Create mock users and drivers in `apps/mobile/src/fixtures/mockUsers.ts`; output includes one CUSTOMER, one DRIVER, one ADMIN, plus at least three driver profiles with availability states.
- [X] T010 [P] Create mock orders in `apps/mobile/src/fixtures/mockOrders.ts`; output includes at least one delivery order, one ride order, one unassigned submitted order, one assigned order, and one QR payment pending review order.
- [X] T011 [P] Create mock notifications in `apps/mobile/src/fixtures/mockNotifications.ts`; output includes assignment, status, payment, and cancellation examples for each role where relevant.
- [X] T012 Create mock session state in `apps/mobile/src/app/mockSession.ts`; output is a lightweight local role/user selector with no real authentication and no secrets.
- [X] T013 Create app navigation type definitions in `apps/mobile/src/app/navigationTypes.ts`; output is a typed list of mock screen IDs and role route targets.
- [X] T014 Create fixture helper selectors in `apps/mobile/src/fixtures/selectors.ts`; output includes read-only helper functions for filtering mock orders by role without backend logic.

**Checkpoint**: Mock data and type foundation supports all role screens without persistence or backend integration.

---

## Phase 3: Shared Navigation Shell

**Purpose**: Provide role selection, shared navigation, and common cross-role screens.

- [X] T015 Create `apps/mobile/src/app/AppShell.tsx`; output is a mock app shell that renders the selected role and current screen from local state.
- [X] T016 Create mock sign-in role selector in `apps/mobile/src/features/shared/screens/SignInScreen.tsx`; output allows choosing CUSTOMER, DRIVER, or ADMIN without credentials.
- [X] T017 Create shared role home router in `apps/mobile/src/features/shared/screens/RoleHomeScreen.tsx`; output routes selected roles to customer, driver, or admin home placeholders.
- [X] T018 [P] Create notifications screen in `apps/mobile/src/features/shared/screens/NotificationsScreen.tsx`; output lists fixture notifications scoped to selected mock user.
- [X] T019 [P] Create profile screen in `apps/mobile/src/features/shared/screens/ProfileScreen.tsx`; output displays mock user identity, role, and sign-out action.
- [X] T020 Create shared app header/navigation controls in `apps/mobile/src/features/shared/components/AppHeader.tsx`; output gives consistent role label, back action, notifications action, and profile action.

**Checkpoint**: User can switch roles and access shared mock screens without role-specific business flows.

---

## Phase 4: User Story 1 - Customer Creates An Order (Priority: P1)

**Goal**: Customer can view customer home, create delivery/ride orders through mock screens, review details, and see active/history lists.

**Independent Test**: Select CUSTOMER, create one delivery order and one ride order using mock UI, verify review and detail screens show complete values and submitted status.

### Implementation for User Story 1

- [X] T021 [P] [US1] Create customer home screen in `apps/mobile/src/features/customer/screens/CustomerHomeScreen.tsx`; output shows create-order entry points and active customer orders.
- [X] T022 [P] [US1] Create customer order card in `apps/mobile/src/features/customer/components/CustomerOrderCard.tsx`; output displays service type, route summary, status, payment state, and assigned driver placeholder.
- [X] T023 [US1] Create order form screen in `apps/mobile/src/features/customer/screens/CreateOrderScreen.tsx`; output captures delivery/ride type, pickup, destination, contact, schedule, and notes as local mock form state.
- [X] T024 [US1] Create order review screen in `apps/mobile/src/features/customer/screens/OrderReviewScreen.tsx`; output summarizes entered mock form values and exposes submit/back actions.
- [X] T025 [US1] Create customer order detail screen in `apps/mobile/src/features/customer/screens/CustomerOrderDetailScreen.tsx`; output shows status, payment state, route details, assignment placeholder, and audit preview.
- [X] T026 [P] [US1] Create customer history screen in `apps/mobile/src/features/customer/screens/CustomerOrderHistoryScreen.tsx`; output lists completed, cancelled, and rejected customer fixture orders.
- [X] T027 [US1] Wire CUSTOMER screen transitions in `apps/mobile/src/app/AppShell.tsx`; output enables Customer Home -> Create Order -> Review -> Detail -> History mock flow.
- [X] T028 [US1] Add customer validation messages in `apps/mobile/src/features/customer/components/OrderFormValidation.tsx`; output shows missing required pickup/destination/contact feedback without backend validation.

**Checkpoint**: Customer order creation mock flow is demoable independently.

---

## Phase 5: User Story 2 - Admin Assigns A Driver (Priority: P1)

**Goal**: Admin can view orders, filter assignment state, inspect an order, and assign/reassign an eligible mock driver.

**Independent Test**: Select ADMIN, open an unassigned submitted order, assign a mock driver, and verify the detail screen displays assigned driver and `ASSIGNED` state.

### Implementation for User Story 2

- [X] T029 [P] [US2] Create admin dashboard screen in `apps/mobile/src/features/admin/screens/AdminDashboardScreen.tsx`; output highlights unassigned, payment review, and active operation counts from fixtures.
- [X] T030 [P] [US2] Create admin order list screen in `apps/mobile/src/features/admin/screens/AdminOrderListScreen.tsx`; output lists all mock orders with filter controls for status, service type, assignment state, and payment state.
- [X] T031 [P] [US2] Create admin order card in `apps/mobile/src/features/admin/components/AdminOrderCard.tsx`; output summarizes order, customer, driver, status, assignment, and payment state.
- [X] T032 [US2] Create admin order detail screen in `apps/mobile/src/features/admin/screens/AdminOrderDetailScreen.tsx`; output shows full mock operational details, assignment state, payment state, and audit history.
- [X] T033 [US2] Create assign driver screen in `apps/mobile/src/features/admin/screens/AssignDriverScreen.tsx`; output lists eligible mock drivers and supports local assignment selection.
- [X] T034 [P] [US2] Create driver picker component in `apps/mobile/src/features/admin/components/DriverPicker.tsx`; output displays driver name, vehicle label, and availability.
- [X] T035 [US2] Wire ADMIN assignment transitions in `apps/mobile/src/app/AppShell.tsx`; output enables Admin Dashboard -> Order List -> Order Detail -> Assign Driver -> Order Detail mock flow.
- [X] T036 [US2] Add admin assignment result notice in `apps/mobile/src/features/admin/components/AssignmentNotice.tsx`; output shows assigned, unavailable, and reassignment mock states.

**Checkpoint**: Admin assignment mock flow is demoable independently.

---

## Phase 6: User Story 3 - Driver Updates Assigned Order Status (Priority: P1)

**Goal**: Driver can view assigned orders and step through mock status updates with confirmation screens.

**Independent Test**: Select DRIVER, open an assigned order, choose the next allowed status action, confirm, and verify order detail/status history display updates.

### Implementation for User Story 3

- [X] T037 [P] [US3] Create driver home screen in `apps/mobile/src/features/driver/screens/DriverHomeScreen.tsx`; output lists assigned mock orders and next action labels.
- [X] T038 [P] [US3] Create driver order card in `apps/mobile/src/features/driver/components/DriverOrderCard.tsx`; output shows pickup, destination, service type, status, and next action.
- [X] T039 [US3] Create assigned order detail screen in `apps/mobile/src/features/driver/screens/AssignedOrderDetailScreen.tsx`; output shows fulfillment details, contact-safe information, payment state, and allowed status action.
- [X] T040 [US3] Create status update confirmation screen in `apps/mobile/src/features/driver/screens/StatusUpdateConfirmationScreen.tsx`; output confirms important mock driver status transitions before applying local state.
- [X] T041 [P] [US3] Create driver history screen in `apps/mobile/src/features/driver/screens/DriverOrderHistoryScreen.tsx`; output lists completed/cancelled assigned fixture orders.
- [X] T042 [P] [US3] Create status action component in `apps/mobile/src/features/driver/components/StatusActionPanel.tsx`; output displays only the next happy-path action for the current mock status.
- [X] T043 [US3] Wire DRIVER screen transitions in `apps/mobile/src/app/AppShell.tsx`; output enables Driver Home -> Assigned Order Detail -> Status Confirmation -> Detail -> History mock flow.

**Checkpoint**: Driver status update mock flow is demoable independently.

---

## Phase 7: User Story 4 - Admin Confirms QR Payment (Priority: P2)

**Goal**: Admin can inspect mock QR payment evidence and confirm or reject payment state.

**Independent Test**: Select ADMIN, open payment review order, confirm one payment and reject another with a reason, then verify displayed payment state changes.

### Implementation for User Story 4

- [X] T044 [P] [US4] Create QR payment review screen in `apps/mobile/src/features/admin/screens/QrPaymentReviewScreen.tsx`; output shows evidence placeholder, order summary, confirm action, and reject action.
- [X] T045 [P] [US4] Create payment evidence component in `apps/mobile/src/features/admin/components/PaymentEvidencePanel.tsx`; output displays QR evidence placeholder and review metadata.
- [X] T046 [US4] Create payment rejection reason UI in `apps/mobile/src/features/admin/components/PaymentRejectionForm.tsx`; output captures a local rejection reason before mock rejection.
- [X] T047 [US4] Wire payment review transitions in `apps/mobile/src/app/AppShell.tsx`; output enables Admin Order Detail -> QR Payment Review -> Confirm/Reject -> Admin Order Detail mock flow.

**Checkpoint**: Admin QR payment review mock flow is demoable independently.

---

## Phase 8: User Story 5 - Users Track Order State By Role (Priority: P2)

**Goal**: Each role sees appropriate order details, status history, and action visibility for the same mock order.

**Independent Test**: Open the same order as CUSTOMER, DRIVER, and ADMIN and verify visible fields/actions match role expectations.

### Implementation for User Story 5

- [X] T048 [P] [US5] Create shared status timeline component in `apps/mobile/src/components/status/StatusTimeline.tsx`; output displays chronological mock order events.
- [X] T049 [P] [US5] Create shared route summary component in `apps/mobile/src/components/cards/RouteSummaryCard.tsx`; output displays pickup/destination details consistently across roles.
- [X] T050 [P] [US5] Create shared payment summary component in `apps/mobile/src/components/cards/PaymentSummaryCard.tsx`; output displays payment state while hiding admin-only controls outside admin screens.
- [X] T051 [US5] Add role visibility notes to order detail screens in `apps/mobile/src/features/customer/screens/CustomerOrderDetailScreen.tsx`, `apps/mobile/src/features/driver/screens/AssignedOrderDetailScreen.tsx`, and `apps/mobile/src/features/admin/screens/AdminOrderDetailScreen.tsx`; output makes role-specific visible fields and hidden actions explicit.
- [X] T052 [US5] Add cross-role demo fixture mapping in `apps/mobile/src/fixtures/demoScenario.ts`; output identifies one customer, one admin, one driver, one delivery order, and one ride order for quickstart validation.

**Checkpoint**: Cross-role order tracking is demoable using the quickstart scenario.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Improve consistency, documentation, accessibility, and validation after mock flows are in place.

- [X] T053 [P] Add accessibility labels to primary role, navigation, form, assignment, status, and payment controls across `apps/mobile/src/features/`.
- [X] T054 [P] Add mock empty states for no orders, no drivers, no notifications, and no payment evidence in `apps/mobile/src/components/feedback/`.
- [X] T055 Review all screen copy for consistent operational terms in `apps/mobile/src/features/`; output aligns labels with `specs/001-mobile-mvp/spec.md`.
- [X] T056 Update `README.md` with the mobile MVP mock UI run command and validation summary from `specs/001-mobile-mvp/quickstart.md`.
- [X] T057 Run `npm run typecheck`; output is a passing typecheck after mock UI tasks are complete.
- [X] T058 Execute quickstart validation in `specs/001-mobile-mvp/quickstart.md`; output is a note of any failed manual scenario before backend planning begins.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 Setup**: No dependencies.
- **Phase 2 Foundational**: Depends on Phase 1.
- **Phase 3 Shared Navigation Shell**: Depends on Phase 2.
- **User Stories (Phases 4-8)**: Depend on Phase 3.
- **Phase 9 Polish**: Depends on all desired user story phases.

### User Story Dependencies

- **US1 Customer Creates An Order (P1)**: Starts after Phase 3; can be built independently.
- **US2 Admin Assigns A Driver (P1)**: Starts after Phase 3; uses shared fixtures and can be built independently of US1 UI.
- **US3 Driver Updates Assigned Order Status (P1)**: Starts after Phase 3; uses shared fixtures and can be built independently of US1/US2 UI.
- **US4 Admin Confirms QR Payment (P2)**: Depends on admin order detail from US2.
- **US5 Users Track Order State By Role (P2)**: Depends on at least one role detail screen and is best done after US1-US3.

### MVP Demo Order

1. Complete Phase 1.
2. Complete Phase 2.
3. Complete Phase 3.
4. Complete Phase 4 (US1).
5. Complete Phase 5 (US2).
6. Complete Phase 6 (US3).
7. Stop and validate the core MVP demo before adding P2 flows.

---

## Parallel Opportunities

- T003-T006 can run in parallel after T001.
- T009-T011 can run in parallel after T007-T008 are defined.
- T018-T019 can run in parallel with T020 after T015-T017.
- US1 component tasks T021, T022, and T026 can run in parallel before wiring T027.
- US2 component/list tasks T029-T031 and T034 can run in parallel before wiring T035.
- US3 component/list tasks T037, T038, T041, and T042 can run in parallel before wiring T043.
- US4 component tasks T044-T046 can run in parallel before wiring T047.
- US5 shared component tasks T048-T050 can run in parallel before T051-T052.

## Parallel Example: CUSTOMER Flow

```text
Task: "Create customer home screen in apps/mobile/src/features/customer/screens/CustomerHomeScreen.tsx"
Task: "Create customer order card in apps/mobile/src/features/customer/components/CustomerOrderCard.tsx"
Task: "Create customer history screen in apps/mobile/src/features/customer/screens/CustomerOrderHistoryScreen.tsx"
```

## Parallel Example: ADMIN Flow

```text
Task: "Create admin dashboard screen in apps/mobile/src/features/admin/screens/AdminDashboardScreen.tsx"
Task: "Create admin order list screen in apps/mobile/src/features/admin/screens/AdminOrderListScreen.tsx"
Task: "Create driver picker component in apps/mobile/src/features/admin/components/DriverPicker.tsx"
```

## Parallel Example: DRIVER Flow

```text
Task: "Create driver home screen in apps/mobile/src/features/driver/screens/DriverHomeScreen.tsx"
Task: "Create driver order card in apps/mobile/src/features/driver/components/DriverOrderCard.tsx"
Task: "Create driver history screen in apps/mobile/src/features/driver/screens/DriverOrderHistoryScreen.tsx"
Task: "Create status action component in apps/mobile/src/features/driver/components/StatusActionPanel.tsx"
```

---

## Implementation Strategy

### Mock UI First

1. Build structure, theme, reusable components, fixtures, and mock session state.
2. Build shared shell and role switcher.
3. Build role flows as static/mock UI screens.
4. Validate quickstart flows manually.
5. Only after approval, plan backend contracts and business logic.

### Incremental Delivery

1. Shared shell demo: role switching works.
2. Customer demo: order creation mock flow works.
3. Admin demo: assignment mock flow works.
4. Driver demo: assigned order status mock flow works.
5. Payment demo: QR review mock flow works.
6. Cross-role demo: same order displays role-appropriate information.

### Explicit Non-Goals For This Task List

- No backend connection.
- No production authentication.
- No secrets or environment credentials.
- No payment provider integration.
- No database migration work.
- No route optimization or live tracking.
- No web admin app.
