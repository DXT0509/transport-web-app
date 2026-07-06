# Migration Contract: Fixture To Backend Data

This contract protects the existing mock UI structure while backend integration lands incrementally.

## Data Source Boundary

Each role flow should read data through a role-specific data boundary rather than directly importing fixtures from screens.

Expected boundaries:

- Auth/session provider
- Customer orders provider
- Admin orders/provider operations
- Driver assignments provider
- Payment review provider

## Migration States

### Fixture-Backed

- Current mock fixtures remain the data source.
- Screens behave as they do in the MVP mock UI.

### Hybrid

- A completed role flow uses backend data.
- Unfinished role flows may still use fixtures.
- Shared components continue to receive the same view-model style data.

### Backend-Backed

- Role flow reads and writes backend data.
- Fixtures are not used for that flow except explicit demo or development fallback fixtures.

## Screen Structure Rule

Backend migration must preserve:

- Existing role homes
- Existing customer create/review/detail/history flow
- Existing admin dashboard/list/detail/assign/payment review flow
- Existing driver home/detail/status confirmation/history flow
- Existing shared badges, cards, timeline, empty/error state patterns where practical

## Compatibility Requirements

- Backend data must be adapted to the existing mobile view models or a compatible successor.
- Screens must not rely on client-provided role for authorization.
- Loading, empty, denied, and backend error states must render inside the existing screen structure.
- A flow is not considered migrated until app refresh shows persisted backend data.

## Completion Signals

- Customer backend migration: customer order creation and list/detail/history no longer require fixture orders.
- Admin backend migration: dashboard, filters, order detail, assignment, reassignment, and payment review use backend data.
- Driver backend migration: assigned order list/detail/status update/history use backend data.
- Auth migration: mock role selector is replaced or hidden in normal app usage, with an optional developer-only demo path if retained.
