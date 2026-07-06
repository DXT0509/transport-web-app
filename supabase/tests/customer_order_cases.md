# Customer Order Validation Cases

Run these cases against a local Supabase stack after applying migrations and `supabase/seed.sql`.

## Personas

- `CUSTOMER`: `dxt@gmail.com`
- Cross-customer account/order: create or seed a second customer profile and order when validating cross-customer denial.
- `ADMIN` and `DRIVER` flows remain fixture-backed in Phase 4 and are not part of these cases.

## Creation Validation

| Case | Input | Expected result |
| --- | --- | --- |
| CUST-ORD-001 | Valid `DELIVERY` order with pickup, destination, contact, schedule, and `client_request_id` | Order is created with backend ID, current customer ownership, `SUBMITTED` status, `NOT_SUBMITTED` payment status |
| CUST-ORD-002 | Valid `RIDE` order with pickup, destination, contact, schedule, and `client_request_id` | Order is created with backend ID, current customer ownership, `SUBMITTED` status, `NOT_SUBMITTED` payment status |
| CUST-ORD-003 | Blank pickup address | Rejected with validation/check-constraint error; no order created |
| CUST-ORD-004 | Blank destination address | Rejected with validation/check-constraint error; no order created |
| CUST-ORD-005 | Blank pickup or destination contact name | Rejected with validation/check-constraint error; no order created |
| CUST-ORD-006 | Blank pickup or destination contact phone | Rejected with validation/check-constraint error; no order created |
| CUST-ORD-007 | Blank schedule preference | Rejected with validation/check-constraint error; no order created |
| CUST-ORD-008 | Blank `client_request_id` | Rejected with validation/check-constraint error; no order created |

## Idempotency And Visibility

| Case | Input | Expected result |
| --- | --- | --- |
| CUST-ORD-101 | Submit the same valid payload twice with the same `client_request_id` as one customer | Second submission returns or loads the existing order; only one `(customer_id, client_request_id)` row exists |
| CUST-ORD-102 | Submit two different payloads with different `client_request_id` values | Two distinct orders are created |
| CUST-ORD-103 | Refresh/re-authenticate after creating delivery and ride orders | Both orders remain visible to the owning customer |
| CUST-ORD-104 | Customer queries another customer's known order ID | No row is returned by RLS |
| CUST-ORD-105 | Customer queries list orders | Only orders owned by that customer profile are returned |
