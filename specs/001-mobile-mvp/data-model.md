# Data Model: Mobile MVP

This model describes MVP concepts for mock UI and later backend planning. It is not a database schema and does not require persistence during the mock UI phase.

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

## Entities

### User

- `id`: unique user identifier
- `displayName`: user-facing name
- `contact`: phone or contact label for mock display
- `role`: one of `UserRole`
- `active`: whether the user can use the app

Relationships:

- A user may have one customer profile, driver profile, or admin permissions depending on role.

Validation rules:

- Role is required.
- In the MVP, a user has one active role.

### CustomerProfile

- `id`: unique customer profile identifier
- `userId`: linked user
- `defaultContactName`: optional display contact
- `defaultContactPhone`: optional display phone

Relationships:

- A customer can create many orders.

### DriverProfile

- `id`: unique driver profile identifier
- `userId`: linked user
- `availability`: available, busy, or inactive for mock display
- `vehicleLabel`: optional vehicle display text

Relationships:

- A driver can be assigned to many orders over time.
- A driver may have zero or more active assigned orders in mock data.

### Order

- `id`: unique order identifier
- `serviceType`: `DELIVERY` or `RIDE`
- `customerId`: linked customer
- `assignedDriverId`: linked driver when assigned
- `pickup`: pickup location detail
- `destination`: destination location detail
- `notes`: optional customer or operation notes
- `schedulePreference`: now or scheduled display text
- `status`: current `OrderStatus`
- `paymentStatus`: current `PaymentStatus`
- `createdAt`: display timestamp
- `updatedAt`: display timestamp

Relationships:

- An order belongs to one customer.
- An order may have one active assigned driver.
- An order has many status events.
- An order may have one active payment review state.

Validation rules:

- Service type, pickup, destination, and customer contact details are required for submitted orders.
- Assigned driver is required for `ASSIGNED` and later driver workflow states.

### LocationDetail

- `label`: short label such as Home, Office, Warehouse
- `address`: human-readable address or destination description
- `contactName`: contact person for this stop
- `contactPhone`: contact phone for this stop
- `instructions`: optional notes for driver/admin

Validation rules:

- Address or destination description is required.
- Contact name and phone are required for MVP mock order submission.

### Assignment

- `id`: unique assignment identifier
- `orderId`: linked order
- `driverId`: linked driver
- `assignedByAdminId`: linked admin user
- `assignedAt`: display timestamp
- `active`: whether this assignment is current
- `reason`: optional reassignment reason

Validation rules:

- Only admin role can create assignment in MVP flow.
- Only one active assignment should be shown per order.

### OrderStatusEvent

- `id`: unique event identifier
- `orderId`: linked order
- `previousStatus`: previous order status
- `newStatus`: new order status
- `actorId`: user who initiated the change
- `actorRole`: role at time of change
- `timestamp`: display timestamp
- `note`: optional context

Validation rules:

- Every visible status update in mock flow should add or display an event.

### PaymentReview

- `id`: unique payment review identifier
- `orderId`: linked order
- `evidenceLabel`: mock QR evidence label or image placeholder
- `status`: `PaymentStatus`
- `reviewedByAdminId`: admin user when reviewed
- `reviewedAt`: display timestamp when reviewed
- `rejectionReason`: required when rejected

Validation rules:

- Only admin role can confirm or reject.
- Rejection reason is required for rejected mock state.

### Notification

- `id`: unique notification identifier
- `recipientUserId`: target user
- `orderId`: related order when applicable
- `type`: assignment, status, payment, cancellation, or general
- `title`: display title
- `message`: display body
- `read`: read state
- `createdAt`: display timestamp

Validation rules:

- Notification must have recipient, title, and message.

## State Transition Notes

Mock UI should show valid next actions rather than implement full business logic. The allowed happy-path sequence is:

`SUBMITTED` -> `ASSIGNED` -> `ACCEPTED` -> `EN_ROUTE_TO_PICKUP` -> `PICKED_UP` -> `EN_ROUTE_TO_DESTINATION` -> `COMPLETED`

`CANCELLED` and `REJECTED` are terminal states for mock UI.

