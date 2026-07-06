# Tasks: Backend Auth Integration

**Input**: Design documents from `specs/002-backend-auth-integration/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/backend-contract.md](./contracts/backend-contract.md), [contracts/rls-policy-contract.md](./contracts/rls-policy-contract.md), [contracts/migration-contract.md](./contracts/migration-contract.md), [quickstart.md](./quickstart.md)

**Tests**: Include typecheck, RLS/policy validation, and manual quickstart validation. Add automated tests where the implementation stack supports policy or service tests without requiring production credentials.

**Organization**: Tasks are grouped by user story so each backend migration slice can be implemented and validated independently after the shared backend foundation is complete.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other marked tasks in the same phase because it touches different files and has no dependency on unfinished tasks.
- **[Story]**: Maps to user stories in `spec.md`.
- Every task includes a concrete output and file path.

## Phase 1: Setup (Backend Integration Planning And Config)

**Purpose**: Prepare project structure and configuration surfaces for Supabase integration without changing role screens yet.

- [X] T001 Create Supabase project folders `supabase/migrations/`, `supabase/tests/`, and `supabase/seed.sql` with placeholder files.
- [X] T002 Document required local environment variables in `.env.example` for mobile Supabase URL and anon key without committing secrets.
- [X] T003 [P] Add backend integration notes to `README.md` referencing `specs/002-backend-auth-integration/quickstart.md`.
- [X] T004 [P] Review package dependency plan in `apps/mobile/package.json` for Supabase mobile client requirements before installing dependencies.
- [X] T005 Define seed account matrix in `supabase/seed.sql` comments or seed scaffolding for one `CUSTOMER`, one `DRIVER`, and one `ADMIN`.

**Checkpoint**: Project has a documented, secret-safe place for Supabase configuration and seed planning.

---

## Phase 2: Foundational (Schema, RLS, Shared Types, Data Boundaries)

**Purpose**: Create the secure backend foundation that blocks all role stories.

**CRITICAL**: No user story work should begin until this phase is complete.

- [X] T006 Create initial Supabase migration for enums and base tables in `supabase/migrations/001_backend_auth_schema.sql`.
- [X] T007 Create app users, customer profiles, and driver profiles schema in `supabase/migrations/001_backend_auth_schema.sql`.
- [X] T008 Create orders, assignments, order status events, and payment reviews schema in `supabase/migrations/001_backend_auth_schema.sql`.
- [X] T009 Add constraints and indexes for ownership, active assignments, idempotent customer order submission, and order filtering in `supabase/migrations/001_backend_auth_schema.sql`.
- [X] T010 Create RLS helper functions or equivalent role lookup support in `supabase/migrations/002_rls_policies.sql`.
- [X] T011 Enable RLS and define policies for `app_users`, `customer_profiles`, and `driver_profiles` in `supabase/migrations/002_rls_policies.sql`.
- [X] T012 Enable RLS and define policies for `orders`, `assignments`, `order_status_events`, and `payment_reviews` in `supabase/migrations/002_rls_policies.sql`.
- [X] T013 Create controlled backend operations for assignment, status updates, and payment review in `supabase/migrations/003_backend_operations.sql`.
- [X] T014 [P] Extend shared backend-facing types in `packages/shared/src/index.ts` to match `data-model.md`.
- [X] T015 Create mobile backend service boundaries under `apps/mobile/src/services/backend/` for auth, customer orders, admin orders, driver orders, and payment review.
- [X] T016 Create migration-safe data provider interfaces under `apps/mobile/src/services/data/` matching `contracts/migration-contract.md`.
- [X] T017 Add RLS validation cases in `supabase/tests/rls_policy_cases.md` covering every denial listed in `contracts/rls-policy-contract.md`.
- [X] T018 Seed demo profiles, drivers, orders, assignments, status events, and payment review records in `supabase/seed.sql`.

**Checkpoint**: Backend schema, policy plan, seed data, and app data boundaries are ready for authenticated role stories.

---

## Phase 3: User Story 1 - Authenticated Role Sessions (Priority: P1) MVP

**Goal**: Users sign in with real credentials and route to the existing role homes using trusted backend roles.

**Independent Test**: Sign in as seeded customer, driver, and admin; verify each reaches the correct existing role home and signed-out access is denied.

### Tests for User Story 1

- [X] T019 [P] [US1] Add auth/session validation checklist in `supabase/tests/auth_session_cases.md`.
- [X] T020 [P] [US1] Add mobile session typecheck coverage or compile-time fixtures in `apps/mobile/src/services/auth/`.

### Implementation for User Story 1

- [X] T021 [US1] Add Supabase client configuration in `apps/mobile/src/services/backend/supabaseClient.ts`.
- [X] T022 [US1] Implement authenticated session service in `apps/mobile/src/services/auth/sessionService.ts`.
- [X] T023 [US1] Replace normal mock role selection path in `apps/mobile/src/features/shared/screens/SignInScreen.tsx` with real sign-in while preserving screen structure.
- [X] T024 [US1] Update role routing in `apps/mobile/src/app/AppShell.tsx` to use trusted backend `AppUser.role`.
- [X] T025 [US1] Add sign-out and expired-session handling in `apps/mobile/src/features/shared/screens/ProfileScreen.tsx` and `apps/mobile/src/app/AppShell.tsx`.
- [X] T026 [US1] Validate unauthenticated and inactive-profile states against `specs/002-backend-auth-integration/quickstart.md`.

**Checkpoint**: Real auth controls app entry and role routing.

---

## Phase 4: User Story 2 - Customer Orders Use Backend Data (Priority: P1)

**Goal**: Customer order creation, lists, detail, and history persist through backend data.

**Independent Test**: Customer creates delivery and ride orders, refreshes the app, and sees only their own persisted orders.

### Tests for User Story 2

- [X] T027 [P] [US2] Add customer RLS cases for own-order access and cross-customer denial in `supabase/tests/rls_policy_cases.md`.
- [X] T028 [P] [US2] Add customer order validation cases in `supabase/tests/customer_order_cases.md`.

### Implementation for User Story 2

- [X] T029 [US2] Implement customer order backend service in `apps/mobile/src/services/backend/customerOrdersService.ts`.
- [X] T030 [US2] Implement customer data provider adapter in `apps/mobile/src/services/data/customerOrdersProvider.ts`.
- [X] T031 [US2] Switch `apps/mobile/src/features/customer/screens/CustomerHomeScreen.tsx` to customer data provider while preserving layout.
- [X] T032 [US2] Switch `apps/mobile/src/features/customer/screens/CreateOrderScreen.tsx` and `apps/mobile/src/features/customer/screens/OrderReviewScreen.tsx` to backend order creation.
- [X] T033 [US2] Switch `apps/mobile/src/features/customer/screens/CustomerOrderDetailScreen.tsx` and `apps/mobile/src/features/customer/screens/CustomerOrderHistoryScreen.tsx` to backend data.
- [X] T034 [US2] Add duplicate submission protection using `clientRequestId` in customer order submission flow.
- [X] T035 [US2] Validate customer backend flow against Validation Flow 2 in `specs/002-backend-auth-integration/quickstart.md`.

**Checkpoint**: Customer flow is backend-backed and independently demoable.

---

## Phase 5: User Story 3 - Admin Manages Backend Orders And Assignments (Priority: P1)

**Goal**: Admin can view backend orders, filter them, assign/reassign drivers, and persist assignment history.

**Independent Test**: Admin assigns a seeded driver to a submitted order, refreshes, and sees persistent status and assignment history.

### Tests for User Story 3

- [X] T036 [P] [US3] Add admin RLS cases for all-order read, assignment allowed, and non-admin assignment denial in `supabase/tests/rls_policy_cases.md`.
- [X] T037 [P] [US3] Add assignment race/stale-version cases in `supabase/tests/admin_assignment_cases.md`.

### Implementation for User Story 3

- [X] T038 [US3] Implement admin orders backend service in `apps/mobile/src/services/backend/adminOrdersService.ts`.
- [X] T039 [US3] Implement assignment backend operation client in `apps/mobile/src/services/backend/assignmentService.ts`.
- [X] T040 [US3] Implement admin data provider adapter in `apps/mobile/src/services/data/adminOrdersProvider.ts`.
- [X] T041 [US3] Switch `apps/mobile/src/features/admin/screens/AdminDashboardScreen.tsx` and `apps/mobile/src/features/admin/screens/AdminOrderListScreen.tsx` to backend data.
- [X] T042 [US3] Switch `apps/mobile/src/features/admin/screens/AdminOrderDetailScreen.tsx` to backend order, assignment, and history data.
- [X] T043 [US3] Switch `apps/mobile/src/features/admin/screens/AssignDriverScreen.tsx` and `apps/mobile/src/features/admin/components/DriverPicker.tsx` to backend eligible drivers.
- [X] T044 [US3] Add stale assignment error handling in `apps/mobile/src/features/admin/components/AssignmentNotice.tsx`.
- [X] T045 [US3] Validate admin assignment flow against Validation Flow 3 in `specs/002-backend-auth-integration/quickstart.md`.

**Checkpoint**: Admin assignment flow is backend-backed and independently demoable.

---

## Phase 6: User Story 4 - Driver Uses Backend Assignments And Status Updates (Priority: P1)

**Goal**: Driver sees only assigned backend orders and updates status through allowed backend transitions.

**Independent Test**: Driver progresses an assigned order status, refreshes, and sees persistent status history.

### Tests for User Story 4

- [X] T046 [P] [US4] Add driver RLS cases for assigned-order access and unassigned-order denial in `supabase/tests/rls_policy_cases.md`.
- [X] T047 [P] [US4] Add driver status transition cases in `supabase/tests/driver_status_cases.md`.

### Implementation for User Story 4

- [X] T048 [US4] Implement driver orders backend service in `apps/mobile/src/services/backend/driverOrdersService.ts`.
- [X] T049 [US4] Implement driver data provider adapter in `apps/mobile/src/services/data/driverOrdersProvider.ts`.
- [X] T050 [US4] Switch `apps/mobile/src/features/driver/screens/DriverHomeScreen.tsx` to backend assigned orders.
- [X] T051 [US4] Switch `apps/mobile/src/features/driver/screens/AssignedOrderDetailScreen.tsx` to backend order detail and status history.
- [X] T052 [US4] Switch `apps/mobile/src/features/driver/screens/StatusUpdateConfirmationScreen.tsx` and `apps/mobile/src/features/driver/components/StatusActionPanel.tsx` to backend allowed transitions.
- [X] T053 [US4] Switch `apps/mobile/src/features/driver/screens/DriverOrderHistoryScreen.tsx` to backend assignment history.
- [X] T054 [US4] Validate driver status flow against Validation Flow 4 in `specs/002-backend-auth-integration/quickstart.md`.

**Checkpoint**: Driver assignment and status flow is backend-backed and independently demoable.

---

## Phase 7: User Story 5 - Admin Reviews QR Payments Manually (Priority: P2)

**Goal**: Admin confirms or rejects QR payment evidence manually with persisted review metadata and no payment gateway.

**Independent Test**: Admin confirms one pending payment and rejects another with a reason; both persist after refresh.

### Tests for User Story 5

- [X] T055 [P] [US5] Add payment review RLS cases for admin allow and non-admin denial in `supabase/tests/rls_policy_cases.md`.
- [X] T056 [P] [US5] Add payment review decision cases in `supabase/tests/payment_review_cases.md`.

### Implementation for User Story 5

- [X] T057 [US5] Implement payment review backend service in `apps/mobile/src/services/backend/paymentReviewService.ts`.
- [X] T058 [US5] Implement payment review data provider adapter in `apps/mobile/src/services/data/paymentReviewProvider.ts`.
- [X] T059 [US5] Switch `apps/mobile/src/features/admin/screens/QrPaymentReviewScreen.tsx` to backend payment review data.
- [X] T060 [US5] Switch `apps/mobile/src/features/admin/components/PaymentEvidencePanel.tsx` and `apps/mobile/src/features/admin/components/PaymentRejectionForm.tsx` to backend review state.
- [X] T061 [US5] Ensure payment review service does not call or require payment gateway credentials in `apps/mobile/src/services/backend/paymentReviewService.ts`.
- [X] T062 [US5] Validate manual QR review against Validation Flow 5 in `specs/002-backend-auth-integration/quickstart.md`.

**Checkpoint**: Manual QR payment review is backend-backed and independently demoable.

---

## Phase 8: User Story 6 - Gradual Mock Replacement (Priority: P2)

**Goal**: Backend-backed and fixture-backed flows can coexist during migration without changing existing screen layout.

**Independent Test**: Run one backend-backed role flow and one fixture-backed unfinished flow in the same app build.

### Implementation for User Story 6

- [X] T063 [US6] Add explicit data source selection or migration flags in `apps/mobile/src/services/data/dataSourceConfig.ts`.
- [X] T064 [US6] Move remaining fixture imports out of role screens into provider adapters under `apps/mobile/src/services/data/`.
- [X] T065 [US6] Add backend loading, empty, denied, and error state mapping in `apps/mobile/src/services/data/backendState.ts`.
- [X] T066 [US6] Review customer, admin, and driver screens under `apps/mobile/src/features/` for direct fixture imports and remove them from migrated flows.
- [X] T067 [US6] Validate hybrid migration behavior against Validation Flow 7 in `specs/002-backend-auth-integration/quickstart.md`.

**Checkpoint**: The migration architecture supports mixed fixture/backend operation while preserving UI structure.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Validate security, documentation, and user-facing behavior after backend slices are complete.

- [X] T068 [P] Run all RLS denial cases in `supabase/tests/rls_policy_cases.md` and record results.
- [X] T069 [P] Run `npm run typecheck` from the repository root.
- [X] T070 Validate all quickstart flows in `specs/002-backend-auth-integration/quickstart.md` and note any failures.
- [X] T071 Update `README.md` with final backend setup and validation notes.
- [X] T072 Review `specs/002-backend-auth-integration/contracts/` against implemented behavior and update only if approved scope changed.
- [X] T073 Remove or clearly mark obsolete mock-only code paths after all role flows are backend-backed.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 Setup**: No dependencies.
- **Phase 2 Foundational**: Depends on Phase 1 and blocks all user stories.
- **Phase 3 US1 Auth**: Depends on Phase 2.
- **Phase 4 US2 Customer**: Depends on Phase 3.
- **Phase 5 US3 Admin**: Depends on Phase 3 and benefits from US2 seeded/customer-created orders.
- **Phase 6 US4 Driver**: Depends on Phase 3 and an assigned backend order from US3 or seed data.
- **Phase 7 US5 Payment Review**: Depends on Phase 3 and payment review seed/order data.
- **Phase 8 US6 Migration**: Can begin after Phase 3 but should finish after desired backend-backed flows exist.
- **Phase 9 Polish**: Depends on all desired user stories.

### User Story Dependencies

- **US1 Authenticated Role Sessions (P1)**: Required before any backend role data can be trusted.
- **US2 Customer Orders Use Backend Data (P1)**: Requires authenticated customer and backend schema.
- **US3 Admin Manages Backend Orders And Assignments (P1)**: Requires authenticated admin and backend schema.
- **US4 Driver Uses Backend Assignments And Status Updates (P1)**: Requires authenticated driver and at least one active assignment.
- **US5 Admin Reviews QR Payments Manually (P2)**: Requires authenticated admin and payment review data.
- **US6 Gradual Mock Replacement (P2)**: Supports all stories and should be applied throughout migration.

### MVP Backend Order

1. Complete Phase 1.
2. Complete Phase 2.
3. Complete Phase 3 (US1).
4. Complete Phase 4 (US2).
5. Complete Phase 5 (US3).
6. Complete Phase 6 (US4).
7. Stop and validate the authenticated order-to-assignment-to-status path before P2 payment and cleanup work.

---

## Parallel Opportunities

- T003-T004 can run in parallel after T001-T002.
- T014, T017, and T018 can run in parallel with schema/RLS drafting once table names stabilize.
- US1 test tasks T019-T020 can run in parallel.
- US2 test tasks T027-T028 can run in parallel with customer service work after RLS foundation.
- US3 test tasks T036-T037 can run in parallel with admin service work after RLS foundation.
- US4 test tasks T046-T047 can run in parallel with driver service work after RLS foundation.
- US5 test tasks T055-T056 can run in parallel with payment service work after RLS foundation.
- T068-T069 can run in parallel during final validation.

## Parallel Example: RLS And Seed Foundation

```text
Task: "Extend shared backend-facing types in packages/shared/src/index.ts"
Task: "Add RLS validation cases in supabase/tests/rls_policy_cases.md"
Task: "Seed demo profiles, drivers, orders, assignments, status events, and payment review records in supabase/seed.sql"
```

## Parallel Example: Customer Backend Flow

```text
Task: "Add customer RLS cases for own-order access and cross-customer denial in supabase/tests/rls_policy_cases.md"
Task: "Add customer order validation cases in supabase/tests/customer_order_cases.md"
Task: "Implement customer order backend service in apps/mobile/src/services/backend/customerOrdersService.ts"
```

## Parallel Example: Admin Backend Flow

```text
Task: "Add admin RLS cases for all-order read, assignment allowed, and non-admin assignment denial in supabase/tests/rls_policy_cases.md"
Task: "Add assignment race/stale-version cases in supabase/tests/admin_assignment_cases.md"
Task: "Implement admin orders backend service in apps/mobile/src/services/backend/adminOrdersService.ts"
```

---

## Implementation Strategy

### MVP First

1. Build secure Supabase schema and RLS foundation.
2. Replace mock role selection with real authenticated role routing.
3. Move customer order creation/list/detail to backend.
4. Move admin assignment to backend.
5. Move driver assigned order/status updates to backend.
6. Validate the full operational path before payment review work.

### Incremental Delivery

1. Auth demo: real sign-in routes by role.
2. Customer demo: persisted order creation works.
3. Admin demo: assignment persists and is protected.
4. Driver demo: assigned order status updates persist.
5. Payment demo: manual QR confirmation/rejection persists.
6. Migration cleanup: fixture imports are isolated or removed from completed flows.

### Explicit Non-Goals For This Task List

- No payment gateway integration.
- No automated QR payment reconciliation.
- No web admin app.
- No route optimization or live tracking.
- No public self-registration.
- No UI redesign.
- No implementation before the planning artifacts are reviewed.
