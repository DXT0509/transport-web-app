# RLS Policy Validation Cases

These cases mirror `specs/002-backend-auth-integration/contracts/rls-policy-contract.md`.
Run them against a local Supabase stack after applying migrations and `supabase/seed.sql`.

## Seed Personas

- `CUSTOMER`: `dxt@gmail.com`
- `DRIVER`: `dxt1@gmail.com`
- `ADMIN`: `dxt2@gmail.com`
- Signed-out: no authenticated JWT/session

## Required Denials

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| RLS-001 | Signed-out | Read `app_users` | Denied; no protected rows returned |
| RLS-002 | Signed-out | Read `customer_profiles` | Denied; no protected rows returned |
| RLS-003 | Signed-out | Read `driver_profiles` | Denied; no protected rows returned |
| RLS-004 | Signed-out | Read `orders` | Denied; no protected rows returned |
| RLS-005 | Signed-out | Read `assignments` | Denied; no protected rows returned |
| RLS-006 | Signed-out | Read `order_status_events` | Denied; no protected rows returned |
| RLS-007 | Signed-out | Read `payment_reviews` | Denied; no protected rows returned |
| RLS-008 | CUSTOMER | Read another customer's `orders` row through direct query | Denied; no row returned |
| RLS-008A | CUSTOMER | Read another customer's `orders` row by known `id` using `.eq('id', other_order_id)` | Denied; zero rows or `maybeSingle()` returns null |
| RLS-008B | CUSTOMER | Read another customer's order-related `assignments`, `order_status_events`, or `payment_reviews` by `order_id` | Denied; no related operational rows returned |
| RLS-009 | DRIVER | Read an order with no assignment to their driver profile | Denied; no row returned |
| RLS-009A | DRIVER | Read an unassigned `orders` row by known `id` using `.eq('id', unassigned_order_id)` | Denied; zero rows or `maybeSingle()` returns null |
| RLS-009B | DRIVER | Read an `orders` row assigned only to another driver profile | Denied; no row returned |
| RLS-010 | DRIVER | Read another driver's `assignments` row | Denied; no row returned |
| RLS-011 | CUSTOMER | Insert into `assignments` | Denied by RLS and/or trigger |
| RLS-012 | DRIVER | Insert into `assignments` | Denied by RLS and/or trigger |
| RLS-013 | CUSTOMER | Call `assign_driver` | Denied with admin-only error |
| RLS-014 | DRIVER | Call `assign_driver` | Denied with admin-only error |
| RLS-014A | CUSTOMER | Update `orders` or `assignments` directly to set `driver_id` or assignment state | Denied; assignment requires admin policy/RPC |
| RLS-014B | DRIVER | Update `orders` or `assignments` directly to set `driver_id` or assignment state | Denied; assignment requires admin policy/RPC |
| RLS-015 | CUSTOMER | Call `review_qr_payment` | Denied with admin-only error |
| RLS-016 | DRIVER | Call `review_qr_payment` | Denied with admin-only error |
| RLS-016A | CUSTOMER | Call `review_qr_payment` with `CONFIRMED`, matching version, and an owned pending-review order | Denied with admin-only error; `orders.payment_status` remains `PENDING_REVIEW` |
| RLS-016B | CUSTOMER | Call `review_qr_payment` with `REJECTED`, matching version, and a rejection reason | Denied with admin-only error; no reviewer metadata or rejection reason is saved |
| RLS-016C | DRIVER | Call `review_qr_payment` with `CONFIRMED` for an assigned pending-review order | Denied with admin-only error; `orders.payment_status` remains `PENDING_REVIEW` |
| RLS-016D | DRIVER | Call `review_qr_payment` with `REJECTED` for an assigned pending-review order and rejection reason | Denied with admin-only error; no reviewer metadata or rejection reason is saved |
| RLS-017 | CUSTOMER | Insert `order_status_events` and set trusted actor fields | Denied; no client insert policy |
| RLS-018 | DRIVER | Insert `order_status_events` and set trusted actor fields | Denied; no client insert policy |
| RLS-019 | CUSTOMER | Update `payment_reviews.reviewed_by_user_id` or decision fields | Denied; admin-only update |
| RLS-020 | DRIVER | Update `payment_reviews.reviewed_by_user_id` or decision fields | Denied; admin-only update |
| RLS-021 | CUSTOMER | Delete from `assignments` | Denied; no delete policy |
| RLS-022 | DRIVER | Delete from `order_status_events` | Denied; no delete policy |
| RLS-023 | ADMIN | Delete from `payment_reviews` | Denied; no delete policy |

## Latest Local Denial Run

Command:

```bash
node supabase/tests/run_rls_denials.mjs
```

Result from local Supabase at `http://127.0.0.1:54321` on 2026-07-06:

- RLS-001 through RLS-023: PASS.
- RLS-009B and RLS-010 require a second driver assignment; the local runner creates validation-only data through normal auth, customer order creation, and admin assignment paths when the seed database does not already contain one.
- No denial failures were reported.
- The runner may leave validation-only rows in the local database; reset and reseed for a clean demo dataset.

## Required Allows

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| RLS-101 | CUSTOMER | Read own `app_users` row and `customer_profiles` row | Allowed |
| RLS-102 | CUSTOMER | Insert an `orders` row with own `customer_id` | Allowed |
| RLS-103 | CUSTOMER | Read own `orders`, related assignment summary, status events, and payment review | Allowed |
| RLS-103A | CUSTOMER | Read own active and historical `orders` after refresh/re-authentication | Allowed; only rows for `current_customer_profile_id()` are returned |
| RLS-103B | CUSTOMER | Re-submit with the same non-blank `client_request_id` for the same customer | Allowed to resolve to the existing order; no duplicate row is created |
| RLS-104 | DRIVER | Read own `driver_profiles` row | Allowed |
| RLS-105 | DRIVER | Read orders and events linked to active or historical assignments | Allowed |
| RLS-105A | DRIVER | Read an order with an active assignment to their own driver profile | Allowed; order detail and status history are visible |
| RLS-106 | DRIVER | Call `update_driver_status` for active assignment with matching version and allowed transition | Allowed |
| RLS-107 | ADMIN | Read operational rows across all protected tables | Allowed |
| RLS-107A | ADMIN | Read all seeded/customer-created `orders` rows regardless of customer, status, service type, payment status, or assignment state | Allowed; all rows are visible |
| RLS-108 | ADMIN | Call `assign_driver` with active eligible driver and matching order version | Allowed |
| RLS-108A | ADMIN | Reassign an order by calling `assign_driver` with a different active eligible driver and matching version | Allowed; previous active assignment becomes inactive |
| RLS-109 | ADMIN | Call `review_qr_payment` with `CONFIRMED` or `REJECTED` decision and matching order version | Allowed |
| RLS-109A | ADMIN | Call `review_qr_payment` with `CONFIRMED` for a pending-review order | Allowed; `orders.payment_status` and latest `payment_reviews.status` become `CONFIRMED`; reviewer and timestamp are saved |
| RLS-109B | ADMIN | Call `review_qr_payment` with `REJECTED` and non-blank reason for a pending-review order | Allowed; `orders.payment_status` and latest `payment_reviews.status` become `REJECTED`; reviewer, timestamp, and rejection reason are saved |

## Stale And Validation Cases

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| RLS-201 | ADMIN | Call `assign_driver` with stale `expected_version` | Denied with stale version error |
| RLS-202 | DRIVER | Call `update_driver_status` with disallowed transition | Denied with transition error |
| RLS-203 | DRIVER | Call `update_driver_status` with stale `expected_version` | Denied with stale version error |
| RLS-204 | ADMIN | Call `review_qr_payment` with `REJECTED` and blank reason | Denied with validation error |
| RLS-205 | ADMIN | Assign a driver marked inactive or unavailable | Denied with eligibility error |
