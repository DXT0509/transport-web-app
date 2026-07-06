# Backend Contract: Auth, Orders, Assignments, Status, Payment Review

This contract defines the backend capabilities the mobile app expects. It is expressed as operations rather than final code so implementation can choose direct Supabase client calls, database functions, or service wrappers where appropriate.

## Authentication And Session

### Sign In

Input:

- Credential accepted by Supabase Auth for the configured project.

Output:

- Authenticated session.
- Trusted `AppUser` record with `role` and `isActive`.

Rules:

- If auth succeeds but no active app profile exists, protected role screens must not load.
- Client-selected role must not override backend role.

### Sign Out

Input:

- Current authenticated session.

Output:

- Session cleared.
- App returns to sign-in state.

## Current User Profile

### Get Current App User

Output:

- `id`
- `displayName`
- `phone`
- `role`
- `isActive`
- Linked `customerProfile` or `driverProfile` when applicable.

Rules:

- User receives only their own profile unless they are admin.

## Customer Orders

### Create Order

Allowed roles:

- `CUSTOMER`

Input:

- `serviceType`
- Pickup details
- Destination details
- `schedulePreference`
- Optional `notes`
- Optional `clientRequestId`

Output:

- Created order with `SUBMITTED` status and `NOT_SUBMITTED` or `PENDING_REVIEW` payment status depending on evidence state.
- Initial status history event.

Rules:

- Customer ownership comes from authenticated user profile.
- Duplicate `clientRequestId` for the same customer returns or preserves the existing order instead of creating a duplicate.

### List Customer Orders

Allowed roles:

- Owning `CUSTOMER`
- `ADMIN`

Filters:

- Active/history grouping
- Status
- Service type
- Payment status

Output:

- Orders visible to the requesting role.

## Admin Orders And Assignments

### List Admin Orders

Allowed roles:

- `ADMIN`

Filters:

- Service type
- Order status
- Assignment state
- Payment state

Output:

- Orders with customer display details, current assignment, current status, and payment status.

### Assign Driver

Allowed roles:

- `ADMIN`

Input:

- `orderId`
- `driverId`
- Optional `reason`
- Expected order `version`

Output:

- Active assignment.
- Updated order status `ASSIGNED`.
- Assignment history.
- Status history event.

Rules:

- Driver must be active and eligible.
- Order must be assignment-eligible.
- Only one active assignment may remain.
- Stale expected version must be rejected.

### Reassign Driver

Allowed roles:

- `ADMIN`

Input:

- `orderId`
- New `driverId`
- Required or optional reassignment reason based on final product policy
- Expected order `version`

Output:

- Previous active assignment marked inactive.
- New active assignment.
- Status/audit history updated.

Rules:

- Completed terminal orders cannot be reassigned.
- Stale expected version must be rejected.

## Driver Orders

### List Assigned Orders

Allowed roles:

- Assigned `DRIVER`
- `ADMIN`

Output:

- Orders actively assigned to the driver for driver home.
- Historical assigned orders for driver history.

Rules:

- Driver cannot list orders assigned to another driver.

### Update Driver Status

Allowed roles:

- Assigned `DRIVER`

Input:

- `orderId`
- New status
- Optional note
- Expected order `version`

Output:

- Updated order.
- New status history event.

Rules:

- Only allowed driver transitions are accepted.
- Driver must be the current active assignment for the order.
- Stale expected version must be rejected.

## Payment Review

### Submit Payment Evidence Reference

Allowed roles:

- Owning `CUSTOMER`
- `ADMIN`

Input:

- `orderId`
- Evidence reference

Output:

- Payment review record with `PENDING_REVIEW`.
- Order payment status `PENDING_REVIEW`.

Rules:

- This is not payment confirmation.
- No payment gateway is called.

### Review QR Payment

Allowed roles:

- `ADMIN`

Input:

- `orderId`
- Decision: `CONFIRMED` or `REJECTED`
- Rejection reason when rejected
- Expected order `version`

Output:

- Payment review record updated with reviewer and timestamp.
- Order payment status updated.

Rules:

- Rejection requires a reason.
- No payment gateway is called.
- Stale expected version must be rejected.
