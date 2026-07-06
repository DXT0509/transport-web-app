# Payment Review Decision Cases

Run these against a local Supabase stack after applying migrations and `supabase/seed.sql`.
The mobile app must use the authenticated anon Supabase client only; no service role key, payment gateway, bank API, or QR reconciliation service is required.

## Seed Personas

- `ADMIN`: `dxt2@gmail.com`
- `CUSTOMER`: `dxt@gmail.com`
- `DRIVER`: `dxt1@gmail.com`

## Manual Admin Decisions

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| PAY-001 | ADMIN | Confirm a seeded order whose latest payment review is `PENDING_REVIEW` using matching `expected_version` | RPC succeeds; `orders.payment_status = CONFIRMED`; latest `payment_reviews.status = CONFIRMED`; `reviewed_by_user_id` and `reviewed_at` are populated; `rejection_reason` is null |
| PAY-002 | ADMIN | Reject a different pending payment with reason `Screenshot amount does not match order total.` and matching `expected_version` | RPC succeeds; `orders.payment_status = REJECTED`; latest `payment_reviews.status = REJECTED`; reviewer, timestamp, and exact rejection reason are saved |
| PAY-003 | ADMIN | Reject a pending payment with a blank reason | RPC is denied with validation error; order and review remain `PENDING_REVIEW` |
| PAY-004 | ADMIN | Confirm or reject with a stale `expected_version` | RPC is denied with stale version error; order and review remain unchanged |

## Role Denials

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| PAY-101 | CUSTOMER | Confirm payment by calling `review_qr_payment` for an owned order | Denied with admin-only error; order and review remain unchanged |
| PAY-102 | CUSTOMER | Reject payment by calling `review_qr_payment` with a non-blank reason | Denied with admin-only error; no reviewer metadata or reason is saved |
| PAY-103 | DRIVER | Confirm payment by calling `review_qr_payment` for an assigned order | Denied with admin-only error; order and review remain unchanged |
| PAY-104 | DRIVER | Reject payment by calling `review_qr_payment` with a non-blank reason | Denied with admin-only error; no reviewer metadata or reason is saved |
