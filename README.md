# Transport App

Minimal monorepo for the Transport MVP.

The MVP target is one Expo React Native mobile app with three future roles:

- `CUSTOMER`
- `DRIVER`
- `ADMIN`

## Structure

```text
apps/
  mobile/       Expo React Native app
packages/
  shared/       Shared TypeScript types
prisma/         Root Prisma schema
.specify/       Root product/spec artifacts
legacy/
  web-next/     Archived Next.js scaffold, not part of MVP
```

## Mobile MVP Mock UI

```bash
npm install
npm run mobile:clear
```

Use these shortcuts when you want a specific target:

```bash
npm run mobile
npm run mobile:web
npm run mobile:android
npm run mobile:ios
```

No backend service, production authentication, payment provider, secrets, or database setup is required for the mock UI phase.

## Validation

Run the baseline typecheck:

```bash
npm run typecheck
```

Manual quickstart scenarios are listed in `specs/001-mobile-mvp/quickstart.md`:

- Customer creates one delivery order and one ride order.
- Admin assigns an eligible mock driver to an unassigned submitted order.
- Driver opens an assigned order and confirms the next status update.
- Admin confirms one QR payment and rejects another with a reason.
- Customer and driver views do not show admin payment review controls.
