# Feature Specification: Mobile MVP

**Feature Branch**: `001-mobile-mvp`

**Created**: 2026-07-05

**Status**: Draft

**Input**: User description: "Tạo spec MVP cho app mobile. App có 3 role: CUSTOMER đặt đơn giao hàng/di chuyển; DRIVER xem đơn được gán và cập nhật trạng thái; ADMIN xem đơn, gán tài xế, xác nhận thanh toán QR. Chưa code UI."

## Scope

Mobile MVP is a single operational app for three roles: `CUSTOMER`, `DRIVER`, and `ADMIN`. The MVP supports order creation, driver assignment, driver status updates, admin order oversight, and QR payment confirmation.

The MVP does not include web admin, automated dispatch optimization, real-time route tracking, in-app chat, driver payout management, promotion management, ratings, or advanced reporting.

## Screens

### Shared Screens

- **Launch / Session Check**: Determines whether the user is signed in and routes them to the correct role experience.
- **Sign In**: Allows an existing user to access the app with a known role.
- **Role Home**: Shows the first actionable screen for the signed-in user's role.
- **Notifications / Alerts**: Shows important order assignment, status, and payment updates.
- **Account / Profile**: Shows basic account identity, role, and sign-out action.

### CUSTOMER Screens

- **Customer Home**: Entry point for creating an order and viewing active orders.
- **Create Order**: Captures whether the order is for delivery or passenger movement, pickup details, destination details, recipient or passenger notes, schedule preference, and contact information.
- **Order Review**: Shows entered order details, estimated summary, and submission confirmation.
- **Order Detail**: Shows current order status, assigned driver when available, payment status, and cancellation availability.
- **Order History**: Lists completed, cancelled, and rejected orders.

### DRIVER Screens

- **Driver Home**: Shows orders assigned to the driver and the next required action.
- **Assigned Order Detail**: Shows pickup, destination, customer notes, contact-safe details, payment status, and status update actions.
- **Status Update Confirmation**: Confirms important driver status changes before they are submitted.
- **Driver Order History**: Lists the driver's completed and cancelled assigned orders.

### ADMIN Screens

- **Admin Dashboard**: Shows orders needing assignment, payment confirmation, or operational review.
- **Order Management List**: Allows admins to filter orders by status, service type, payment state, and assignment state.
- **Admin Order Detail**: Shows full operational order details, assignment information, status history, and payment evidence.
- **Assign Driver**: Lets admins select an eligible driver for an unassigned or reassignment-eligible order.
- **QR Payment Review**: Lets admins inspect submitted payment evidence and confirm or reject payment.
- **Driver List**: Shows available drivers and basic assignment readiness.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Customer creates an order (Priority: P1)

A customer can create a delivery or passenger movement order by entering pickup, destination, required contact, schedule, and notes, then submit it for admin review and driver assignment.

**Why this priority**: Without order creation, the app has no core transaction for drivers or admins to manage.

**Independent Test**: Can be tested by signing in as a customer, creating one delivery order and one passenger movement order, then verifying both appear as submitted orders with complete details.

**Acceptance Scenarios**:

1. **Given** a signed-in customer is on Customer Home, **When** they create a delivery order with required pickup and destination details, **Then** the system creates an order with status `SUBMITTED` and service type `DELIVERY`.
2. **Given** a signed-in customer is on Customer Home, **When** they create a passenger movement order with required pickup and destination details, **Then** the system creates an order with status `SUBMITTED` and service type `RIDE`.
3. **Given** a customer leaves a required field empty, **When** they try to submit the order, **Then** the system blocks submission and explains which information is missing.
4. **Given** a customer has an active order, **When** they open Order Detail, **Then** they can see status, payment state, and assigned driver information if assigned.

---

### User Story 2 - Admin assigns a driver (Priority: P1)

An admin can view submitted orders, inspect order details, and assign an eligible driver so the order can move into fulfillment.

**Why this priority**: Assignment connects customer demand to driver execution and is required before drivers can act.

**Independent Test**: Can be tested by signing in as an admin, opening an unassigned submitted order, assigning a driver, and verifying the order becomes assigned to that driver.

**Acceptance Scenarios**:

1. **Given** an unassigned submitted order exists, **When** an admin assigns an eligible driver, **Then** the order records the assigned driver and changes to `ASSIGNED`.
2. **Given** an order is already assigned, **When** an admin opens the order, **Then** the current driver is visible and reassignment is only available while the order has not reached an in-progress terminal restriction.
3. **Given** no eligible drivers are available, **When** an admin attempts assignment, **Then** the system prevents assignment and clearly shows that no eligible driver can be selected.

---

### User Story 3 - Driver updates assigned order status (Priority: P1)

A driver can view only orders assigned to them and update the order through the allowed operational statuses until completion or cancellation.

**Why this priority**: Drivers need a focused workflow to execute the order and keep customers/admins informed.

**Independent Test**: Can be tested by assigning an order to a driver, signing in as that driver, updating statuses in sequence, and verifying the order history records each update.

**Acceptance Scenarios**:

1. **Given** a driver has an assigned order, **When** they open Driver Home, **Then** the assigned order appears with its next allowed action.
2. **Given** an assigned order is in `ASSIGNED`, **When** the driver marks it as accepted or en route to pickup, **Then** the order status updates and the update is visible to customer and admin views.
3. **Given** an order is in progress, **When** the driver marks it completed, **Then** the order status becomes `COMPLETED` and no further driver status changes are allowed except admin correction.
4. **Given** a driver opens an order assigned to another driver, **When** they attempt to view or update it, **Then** access is denied.

---

### User Story 4 - Admin confirms QR payment (Priority: P2)

An admin can review QR payment evidence for an order and confirm or reject the payment state.

**Why this priority**: Payment confirmation is needed for operational trust, but order capture and assignment can be validated first.

**Independent Test**: Can be tested by creating an order with pending QR payment evidence, signing in as admin, confirming or rejecting the payment, and verifying the payment state changes.

**Acceptance Scenarios**:

1. **Given** an order has QR payment evidence and payment status `PENDING_REVIEW`, **When** an admin confirms payment, **Then** payment status changes to `CONFIRMED` with reviewer and confirmation time recorded.
2. **Given** an order has invalid or insufficient QR payment evidence, **When** an admin rejects payment, **Then** payment status changes to `REJECTED` and the customer can see that payment requires correction.
3. **Given** a non-admin user attempts payment confirmation, **When** they submit the action, **Then** the system denies the action.

---

### User Story 5 - Users track order state by role (Priority: P2)

Each role can view order information appropriate to their permissions and operational needs.

**Why this priority**: Visibility reduces support burden and keeps the operation coordinated.

**Independent Test**: Can be tested by opening the same order as customer, assigned driver, unassigned driver, and admin, then comparing visible fields and actions.

**Acceptance Scenarios**:

1. **Given** a customer views their order, **When** the order has status changes, **Then** the customer sees the current status and role-appropriate details.
2. **Given** an assigned driver views an order, **When** they open the detail screen, **Then** they see operational pickup and destination information plus allowed status actions.
3. **Given** an admin views an order, **When** they open the detail screen, **Then** they see full operational details, assignment state, payment state, and audit history.

### Edge Cases

- Customer loses connection during order submission: the app must avoid duplicate orders and clearly show whether submission succeeded.
- Customer submits incomplete pickup or destination information: the app must block submission and request correction.
- Admin assigns a driver at the same time another admin assigns a different driver: only one assignment may succeed and the later admin must see the current assignment.
- Driver attempts an invalid status jump, such as `ASSIGNED` directly to `COMPLETED`: the app must reject the update and show the next allowed actions.
- Driver is removed or unavailable after assignment: admin must be able to reassign while preserving assignment history.
- QR payment evidence is unreadable, duplicated, or mismatched to an order: admin must be able to reject it with a reason.
- Non-admin user attempts admin-only actions: the app must deny the action and record the security event.
- Order is cancelled after assignment but before pickup: driver and customer must see the cancelled state and no further fulfillment actions may proceed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support exactly three MVP roles: `CUSTOMER`, `DRIVER`, and `ADMIN`.
- **FR-002**: System MUST route each signed-in user to the screens and actions allowed for their role.
- **FR-003**: Customers MUST be able to create delivery orders with pickup location, destination, contact information, schedule preference, and notes.
- **FR-004**: Customers MUST be able to create passenger movement orders with pickup location, destination, passenger/contact information, schedule preference, and notes.
- **FR-005**: Customers MUST be able to view their own active and historical orders.
- **FR-006**: Customers MUST be able to see order status, assigned driver information when available, and payment status for their own orders.
- **FR-007**: Admins MUST be able to view all orders across all customers, drivers, statuses, and payment states.
- **FR-008**: Admins MUST be able to assign an eligible driver to an unassigned order.
- **FR-009**: Admins MUST be able to reassign a driver before order completion when operationally necessary.
- **FR-010**: Drivers MUST be able to view only orders assigned to them.
- **FR-011**: Drivers MUST be able to update assigned order status using only allowed status transitions.
- **FR-012**: System MUST maintain a chronological status history for every order.
- **FR-013**: System MUST support QR payment evidence review with payment states `NOT_SUBMITTED`, `PENDING_REVIEW`, `CONFIRMED`, and `REJECTED`.
- **FR-014**: Admins MUST be able to confirm or reject QR payment evidence.
- **FR-015**: System MUST record which admin confirmed or rejected payment and when the review occurred.
- **FR-016**: System MUST prevent customers and drivers from confirming payment.
- **FR-017**: System MUST prevent drivers from viewing or updating orders not assigned to them.
- **FR-018**: System MUST prevent customers from viewing orders created by other customers.
- **FR-019**: System MUST notify affected users when an order is assigned, status changes, payment is confirmed, payment is rejected, or order is cancelled.
- **FR-020**: System MUST expose enough order filtering for admins to find orders by service type, order status, assignment state, and payment state.
- **FR-021**: System MUST preserve audit history for role-sensitive actions, including assignment, reassignment, driver status updates, payment confirmation, payment rejection, and cancellation.
- **FR-022**: System MUST show clear user-facing errors for validation failures, denied actions, connectivity failures, and stale order state.

### Order Status Model

- `DRAFT`: Customer is entering order details and has not submitted.
- `SUBMITTED`: Customer submitted the order and it awaits admin action.
- `ASSIGNED`: Admin assigned a driver.
- `ACCEPTED`: Driver accepted the assigned order.
- `EN_ROUTE_TO_PICKUP`: Driver is traveling to pickup.
- `PICKED_UP`: Goods or passenger has been picked up.
- `EN_ROUTE_TO_DESTINATION`: Driver is traveling to destination.
- `COMPLETED`: Order fulfillment is complete.
- `CANCELLED`: Order was cancelled before completion.
- `REJECTED`: Admin rejected the order before assignment.

### Security Requirements

- **SR-001**: System MUST authenticate users before showing role-specific data.
- **SR-002**: System MUST enforce role-based access for every screen and action.
- **SR-003**: System MUST treat client-provided role information as untrusted and verify permissions against trusted user records.
- **SR-004**: System MUST restrict customer data so customers can access only their own orders.
- **SR-005**: System MUST restrict driver data so drivers can access only assigned orders and only fields required for fulfillment.
- **SR-006**: System MUST restrict admin actions to users with the `ADMIN` role.
- **SR-007**: System MUST record an audit trail for assignment, reassignment, payment review, cancellation, and status updates.
- **SR-008**: System MUST protect personally identifiable information, including names, phone numbers, pickup details, destination details, and payment evidence.
- **SR-009**: System MUST prevent duplicate order creation from repeated submission attempts.
- **SR-010**: System MUST reject stale updates when the order state has changed since the user loaded it.
- **SR-011**: System MUST avoid exposing payment evidence to users who do not need it for their role.
- **SR-012**: System MUST log denied access attempts for role-sensitive resources and actions.

### Key Entities *(include if feature involves data)*

- **User**: A person who can sign in. Key attributes: user ID, display name, phone or contact identifier, role, active state.
- **CustomerProfile**: Customer-specific information connected to a user. Key attributes: customer ID, user ID, saved contact details.
- **DriverProfile**: Driver-specific information connected to a user. Key attributes: driver ID, user ID, availability state, verification/active state.
- **Order**: A customer request for delivery or passenger movement. Key attributes: order ID, customer ID, service type, pickup details, destination details, notes, schedule preference, current status, payment status, assigned driver ID, created time.
- **OrderStop / Location Detail**: Pickup or destination information. Key attributes: label, address or description, contact name, contact phone, instructions.
- **Assignment**: The relationship between an order and a driver. Key attributes: assignment ID, order ID, driver ID, assigned by admin ID, assigned time, active state, reassignment reason.
- **OrderStatusEvent**: An audit event representing a status change. Key attributes: event ID, order ID, previous status, new status, actor ID, actor role, timestamp, note.
- **PaymentReview**: QR payment review record. Key attributes: payment review ID, order ID, evidence reference, payment status, reviewed by admin ID, reviewed time, rejection reason.
- **Notification**: A user-facing alert about order, assignment, status, or payment changes. Key attributes: notification ID, recipient user ID, order ID, type, read state, created time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 90% of test customers can submit a valid delivery or passenger movement order in under 2 minutes.
- **SC-002**: At least 95% of submitted orders appear in the admin order list within 5 seconds in normal operating conditions.
- **SC-003**: Admins can assign an eligible driver to a submitted order in under 1 minute after opening the order detail.
- **SC-004**: Assigned drivers can find their next actionable order in under 10 seconds after opening the app.
- **SC-005**: 100% of invalid role access attempts in acceptance testing are denied.
- **SC-006**: 100% of order status changes in acceptance testing produce an audit history entry visible to admins.
- **SC-007**: 100% of QR payment confirmations and rejections in acceptance testing record reviewer, decision, and timestamp.
- **SC-008**: No duplicate order is created when a customer repeats submission during a simulated connectivity interruption.

## Acceptance Criteria

- **AC-001**: A customer can create both supported service types: delivery and passenger movement.
- **AC-002**: A customer can view only their own orders.
- **AC-003**: An admin can view all orders and filter by status, service type, assignment state, and payment state.
- **AC-004**: An admin can assign an eligible driver to an unassigned order.
- **AC-005**: A driver sees only orders assigned to them.
- **AC-006**: A driver can update assigned order status only through valid transitions.
- **AC-007**: Admin, customer, and driver views all reflect the same current order status after an update.
- **AC-008**: An admin can confirm QR payment evidence and the order payment status becomes `CONFIRMED`.
- **AC-009**: An admin can reject QR payment evidence and the order payment status becomes `REJECTED` with a reason.
- **AC-010**: Non-admin users cannot assign drivers or review QR payments.
- **AC-011**: Every assignment, reassignment, payment review, and driver status update appears in the order audit history.
- **AC-012**: The MVP can be demonstrated end-to-end with one customer, one admin, one driver, one delivery order, and one passenger movement order.

## Assumptions

- Users already have accounts or can be provisioned before MVP testing; public self-registration is outside this MVP.
- A user has one active role for MVP usage.
- QR payment evidence is submitted or attached to an order before admin review; automated bank reconciliation is outside this MVP.
- Driver eligibility is based on active driver profile and availability state.
- Location details may be entered as human-readable text for MVP; precise mapping, route optimization, and live navigation are outside this spec.
- Notifications may be in-app alerts for MVP; push delivery can be added later if needed.
- Admin users are trusted internal operators.
- Cancellation rules are simple for MVP: cancellation is allowed before completion, subject to role permissions and audit logging.

