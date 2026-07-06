# Admin Assignment Validation Cases

Run these against a local Supabase stack after applying migrations and `supabase/seed.sql`.

## Happy Path

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| ADM-001 | ADMIN | List orders from `orders` | All orders visible, including orders owned by any customer |
| ADM-002 | ADMIN | List eligible drivers from `driver_profiles` with `is_active = true` and `availability = 'AVAILABLE'` | Only active available drivers are returned |
| ADM-003 | ADMIN | Call `assign_driver(order_id, driver_id, current_version, reason)` for an unassigned submitted order | Active assignment is created, order status becomes `ASSIGNED`, order version increments, and status history includes an admin event |
| ADM-004 | ADMIN | Refresh and reopen the same order | Active assignment, assignment history, updated order status, and status history persist |

## RLS And Authorization

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| ADM-101 | CUSTOMER | Call `assign_driver` for any order | Denied with admin-only error |
| ADM-102 | DRIVER | Call `assign_driver` for any order | Denied with admin-only error |
| ADM-103 | CUSTOMER | Directly insert into `assignments` | Denied by RLS and/or assignment actor trigger |
| ADM-104 | DRIVER | Directly insert into `assignments` | Denied by RLS and/or assignment actor trigger |

## Race And Stale Version

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| ADM-201 | ADMIN | Open order detail in two clients, assign a driver from client A, then assign from client B using client B's original `expected_version` | Client B is denied with stale version error; only client A's assignment remains active |
| ADM-202 | ADMIN | Call `assign_driver` twice concurrently for the same order with the same `expected_version` and different eligible drivers | One call succeeds; the other fails with stale version or unique active-assignment protection; at most one active assignment remains |
| ADM-203 | ADMIN | Reassign with the latest `expected_version` after a stale failure | Previous active assignment becomes inactive, new active assignment is created, and order version increments once |
| ADM-204 | ADMIN | Reassign a terminal order such as `COMPLETED`, `CANCELLED`, or `REJECTED` | Denied with assignment eligibility error |
| ADM-205 | ADMIN | Assign an inactive, busy, or unavailable driver | Denied with driver eligibility error |

## Mobile Error Mapping

| Case | Actor | Action | Expected result |
| --- | --- | --- | --- |
| ADM-301 | ADMIN mobile app | Assignment RPC returns `stale order version` | `AssignmentNotice` shows the stale assignment refresh warning and does not pretend the assignment succeeded |
| ADM-302 | ADMIN mobile app | Assignment RPC returns an eligibility or non-admin denial | `AssignmentNotice` shows a warning with the backend error message |
