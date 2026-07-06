# Driver Status Validation Cases

These cases validate `update_driver_status` from `supabase/migrations/003_backend_operations.sql`.
Run against a local Supabase stack with `supabase/seed.sql` applied.

## Required Allows

| Case | Actor | Setup | Action | Expected result |
| --- | --- | --- | --- | --- |
| DRIVER-STATUS-001 | DRIVER | Order is actively assigned to the signed-in driver and status is `ASSIGNED` | Call `update_driver_status(order_id, 'ACCEPTED', version, note)` | Allowed; order status becomes `ACCEPTED`, version increments, and a driver status event is appended |
| DRIVER-STATUS-002 | DRIVER | Same assigned order now has status `ACCEPTED` | Call `update_driver_status(order_id, 'EN_ROUTE_TO_PICKUP', version, note)` | Allowed; status history records `ACCEPTED -> EN_ROUTE_TO_PICKUP` |
| DRIVER-STATUS-003 | DRIVER | Same assigned order now has status `EN_ROUTE_TO_PICKUP` | Call `update_driver_status(order_id, 'PICKED_UP', version, note)` | Allowed; status history records `EN_ROUTE_TO_PICKUP -> PICKED_UP` |
| DRIVER-STATUS-004 | DRIVER | Same assigned order now has status `PICKED_UP` | Call `update_driver_status(order_id, 'EN_ROUTE_TO_DESTINATION', version, note)` | Allowed; status history records `PICKED_UP -> EN_ROUTE_TO_DESTINATION` |
| DRIVER-STATUS-005 | DRIVER | Same assigned order now has status `EN_ROUTE_TO_DESTINATION` | Call `update_driver_status(order_id, 'COMPLETED', version, note)` | Allowed; status history records completion and persists after refresh |

## Required Denials

| Case | Actor | Setup | Action | Expected result |
| --- | --- | --- | --- | --- |
| DRIVER-STATUS-101 | DRIVER | Order has no assignment to the signed-in driver | Call `update_driver_status` with any driver status | Denied with active-assignment error; no order row is changed |
| DRIVER-STATUS-102 | DRIVER | Order is actively assigned to a different driver | Call `update_driver_status` with matching version | Denied with active-assignment error; no status event is appended |
| DRIVER-STATUS-103 | DRIVER | Order is assigned and current status is `ASSIGNED` | Call `update_driver_status(order_id, 'COMPLETED', version, note)` | Denied with transition error; direct skip is rejected |
| DRIVER-STATUS-104 | DRIVER | Order is assigned and current version is newer than the client value | Call `update_driver_status` with stale `expected_version` | Denied with stale version error |
| DRIVER-STATUS-105 | CUSTOMER | Any order | Call `update_driver_status` | Denied with driver-only error |
| DRIVER-STATUS-106 | ADMIN | Any order | Call `update_driver_status` | Denied with driver-only error |
| DRIVER-STATUS-107 | DRIVER | Order is actively assigned | Directly update `orders.status` or insert `order_status_events` from mobile client | Denied by RLS/policy; status updates must go through backend operation |
