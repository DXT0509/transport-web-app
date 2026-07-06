# Feature Specification: Backend Auth Integration

**Feature Branch**: `002-backend-auth-integration`

**Created**: 2026-07-05

**Status**: Draft

**Input**: User description: "Create a new Spec Kit feature for backend integration and real authentication. Scope: Supabase Auth; User roles: CUSTOMER, DRIVER, ADMIN; Database schema for users, drivers, orders, assignments, status history, payment review; Row Level Security rules; Replace mock data with backend data gradually; Keep existing mock UI structure; Do not implement payment gateway; QR payment remains admin-confirmed manually. Create spec.md, plan.md, data-model.md, contracts, and tasks.md first. Do not code yet."

## Scope

This feature replaces the current mock session and mock data sources with authenticated backend data in controlled increments while preserving the existing mobile UI structure from `specs/001-mobile-mvp`.

The backend integration includes real sign-in, trusted role resolution, database records for users, drivers, orders, assignments, status history, and payment review, plus row-level security policies that enforce role permissions at the data boundary.

This feature does not implement a payment gateway, automated bank reconciliation, public user self-registration, route optimization, live tracking, web admin screens, or a new UI redesign. QR payment remains a manual admin-confirmed workflow.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Authenticated Role Sessions (Priority: P1)

A registered user signs in with real credentials and is routed to the existing customer, driver, or admin experience based on their trusted backend role.

**Why this priority**: Every backend read and write depends on a reliable authenticated user and role boundary.

**Independent Test**: Can be tested with one seeded user for each role by signing in, verifying the role home route, signing out, and confirming unauthenticated users cannot see role data.

**Acceptance Scenarios**:

1. **Given** a registered customer has valid credentials, **When** they sign in, **Then** the app opens the existing customer home structure with that customer's backend identity.
2. **Given** a registered driver has valid credentials, **When** they sign in, **Then** the app opens the existing driver home structure with that driver's backend identity.
3. **Given** a registered admin has valid credentials, **When** they sign in, **Then** the app opens the existing admin dashboard structure with admin permissions.
4. **Given** a signed-out user opens the app, **When** they attempt to access role data, **Then** the system requires sign-in before returning protected data.
5. **Given** a user's local role state is changed or tampered with, **When** they request protected data, **Then** permissions are evaluated from trusted backend records.

---

### User Story 2 - Customer Orders Use Backend Data (Priority: P1)

A customer can create delivery or ride orders through the existing screens, and their order lists and details come from persisted backend records instead of fixtures.

**Why this priority**: Customer order creation is the core transaction that creates data for admin and driver workflows.

**Independent Test**: Can be tested by signing in as a customer, creating one delivery order and one ride order, refreshing the app, and verifying both orders remain visible only to that customer.

**Acceptance Scenarios**:

1. **Given** a signed-in customer is on the existing create order screen, **When** they submit a valid delivery order, **Then** the system stores a backend order with status `SUBMITTED` and service type `DELIVERY`.
2. **Given** a signed-in customer is on the existing create order screen, **When** they submit a valid ride order, **Then** the system stores a backend order with status `SUBMITTED` and service type `RIDE`.
3. **Given** a customer refreshes or restarts the app, **When** they open active orders or history, **Then** their persisted backend orders are shown.
4. **Given** customer A tries to read customer B's order, **When** the request reaches the backend, **Then** row-level security denies access.

---

### User Story 3 - Admin Manages Backend Orders And Assignments (Priority: P1)

An admin can view backend orders across customers, filter them using the existing admin screens, and assign or reassign eligible drivers while preserving assignment history.

**Why this priority**: Admin assignment connects submitted orders to driver execution and validates admin-only backend permissions.

**Independent Test**: Can be tested by signing in as admin, opening an unassigned submitted backend order, assigning a driver, and verifying the order status and assignment history persist after refresh.

**Acceptance Scenarios**:

1. **Given** submitted orders exist, **When** an admin opens the admin order list, **Then** all orders are visible with role-appropriate filters.
2. **Given** an unassigned submitted order exists, **When** an admin assigns an eligible driver, **Then** the system records an active assignment and changes the order status to `ASSIGNED`.
3. **Given** an order has an active assignment and is still reassignment-eligible, **When** an admin reassigns it, **Then** the previous assignment is marked inactive and a new active assignment is recorded.
4. **Given** a non-admin attempts assignment, **When** the request reaches the backend, **Then** row-level security and server-side validation deny the action.

---

### User Story 4 - Driver Uses Backend Assignments And Status Updates (Priority: P1)

A driver can see only backend orders actively assigned to them and update statuses through allowed transitions, with every change recorded in status history.

**Why this priority**: Driver execution is the operational flow that proves backend authorization and audit history work for non-admin updates.

**Independent Test**: Can be tested by assigning an order to a driver, signing in as that driver, progressing through the allowed status sequence, and verifying history records persist.

**Acceptance Scenarios**:

1. **Given** a driver has assigned backend orders, **When** they open driver home, **Then** only their active assignments are listed.
2. **Given** an assigned order is in `ASSIGNED`, **When** the assigned driver accepts it, **Then** the order status changes to `ACCEPTED` and a status history record is created.
3. **Given** a driver attempts an invalid status jump, **When** they submit the update, **Then** the backend rejects the change.
4. **Given** a driver tries to read or update an order assigned to another driver, **When** the request reaches the backend, **Then** row-level security denies access.

---

### User Story 5 - Admin Reviews QR Payments Manually (Priority: P2)

An admin can review QR payment evidence attached to an order and manually confirm or reject payment without any payment gateway integration.

**Why this priority**: Payment review is important for operations, but the core authenticated order and assignment workflow can be validated first.

**Independent Test**: Can be tested by creating or seeding an order with payment status `PENDING_REVIEW`, signing in as admin, confirming or rejecting the payment, and verifying reviewer, timestamp, and reason are recorded.

**Acceptance Scenarios**:

1. **Given** an order has payment status `PENDING_REVIEW`, **When** an admin confirms payment, **Then** payment status changes to `CONFIRMED` with reviewer and timestamp.
2. **Given** payment evidence is insufficient, **When** an admin rejects payment with a reason, **Then** payment status changes to `REJECTED` and the rejection reason is visible to the customer.
3. **Given** a customer or driver attempts payment review, **When** the request reaches the backend, **Then** access is denied.
4. **Given** payment gateway credentials are absent, **When** payment review is used, **Then** the manual QR review flow still works.

---

### User Story 6 - Gradual Mock Replacement (Priority: P2)

Developers can switch each role flow from fixture-backed data to backend-backed data without changing the existing screen layout or losing the mock demo path during migration.

**Why this priority**: The current mock UI is already useful for review; backend integration should reduce risk by replacing data sources incrementally.

**Independent Test**: Can be tested by enabling backend data for one role flow while keeping unfinished role flows on fixtures, then validating both paths still render in the existing UI.

**Acceptance Scenarios**:

1. **Given** customer backend integration is complete but admin and driver are not, **When** the app runs, **Then** customer screens use backend data while remaining role flows can still use fixtures.
2. **Given** a backend request fails during migration, **When** a screen cannot load backend data, **Then** the app shows a clear loading or error state in the existing UI structure.
3. **Given** a flow is switched to backend data, **When** developers inspect the screen structure, **Then** the visual layout and navigation contract from the mock UI remain recognizable.

### Edge Cases

- User exists in authentication but has no active app profile: sign-in succeeds but role access is blocked with an account setup message.
- User role is changed or deactivated while signed in: the next protected request uses the updated backend role and blocks disallowed access.
- Two admins assign different drivers to the same order at nearly the same time: only one active assignment remains and the later admin sees the current state.
- Driver submits a stale status update after an admin cancels or reassigns the order: the update is rejected and the driver sees the latest order state.
- Customer repeats order submission after a connectivity retry: the app avoids duplicate orders through a client request identifier or equivalent idempotency key.
- Payment evidence is missing, unreadable, or mismatched: admin can reject it with a reason; no automated payment provider is called.
- Backend is temporarily unavailable: authenticated screens show recoverable error states without exposing stale data as confirmed truth.
- A non-admin tries to read payment evidence or review metadata: protected fields are hidden or denied according to role.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST use real authentication for app access before protected role data is shown.
- **FR-002**: System MUST support exactly three application roles for this feature: `CUSTOMER`, `DRIVER`, and `ADMIN`.
- **FR-003**: System MUST resolve role and active account state from trusted backend records, not from client-provided role values.
- **FR-004**: System MUST keep the existing mock UI screen structure and navigation concepts while changing data sources incrementally.
- **FR-005**: System MUST provide backend records for users, customer profiles, driver profiles, orders, assignments, order status history, and payment reviews.
- **FR-006**: System MUST enforce row-level security for all role-sensitive tables.
- **FR-007**: Customers MUST be able to create backend delivery and ride orders using the existing create order flow.
- **FR-008**: Customers MUST be able to view only their own backend orders.
- **FR-009**: Admins MUST be able to view all backend orders and filter by service type, order status, assignment state, and payment state.
- **FR-010**: Admins MUST be able to assign and reassign eligible drivers to backend orders.
- **FR-011**: Drivers MUST be able to view only backend orders currently or historically assigned to them as appropriate for the screen.
- **FR-012**: Drivers MUST be able to update assigned order status using only allowed transitions.
- **FR-013**: System MUST write a chronological status history entry for every order status change.
- **FR-014**: System MUST preserve assignment history, including inactive previous assignments after reassignment.
- **FR-015**: System MUST support payment states `NOT_SUBMITTED`, `PENDING_REVIEW`, `CONFIRMED`, and `REJECTED`.
- **FR-016**: Admins MUST be able to manually confirm or reject QR payment evidence.
- **FR-017**: System MUST record payment reviewer, review decision, review timestamp, and rejection reason when applicable.
- **FR-018**: System MUST NOT integrate a payment gateway or automated bank confirmation in this feature.
- **FR-019**: System MUST provide a migration path where unfinished role flows can remain fixture-backed until their backend tasks are complete.
- **FR-020**: System MUST show clear user-facing loading, empty, denied, and backend error states using the existing UI patterns.
- **FR-021**: System MUST protect personally identifiable information and payment evidence from roles that do not need it.
- **FR-022**: System MUST reject stale assignment, payment review, and status update operations when the order changed after the user loaded it.
- **FR-023**: System MUST provide seed or setup guidance for one customer, one driver, and one admin test account.
- **FR-024**: System MUST document backend contracts and validation flows before implementation begins.

### Security Requirements

- **SR-001**: Authentication session tokens MUST be required for all protected backend reads and writes.
- **SR-002**: Row-level security MUST be enabled on role-sensitive application tables before production-like use.
- **SR-003**: Customers MUST be restricted to their own profile, orders, allowed order history, and customer-visible payment status.
- **SR-004**: Drivers MUST be restricted to their own driver profile and assigned order data needed for fulfillment.
- **SR-005**: Admins MUST be restricted to active admin users and may manage orders, assignments, drivers, and payment reviews.
- **SR-006**: Client applications MUST NOT be trusted to set actor role, reviewed-by user, assigned-by admin, or customer ownership fields.
- **SR-007**: Denied role-sensitive actions SHOULD be auditable through backend logs or explicit audit events where practical.

### Key Entities *(include if feature involves data)*

- **AuthIdentity**: The authenticated account identity used for sign-in and session validation.
- **AppUser**: The trusted application user profile linked to an auth identity. Key attributes: user ID, auth identity ID, display name, phone, role, active state.
- **CustomerProfile**: Customer-specific profile linked to an app user.
- **DriverProfile**: Driver-specific profile linked to an app user. Key attributes: availability, active state, vehicle label.
- **Order**: A persisted delivery or ride request owned by a customer.
- **Assignment**: A persisted driver assignment record for an order, including active/inactive state.
- **OrderStatusEvent**: An immutable status audit event for an order.
- **PaymentReview**: A manual QR payment review record and current review decision.
- **PaymentEvidence**: A reference to customer-submitted QR payment proof, stored or linked separately from review decision details.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of protected acceptance-test requests without a valid session are denied.
- **SC-002**: 100% of tested customer cross-account order reads are denied.
- **SC-003**: 100% of tested driver reads or writes for unassigned orders are denied.
- **SC-004**: 100% of tested non-admin assignment and payment review attempts are denied.
- **SC-005**: A customer can create and reload a persisted delivery or ride order in under 2 minutes during validation.
- **SC-006**: An admin can assign a backend driver to a submitted backend order in under 1 minute after opening order detail.
- **SC-007**: A driver can update an assigned backend order status and see the persisted history after app refresh.
- **SC-008**: 100% of status updates, assignment changes, and payment review decisions in acceptance testing create auditable history records.
- **SC-009**: At least one role flow can run on backend data while at least one unfinished role flow still runs on mock fixtures during migration.
- **SC-010**: QR payment confirmation and rejection can be completed without payment gateway credentials.

## Assumptions

- Test users are provisioned by developers or admins; public self-registration is outside this feature.
- A user has one active role at a time for this MVP backend integration.
- Supabase Auth is the authentication provider and Supabase Postgres with RLS is the authorization boundary.
- Existing mobile screens remain the main user experience; this feature changes data/session sources before redesigning screens.
- Payment evidence may be represented by storage path, external URL, or metadata reference; this feature plans the review model but does not build payment processing.
- Notifications can remain mock or deferred unless needed to validate backend status changes.
- Existing Prisma files may be replaced, complemented, or bypassed for Supabase schema management during implementation planning, but this feature does not code that decision yet.
