# Auth Session Validation Cases

These cases validate Phase 3 authenticated role sessions without migrating customer, admin, or driver order data.

- [ ] Signed-out app launch shows the sign-in screen and does not render role homes.
- [ ] Missing `EXPO_PUBLIC_SUPABASE_URL` or `EXPO_PUBLIC_SUPABASE_ANON_KEY` blocks real sign-in with a configuration error and does not use any secret/service key.
- [ ] Valid seeded `CUSTOMER` credentials create a Supabase session, load the matching active `app_users` row, and route to Customer Home.
- [ ] Valid seeded `DRIVER` credentials create a Supabase session, load the matching active `app_users` row and active driver profile, and route to Driver Home.
- [ ] Valid seeded `ADMIN` credentials create a Supabase session, load the matching active `app_users` row, and route to Admin Dashboard.
- [ ] A Supabase Auth user with no `app_users` row signs in successfully at Auth level but remains blocked from protected screens with a missing app profile message.
- [ ] An inactive `app_users.is_active = false` profile signs in successfully at Auth level but remains blocked from protected screens with an inactive profile message.
- [ ] A `CUSTOMER` app user without a customer profile remains blocked from protected customer screens.
- [ ] A `DRIVER` app user without an active driver profile remains blocked from protected driver screens.
- [ ] Sign-out clears the Supabase session, clears local navigation state, and returns to sign-in.
- [ ] Expired or externally cleared sessions return to sign-in before protected role screens render.
- [ ] Dev-only mock role fallback, when explicitly enabled for development, routes through fixture data and is visibly separate from real sign-in.
