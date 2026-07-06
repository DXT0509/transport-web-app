# RLS Policy Contract: Backend Auth Integration

This contract lists the row-level security expectations for Supabase tables. Implementation may use helper functions for role lookup, but the observable behavior must match these rules.

## Shared Definitions

- Current auth identity is derived from the authenticated session.
- Current app user is the active `AppUser` linked to the auth identity.
- Admin means current app user role is `ADMIN` and `isActive = true`.
- Customer means current app user role is `CUSTOMER` and `isActive = true`.
- Driver means current app user role is `DRIVER` and `isActive = true`.

## app_users

Read:

- User can read their own row.
- Admin can read rows required for operations.

Insert:

- Service/admin setup path only.

Update:

- Admin can update operational profile fields.
- Users cannot update their own role or active state through the client.

Delete:

- No client delete.

## customer_profiles

Read:

- Customer can read their own profile.
- Admin can read all customer profiles.

Insert/Update:

- Service/admin setup path only unless explicit profile editing is added later.

Delete:

- No client delete.

## driver_profiles

Read:

- Driver can read their own profile.
- Admin can read all driver profiles.
- Customer can read limited assigned driver display data through safe query/view for their own orders.

Insert/Update:

- Admin can manage driver availability and active state.
- Driver self-update is out of scope unless explicitly added later.

Delete:

- No client delete.

## orders

Read:

- Customer can read orders where `order.customerId` belongs to their customer profile.
- Driver can read orders with an active or historical assignment to their driver profile, with fields limited by the app query/view.
- Admin can read all orders.

Insert:

- Customer can insert orders for their own customer profile only.
- Admin can insert only if operationally required by implementation; not required for MVP.

Update:

- Customer direct updates are limited to fields allowed before fulfillment, if implemented.
- Driver can update status only through the controlled status operation.
- Admin can update operational status and assignment-related fields through controlled operations.

Delete:

- No client delete.

## assignments

Read:

- Admin can read all assignments.
- Driver can read assignments linked to their driver profile.
- Customer can read assignment summary for their own orders through safe query/view.

Insert:

- Admin only, preferably through controlled assignment operation.

Update:

- Admin only, preferably through controlled reassignment operation.

Delete:

- No client delete. Assignment history is preserved with inactive state.

## order_status_events

Read:

- Admin can read all events.
- Customer can read events for their own orders.
- Driver can read events for orders assigned to them.

Insert:

- Controlled status/order operation only.

Update:

- No client update.

Delete:

- No client delete.

## payment_reviews

Read:

- Admin can read all payment review fields.
- Customer can read payment status and customer-visible rejection reason for their own orders.
- Driver can read payment status for assigned orders when needed for fulfillment context.

Insert:

- Customer can submit evidence reference for their own order if evidence submission is included.
- Admin can create or adjust payment review records for operations.

Update:

- Admin only for confirm/reject decisions.

Delete:

- No client delete.

## Required Denial Cases

- Signed-out user reads any protected table.
- Customer reads another customer's order.
- Driver reads an unassigned order or another driver's assignment.
- Customer or driver assigns a driver.
- Customer or driver confirms or rejects payment.
- Client tries to set trusted actor fields for assignment, status event, or payment review.
- Any role attempts to delete audit/history records.
