# Research: Backend Auth Integration

## Decision: Use Supabase Auth As The Session Source

**Rationale**: The feature scope explicitly requires Supabase Auth. It provides managed user identities, mobile-friendly sessions, and a stable identity value that can be linked to application users.

**Alternatives considered**:

- Mock role selector: rejected because this feature's primary goal is real authentication.
- Custom auth service: rejected because it adds avoidable security and maintenance work.

## Decision: Store Application Roles In An App-Owned User Table

**Rationale**: Role and active account state must be trusted backend data, not client state. An app-owned profile table linked to the auth identity allows role checks, deactivation, and profile metadata without trusting the mobile client.

**Alternatives considered**:

- Store role only in client state: rejected because it is not secure.
- Store role only in auth metadata: rejected because app tables and RLS policies still need normalized joins for profile, driver, and order ownership.

## Decision: Use Supabase Postgres Row Level Security For Authorization

**Rationale**: The feature requires RLS. Enforcing access at the database boundary protects the app even if client code is modified or a screen calls the wrong query.

**Alternatives considered**:

- Client-side filtering only: rejected because unauthorized data could still be returned.
- API-only checks without RLS: rejected for this feature because the requested backend boundary is Supabase RLS.

## Decision: Preserve Mock UI With Replaceable Data Providers

**Rationale**: The MVP screens already exist and should stay stable. A provider/repository boundary lets each flow switch from fixtures to backend data independently while preserving the visual and navigation contract.

**Alternatives considered**:

- Rewrite screens around backend calls: rejected because it increases regression risk and violates the user's keep-existing-structure constraint.
- Big-bang migration: rejected because it makes partial validation harder.

## Decision: Model Assignments And Status History As Append-Friendly Records

**Rationale**: Assignments and status changes are operational audit data. Assignment records need active/inactive state for reassignment, and status history should be chronological and tamper-resistant.

**Alternatives considered**:

- Store only current driver and current status on the order: rejected because it loses operational history.
- Store history as a JSON blob on the order: rejected because it is harder to query, secure, and audit.

## Decision: Keep QR Payment As Manual Review

**Rationale**: The user explicitly excluded payment gateway integration. Payment review should record evidence reference, admin decision, reviewer, timestamp, and rejection reason without attempting bank or provider confirmation.

**Alternatives considered**:

- Payment gateway integration: rejected as out of scope.
- Treat uploaded evidence as confirmed automatically: rejected because QR payment remains admin-confirmed manually.

## Decision: Use Server-Side Operations For Sensitive Multi-Row Changes

**Rationale**: Assignment, reassignment, status updates, and payment review often update multiple records and must validate current state. A controlled backend operation can perform checks atomically while RLS still protects table access.

**Alternatives considered**:

- Multiple direct client writes: rejected because partial writes and stale state races are harder to control.
- Admin-only manual SQL: rejected because the mobile app needs operational flows.
