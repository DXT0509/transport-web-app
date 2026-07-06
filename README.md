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
supabase/       Backend migrations, seed planning, and validation notes
```

## Mobile App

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

The normal app path uses Supabase Auth and backend-backed role flows. The
mock role fallback is development-only and appears only when
`EXPO_PUBLIC_ENABLE_MOCK_ROLE_FALLBACK=true` is set in a development build.

## Backend Auth Integration

Backend integration planning and validation guidance lives in
`specs/002-backend-auth-integration/`. Use
`specs/002-backend-auth-integration/quickstart.md` as the role-flow validation
guide.

Supabase project files are scaffolded under:

```text
supabase/
  migrations/   SQL migrations for schema, RLS, and backend operations
  seed.sql      Demo auth users, profiles, orders, assignments, and reviews
  tests/        Backend/RLS validation cases
```

Mobile Supabase values are documented in `.env.example` using Expo public
variables:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANDROID_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_DATA_SOURCE_MODE=hybrid
EXPO_PUBLIC_ENABLE_MOCK_ROLE_FALLBACK=false
```

Do not commit real Supabase credentials. `EXPO_PUBLIC_DATA_SOURCE_MODE` accepts
`hybrid`, `backend`, or `fixture`; the default hybrid configuration routes all
completed role flows to the backend while preserving explicit fixture fallback
for local development.

Apply migrations in order, then load `supabase/seed.sql`. The local seed
personas are:

- `CUSTOMER`: `dxt@gmail.com`
- `DRIVER`: `dxt1@gmail.com`
- `ADMIN`: `dxt2@gmail.com`

## Validation

Run the baseline typecheck from the repository root:

```bash
npm run typecheck
```

On Windows PowerShell, use `npm.cmd run typecheck` if script execution policy
blocks `npm.ps1`.

Backend validation commands:

```bash
node supabase/tests/run_rls_denials.mjs
node supabase/tests/run_quickstart_backend_flows.mjs
```

These scripts use the local seed personas and create validation-only local
orders/reviews as needed. Reset and reseed the local Supabase database when you
want a clean demo dataset.

Latest local validation on 2026-07-06:

- `npm.cmd run typecheck`: PASS for `@transport/mobile` and `@transport/shared`.
- `node supabase/tests/run_rls_denials.mjs`: PASS for RLS-001 through RLS-023.
- `node supabase/tests/run_quickstart_backend_flows.mjs`: PASS for quickstart flows 1 through 7 at the backend/API layer.
- Contracts in `specs/002-backend-auth-integration/contracts/` were reviewed against the implemented behavior; no approved scope change required contract edits.
- Mobile UI quickstart navigation should still be smoke-tested manually in Expo because the automated validation exercises Supabase/auth/API behavior, not device rendering.
