# Quickstart: Mobile MVP Mock UI

## Prerequisites

- Node dependencies installed with `npm install`.
- Expo app can start from the repository root.
- No backend service, secrets, or production credentials are required.

## Start The App

```bash
npm run mobile:clear
```

For platform-specific launch:

```bash
npm run mobile:android
npm run mobile:ios
npm run mobile:web
```

## Validation Flow 1: Customer Creates Orders

1. Open the app.
2. Select or mock sign in as `CUSTOMER`.
3. Open Customer Home.
4. Create a delivery order.
5. Confirm the review screen displays pickup, destination, contact, schedule, and notes.
6. Submit the mock order.
7. Repeat for a ride order.

Expected result:

- Both order types can be demonstrated.
- Customer sees only customer-owned orders.
- Submitted orders show `SUBMITTED` status.

## Validation Flow 2: Admin Assigns Driver

1. Switch to `ADMIN`.
2. Open Admin Dashboard.
3. Open an unassigned submitted order.
4. Open Assign Driver.
5. Select an eligible mock driver.

Expected result:

- Order detail shows the selected driver.
- Order status shows `ASSIGNED`.
- Assignment appears in the mock audit/status history.

## Validation Flow 3: Driver Updates Status

1. Switch to `DRIVER`.
2. Open Driver Home.
3. Open an assigned order.
4. Choose the next status action.
5. Confirm the update.

Expected result:

- Driver sees only assigned orders.
- Updated order status is visible on the order detail screen.
- Driver status action follows the happy-path sequence.

## Validation Flow 4: Admin Reviews QR Payment

1. Switch to `ADMIN`.
2. Open QR Payment Review from an order with `PENDING_REVIEW`.
3. Confirm payment.
4. Repeat with another mock order and reject payment with a reason.

Expected result:

- Confirmed payment displays `CONFIRMED`.
- Rejected payment displays `REJECTED` and a reason.
- Customer and driver views do not show admin payment review controls.

## Baseline Checks

```bash
npm run typecheck
```

Expected result:

- Typecheck completes without errors.
