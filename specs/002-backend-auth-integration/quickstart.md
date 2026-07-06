# Quickstart: Backend Auth Integration Validation

This quickstart is for validating the planned backend integration after implementation. It does not require coding during this planning step.

## Latest Validation Notes

Local backend validation on 2026-07-06:

- `npm.cmd run typecheck`: PASS.
- `node supabase/tests/run_rls_denials.mjs`: PASS for RLS-001 through RLS-023.
- `node supabase/tests/run_quickstart_backend_flows.mjs`: PASS for Validation Flows 1 through 7 at the backend/API layer.
- No backend validation failures were found. Expo/device UI rendering remains a manual smoke-test item.
- The local validation scripts create validation-only orders/reviews and, when needed, a second driver assignment so every denial case can run.

## Prerequisites

- Supabase project or local Supabase stack available.
- Environment variables documented for mobile auth and backend access.
- Seeded test accounts:
  - One `CUSTOMER`
  - One `DRIVER`
  - One `ADMIN`
- Database schema, seed data, and RLS policies applied.
- Node dependencies installed with `npm install`.

## Baseline Checks

```bash
npm run typecheck
```

Expected result:

- Typecheck completes without errors.

## Validation Flow 1: Authenticated Role Sessions

1. Start the mobile app.
2. Sign in as the seeded `CUSTOMER`.
3. Confirm the customer home appears.
4. Sign out.
5. Repeat for the seeded `DRIVER` and `ADMIN`.

Expected result:

- Each account routes to the correct existing role home.
- Signed-out users cannot load protected role data.

## Validation Flow 2: Customer Backend Orders

1. Sign in as `CUSTOMER`.
2. Create one delivery order.
3. Create one ride order.
4. Restart or refresh the app.
5. Open customer active orders and history.

Expected result:

- Created orders persist after refresh.
- Customer sees only their own orders.
- Orders have backend-generated IDs and `SUBMITTED` status.

## Validation Flow 3: Admin Assignment

1. Sign in as `ADMIN`.
2. Open admin order list.
3. Filter to unassigned submitted orders.
4. Open an order detail.
5. Assign the seeded driver.
6. Refresh the app and reopen the order.

Expected result:

- Assignment persists.
- Order status becomes `ASSIGNED`.
- Assignment history shows the admin action.

## Validation Flow 4: Driver Status Updates

1. Sign in as `DRIVER`.
2. Open driver home.
3. Open the assigned order.
4. Submit the next allowed status update.
5. Refresh the app and reopen the order detail.

Expected result:

- Driver sees only assigned orders.
- Status update persists.
- Status history includes the driver event.

## Validation Flow 5: Manual QR Payment Review

1. Seed or create an order with payment status `PENDING_REVIEW`.
2. Sign in as `ADMIN`.
3. Open QR payment review.
4. Confirm payment.
5. Repeat with another order and reject payment with a reason.

Expected result:

- Confirmed payment shows `CONFIRMED` with reviewer and timestamp.
- Rejected payment shows `REJECTED` with reason.
- No payment gateway credentials are needed.

## Validation Flow 6: Required Denials

1. Sign in as `CUSTOMER` and attempt to access another customer's order through a direct request or test harness.
2. Sign in as `DRIVER` and attempt to access an unassigned order.
3. Sign in as `CUSTOMER` or `DRIVER` and attempt assignment or payment review.
4. Sign out and attempt a protected request.

Expected result:

- All requests are denied by backend authorization/RLS.
- No protected data is returned.

## Validation Flow 7: Gradual Migration

1. Enable one backend-backed role flow.
2. Keep at least one unfinished role flow fixture-backed.
3. Open both flows in the app.

Expected result:

- Backend-backed flow persists data after refresh.
- Fixture-backed flow still renders in the existing mock UI structure.
- Shared components remain visually consistent.
