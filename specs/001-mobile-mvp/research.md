# Research: Mobile MVP

## Decision: UI-first Expo MVP

**Decision**: Implement the MVP first as mock UI in the existing Expo React Native app.

**Rationale**: The user explicitly requested mock UI first, no backend, and no business logic. A UI-first increment lets stakeholders validate role flows, screen hierarchy, and operational language before data contracts harden.

**Alternatives considered**:

- Backend-first implementation: rejected because it would introduce business logic and integration decisions before UI validation.
- Web admin companion app: rejected because MVP scope is one mobile app only.

## Decision: Role-separated feature folders

**Decision**: Use `apps/mobile/src/features/customer`, `apps/mobile/src/features/driver`, `apps/mobile/src/features/admin`, and `apps/mobile/src/features/shared`.

**Rationale**: Role flows are distinct enough to benefit from separate screen folders, while still living in one app. This keeps the MVP easy to scan and prevents accidental web/admin expansion.

**Alternatives considered**:

- Single `screens/` folder: rejected because it becomes hard to see role ownership as screen count grows.
- Separate apps per role: rejected because the MVP requires one mobile app.

## Decision: Fixture-backed mock data

**Decision**: Use static fixtures under `apps/mobile/src/fixtures`.

**Rationale**: Fixtures support realistic screen states without backend integration, secrets, or persistent business logic. They can later inform API contracts and seed data.

**Alternatives considered**:

- Local database or device storage: rejected for this phase because it implies persistence behavior outside mock UI.
- Remote API mocks: rejected for this phase because it introduces network contracts before UI flow approval.

## Decision: Shared domain types in `packages/shared`

**Decision**: Keep cross-platform domain types such as roles, service types, order statuses, and payment statuses in `packages/shared`; keep mobile-only view types in `apps/mobile/src/types`.

**Rationale**: Shared types can later be reused by backend/admin tooling, while mobile-only display state should not pollute shared domain contracts.

**Alternatives considered**:

- All types inside mobile app: rejected because domain types are expected to be reused.
- Full domain model implementation now: rejected because business logic is deferred.

## Decision: Manual validation first

**Decision**: Validate the MVP through typecheck and quickstart manual flows before adding automated UI tests.

**Rationale**: Screen names and flows are still being shaped. Manual validation is enough to verify mock UI acceptance criteria without prematurely locking test selectors.

**Alternatives considered**:

- Full automated E2E test suite now: rejected because it increases setup cost before UI structure stabilizes.

