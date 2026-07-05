# Implementation Plan: Mobile MVP

**Branch**: `001-mobile-mvp` | **Date**: 2026-07-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-mobile-mvp/spec.md`

## Summary

Build one Expo React Native mobile app for the MVP roles `CUSTOMER`, `DRIVER`, and `ADMIN`. The first implementation increment prioritizes mock UI, static mock data, role switching, screen navigation, and acceptance-demo flows. Backend integration, persistent business logic, secrets, payment provider integrations, and production authentication are intentionally deferred.

## Technical Context

**Language/Version**: TypeScript 5.x with React 19.1 and React Native 0.81 via Expo 54.

**Primary Dependencies**: Expo, React Native, `react-native-safe-area-context`, shared TypeScript types from `packages/shared`.

**Storage**: Mock in-memory fixtures only for MVP UI planning; no persistent app storage and no backend database usage in this phase.

**Testing**: TypeScript typecheck as baseline validation. Manual Expo validation through Android/iOS/web dev targets. Automated UI tests are deferred until navigation and screens stabilize.

**Target Platform**: Android and iOS mobile app first. Expo web may be used as a convenience preview but is not the MVP product target.

**Project Type**: Monorepo with a single mobile app and shared package.

**Performance Goals**: Role home screens should become usable within 2 seconds after app load in a local development build; mock list screens should remain responsive with at least 50 mock orders.

**Constraints**: No backend connection in this phase, no secrets, no production auth, no payment provider integration, no business logic beyond mock UI state needed to demonstrate flows.

**Scale/Scope**: Approximately 15-20 mobile screens covering shared, customer, driver, and admin flows from the spec.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The current constitution file contains placeholders only and defines no enforceable project-specific gates. This plan follows the user's explicit constraints:

- One Expo React Native app only.
- Mock UI first.
- No backend integration during this implementation plan.
- No secrets.
- No business logic beyond static/mock interaction scaffolding.

Gate status: PASS.

## Project Structure

### Documentation (this feature)

```text
specs/001-mobile-mvp/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-flow-contract.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
apps/
└── mobile/
    ├── App.tsx
    ├── index.ts
    ├── app.json
    ├── metro.config.js
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── app/
        │   ├── AppShell.tsx
        │   └── navigationTypes.ts
        ├── components/
        │   ├── cards/
        │   ├── feedback/
        │   ├── forms/
        │   ├── layout/
        │   └── status/
        ├── features/
        │   ├── admin/
        │   │   ├── screens/
        │   │   └── components/
        │   ├── customer/
        │   │   ├── screens/
        │   │   └── components/
        │   ├── driver/
        │   │   ├── screens/
        │   │   └── components/
        │   └── shared/
        │       ├── screens/
        │       └── components/
        ├── fixtures/
        │   ├── mockOrders.ts
        │   ├── mockUsers.ts
        │   └── mockNotifications.ts
        ├── theme/
        │   ├── colors.ts
        │   ├── spacing.ts
        │   └── typography.ts
        └── types/
            └── mobile.ts

packages/
└── shared/
    └── src/
        └── index.ts

prisma/
└── schema.prisma
```

**Structure Decision**: Keep the MVP as one Expo app under `apps/mobile`. Use `src/features/{customer,driver,admin}` to keep role-specific screens independent, `src/features/shared` for cross-role screens, `src/components` for reusable UI primitives, and `src/fixtures` for mock data. Shared domain types that are not UI-specific remain in `packages/shared`.

## Implementation Phases

### Phase 0: Planning Artifacts

Define UI-first architecture, mock data contracts, role boundaries, and manual validation flows without implementing UI.

### Phase 1: Mobile App Foundation

Create the app source structure, design tokens, reusable layout primitives, and a mock role/session selector. Keep existing Expo entrypoint stable.

### Phase 2: Mock Data And Types

Define shared MVP types, mobile-only view models, order status constants, sample users, sample drivers, sample orders, sample payment states, and sample notifications.

### Phase 3: Shared Navigation Shell

Create mock navigation state and shared screens: launch/session check, sign in/role switcher, role home routing, notifications, and profile.

### Phase 4: CUSTOMER Mock UI

Build customer home, create order, order review, order detail, and order history using fixtures. Submission may append or preview local mock state only; no backend persistence.

### Phase 5: ADMIN Mock UI

Build admin dashboard, order list/filter UI, order detail, assign driver UI, QR payment review UI, and driver list using fixtures. Assignment/payment actions may update local mock state only.

### Phase 6: DRIVER Mock UI

Build driver home, assigned order detail, status update confirmation, and driver history using fixtures. Status actions may update local mock state only.

### Phase 7: Cross-Role Demo And Polish

Ensure a demo path exists for one customer, one admin, one driver, one delivery order, and one passenger movement order. Refine empty/loading/error mock states, accessibility labels, and README/quickstart instructions.

## Complexity Tracking

No constitution violations or complexity exceptions are required.

