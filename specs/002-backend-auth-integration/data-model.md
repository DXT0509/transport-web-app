# Data Model: Backend Auth Integration

This model describes the backend schema needed for real authentication, role-based access, orders, assignments, status history, and manual QR payment review. Field names are planning names and may be adapted to the final migration style during implementation.

## Enums

### UserRole

- `CUSTOMER`
- `DRIVER`
- `ADMIN`

### ServiceType

- `DELIVERY`
- `RIDE`

### OrderStatus

- `DRAFT`
- `SUBMITTED`
- `ASSIGNED`
- `ACCEPTED`
- `EN_ROUTE_TO_PICKUP`
- `PICKED_UP`
- `EN_ROUTE_TO_DESTINATION`
- `COMPLETED`
- `CANCELLED`
- `REJECTED`

### PaymentStatus

- `NOT_SUBMITTED`
- `PENDING_REVIEW`
- `CONFIRMED`
- `REJECTED`

### DriverAvailability

- `AVAILABLE`
- `BUSY`
- `INACTIVE`

### AssignmentStatus

- `ACTIVE`
- `INACTIVE`

## Entities

### AuthIdentity

Represents the Supabase Auth user identity.

Fields:

- `id`: unique auth identity identifier
- `email`: sign-in email or equivalent auth identifier
- `createdAt`: identity creation timestamp

Relationships:

- One auth identity links to one `AppUser`.

Validation rules:

- Auth identity must exist before a protected app profile can be used.
- Auth metadata is not the only source of app permissions.

### AppUser

Trusted app profile used for role and account state.

Fields:

- `id`: unique app user identifier
- `authUserId`: linked auth identity ID
- `displayName`: user-facing name
- `phone`: optional phone/contact value
- `role`: `CUSTOMER`, `DRIVER`, or `ADMIN`
- `isActive`: whether the user can access role flows
- `createdAt`: creation timestamp
- `updatedAt`: last update timestamp

Relationships:

- One app user may have one customer profile.
- One app user may have one driver profile.
- Admin users are identified by `role = ADMIN`.

Validation rules:

- `authUserId` is unique.
- `role` is required.
- Inactive users cannot perform protected role actions.

RLS expectations:

- User can read their own app user row.
- Admin can read active app user rows needed for operations.
- Client cannot directly update its own role.

### CustomerProfile

Customer-specific profile linked to an app user.

Fields:

- `id`: unique customer profile identifier
- `userId`: linked `AppUser`
- `defaultContactName`: optional default contact
- `defaultContactPhone`: optional default phone
- `createdAt`: creation timestamp
- `updatedAt`: last update timestamp

Relationships:

- One customer profile owns many orders.

Validation rules:

- Linked user must have role `CUSTOMER`.
- One customer profile per customer app user.

RLS expectations:

- Customer can read their own profile.
- Admin can read customer profiles for order operations.

### DriverProfile

Driver-specific profile linked to an app user.

Fields:

- `id`: unique driver profile identifier
- `userId`: linked `AppUser`
- `availability`: `AVAILABLE`, `BUSY`, or `INACTIVE`
- `vehicleLabel`: optional vehicle display value
- `isActive`: whether driver can receive assignments
- `createdAt`: creation timestamp
- `updatedAt`: last update timestamp

Relationships:

- One driver profile can have many assignments over time.

Validation rules:

- Linked user must have role `DRIVER`.
- Only active drivers with eligible availability can receive new assignments.

RLS expectations:

- Driver can read their own driver profile.
- Admin can read and update driver operational fields.
- Customer can see limited assigned driver display details for their own orders.

### Order

Persisted delivery or ride request.

Fields:

- `id`: unique order identifier
- `customerId`: linked `CustomerProfile`
- `serviceType`: `DELIVERY` or `RIDE`
- `status`: current `OrderStatus`
- `paymentStatus`: current `PaymentStatus`
- `pickupLabel`: optional pickup label
- `pickupAddress`: pickup address or description
- `pickupContactName`: pickup contact name
- `pickupContactPhone`: pickup contact phone
- `pickupInstructions`: optional pickup instructions
- `destinationLabel`: optional destination label
- `destinationAddress`: destination address or description
- `destinationContactName`: destination contact name
- `destinationContactPhone`: destination contact phone
- `destinationInstructions`: optional destination instructions
- `schedulePreference`: now, scheduled text, or planned timestamp representation
- `notes`: optional customer/admin-visible notes
- `clientRequestId`: optional idempotency key for duplicate submission protection
- `version`: monotonically increasing version for stale update protection
- `createdAt`: creation timestamp
- `updatedAt`: last update timestamp

Relationships:

- Belongs to one customer profile.
- Has many assignments.
- Has many order status events.
- Has zero or more payment reviews.
- Has at most one active assignment.

Validation rules:

- Submitted orders require service type, pickup details, destination details, and contact values.
- Current status must follow allowed transition rules.
- Current payment status must reflect latest valid payment review decision.
- `clientRequestId` is unique per customer when present.

RLS expectations:

- Customer can create and read their own orders.
- Assigned driver can read operational fields for assigned orders.
- Admin can read and manage all orders.

### Assignment

Driver assignment history for an order.

Fields:

- `id`: unique assignment identifier
- `orderId`: linked order
- `driverId`: linked driver profile
- `assignedByUserId`: admin app user who assigned the driver
- `status`: `ACTIVE` or `INACTIVE`
- `assignedAt`: assignment timestamp
- `endedAt`: timestamp when no longer active
- `reason`: optional assignment or reassignment reason

Relationships:

- Belongs to one order.
- Belongs to one driver profile.
- Created by one admin app user.

Validation rules:

- Only admins can create assignment records.
- Only one active assignment may exist for an order.
- Reassignment must deactivate the previous active assignment before or during creation of the new active assignment.

RLS expectations:

- Admin can read and write assignments.
- Driver can read assignments where they are the assigned driver.
- Customer can read limited assignment info for their own order.

### OrderStatusEvent

Immutable status change history.

Fields:

- `id`: unique event identifier
- `orderId`: linked order
- `previousStatus`: previous order status, nullable for creation event
- `newStatus`: new order status
- `actorUserId`: app user that caused the event
- `actorRole`: role at event time
- `note`: optional note
- `createdAt`: event timestamp

Relationships:

- Belongs to one order.
- References the actor app user.

Validation rules:

- Events are append-only for client users.
- Every order status update creates an event.
- Actor role is derived from trusted backend user data.

RLS expectations:

- Customer can read events for their own orders with customer-safe notes.
- Assigned driver can read events for assigned orders.
- Admin can read all events.

### PaymentReview

Manual QR payment review record.

Fields:

- `id`: unique payment review identifier
- `orderId`: linked order
- `evidenceReference`: storage path, URL, or label for payment evidence
- `status`: `PENDING_REVIEW`, `CONFIRMED`, or `REJECTED`
- `reviewedByUserId`: admin app user who reviewed the evidence
- `reviewedAt`: timestamp when confirmed or rejected
- `rejectionReason`: required when status is `REJECTED`
- `createdAt`: creation timestamp
- `updatedAt`: last update timestamp

Relationships:

- Belongs to one order.
- Reviewed by one admin app user when reviewed.

Validation rules:

- Only admins can confirm or reject.
- Rejection requires a reason.
- Payment gateway transaction IDs are not required or expected.

RLS expectations:

- Admin can read and write payment reviews.
- Customer can read payment status and customer-visible rejection reason for their own orders.
- Driver can read payment status only when needed for assigned order context.

## State Transitions

Allowed order status sequence for driver fulfillment:

`SUBMITTED` -> `ASSIGNED` -> `ACCEPTED` -> `EN_ROUTE_TO_PICKUP` -> `PICKED_UP` -> `EN_ROUTE_TO_DESTINATION` -> `COMPLETED`

Terminal statuses:

- `COMPLETED`
- `CANCELLED`
- `REJECTED`

Admin-only transitions:

- `SUBMITTED` -> `ASSIGNED`
- Eligible non-terminal statuses -> `CANCELLED`
- `SUBMITTED` -> `REJECTED`

Driver-only transitions:

- `ASSIGNED` -> `ACCEPTED`
- `ACCEPTED` -> `EN_ROUTE_TO_PICKUP`
- `EN_ROUTE_TO_PICKUP` -> `PICKED_UP`
- `PICKED_UP` -> `EN_ROUTE_TO_DESTINATION`
- `EN_ROUTE_TO_DESTINATION` -> `COMPLETED`

Payment review transitions:

- `NOT_SUBMITTED` -> `PENDING_REVIEW`
- `PENDING_REVIEW` -> `CONFIRMED`
- `PENDING_REVIEW` -> `REJECTED`
- `REJECTED` -> `PENDING_REVIEW` when corrected evidence is submitted
