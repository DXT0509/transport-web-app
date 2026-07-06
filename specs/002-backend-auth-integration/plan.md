# Implementation Plan: Backend Auth Integration

**Branch**: `002-backend-auth-integration` | **Date**: 2026-07-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-backend-auth-integration/spec.md`

## Summary

Integrate the existing Expo mobile MVP with Supabase Auth and Supabase Postgres so authenticated users are routed by trusted roles and role flows gradually move from fixture data to backend data. The plan preserves the existing mock UI structure, adds backend schema and RLS planning for operational entities, and keeps QR payment as manual admin review with no payment gateway.

## Technical Context

**Language/Version**: TypeScript 5.x with React 19.1 and React Native 0.81 via Expo 54.

**Primary Dependencies**: Expo mobile app, shared TypeScript package, Supabase client for mobile auth/data access, Supabase Postgres, project test/typecheck scripts.

**Storage**: Supabase Postgres for app data. Supabase Auth for identities and sessions. Payment evidence stored as metadata/reference only during this feature unless storage upload is explicitly added later.

**Testing**: TypeScript typecheck, targeted data access tests or SQL policy checks for RLS, manual mobile validation using seeded customer/driver/admin accounts.

**Target Platform**: Android and iOS mobile app first. Expo web can remain a convenience preview, but mobile behavior is the target.

**Project Type**: Monorepo with one mobile app, one shared package, and backend schema/policy artifacts.

**Performance Goals**: Role home screens should become usable within 3 seconds after authenticated app launch under normal development network conditions; admin order lists should remain usable with at least 100 seeded orders.

**Constraints**: Keep existing mock UI structure, allow gradual fixture-to-backend migration, enforce RLS, no payment gateway, no automated QR reconciliation, no new web admin app, no code implementation in this planning step.

**Scale/Scope**: Backend integration for 3 roles, 6 primary data areas, and 6 user stories across existing mobile screens.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The current constitution file contains placeholders only and defines no enforceable project-specific gates. This plan follows the explicit feature constraints:

- Real authentication through Supabase Auth.
- Backend schema and RLS are planned before implementation.
- Existing mobile UI structure is preserved.
- Mock data is replaced incrementally.
- QR payment remains manual admin review.
- No payment gateway work.

Gate status: PASS.

## Project Structure

### Documentation (this feature)

```text
specs/002-backend-auth-integration/
|-- spec.md
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   |-- backend-contract.md
|   |-- rls-policy-contract.md
|   `-- migration-contract.md
|-- checklists/
|   `-- requirements.md
`-- tasks.md
```

### Source Code (repository root)

```text
apps/
`-- mobile/
    |-- App.tsx
    |-- app.json
    |-- package.json
    |-- src/
    |   |-- app/
    |   |-- components/
    |   |-- features/
    |   |   |-- admin/
    |   |   |-- customer/
    |   |   |-- driver/
    |   |   `-- shared/
    |   |-- fixtures/
    |   |-- services/
    |   |   |-- auth/
    |   |   |-- backend/
    |   |   `-- data/
    |   `-- types/
packages/
`-- shared/
    `-- src/
        `-- index.ts
supabase/
|-- migrations/
|-- seed.sql
`-- tests/
prisma/
`-- schema.prisma
```

**Structure Decision**: Keep the existing Expo mobile feature folders and introduce service/data boundaries beneath `apps/mobile/src/services/` during implementation so screens can keep their shape. Add Supabase schema, seed, and policy artifacts under `supabase/`. Keep shared domain enums and DTO-style types in `packages/shared`. Existing Prisma files should not drive this feature unless the implementation phase explicitly chooses Prisma for auxiliary generation; Supabase migrations and policies are the source of truth for RLS.

## Implementation Phases

### Phase 0: Planning Artifacts

Finalize backend contracts, RLS policy expectations, data model, migration strategy, and validation quickstart before coding.

### Phase 1: Supabase Project And Environment Foundation

Prepare local/project Supabase configuration, environment variable documentation, seed account plan, and mobile dependency plan. No production secrets are committed.

### Phase 2: Schema, Types, And RLS Foundation

Create database enums, tables, indexes, constraints, triggers or controlled operations, seed data, and RLS policies for users, drivers, orders, assignments, status history, and payment review.

### Phase 3: Authenticated Session Integration

Replace mock role selection with real sign-in/session handling while preserving the role home routing structure and adding safe sign-out/session error states.

### Phase 4: CUSTOMER Backend Data

Switch customer order creation, active orders, order detail, and order history from fixtures to backend data while keeping current screens.

### Phase 5: ADMIN Backend Data

Switch admin dashboard, order list/detail, driver assignment, reassignment, and QR payment review to backend data and protected operations.

### Phase 6: DRIVER Backend Data

Switch driver assigned orders, order detail, status update confirmation, and history to backend data and protected status transitions.

### Phase 7: Gradual Migration Cleanup And Validation

Remove fixture usage from completed backend flows, preserve any explicitly designated demo fixtures, validate RLS denial cases, document remaining mock-backed areas, and run full quickstart validation.

## Complexity Tracking

No constitution violations or complexity exceptions are required.

## Post-Design Constitution Check

The Phase 1 design keeps the required security boundary, preserves current UI structure, and excludes payment gateway work. Gate status remains PASS.
