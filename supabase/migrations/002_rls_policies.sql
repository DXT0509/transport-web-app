-- Row level security helpers and policies for backend auth integration.

create function public.current_app_user_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.app_users
  where auth_user_id = auth.uid()
    and is_active = true
  limit 1
$$;

create function public.current_app_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.app_users
  where id = public.current_app_user_id()
  limit 1
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_app_user_role() = 'ADMIN'
$$;

create function public.is_customer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_app_user_role() = 'CUSTOMER'
$$;

create function public.is_driver()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_app_user_role() = 'DRIVER'
$$;

create function public.current_customer_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.customer_profiles
  where user_id = public.current_app_user_id()
  limit 1
$$;

create function public.current_driver_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.driver_profiles
  where user_id = public.current_app_user_id()
    and is_active = true
  limit 1
$$;

create function public.can_read_order(target_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    public.is_admin()
    or exists (
      select 1
      from public.orders o
      where o.id = target_order_id
        and o.customer_id = public.current_customer_profile_id()
    )
    or exists (
      select 1
      from public.assignments a
      where a.order_id = target_order_id
        and a.driver_id = public.current_driver_profile_id()
    ),
    false
  )
$$;

create function public.is_current_customer_order(target_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.orders o
    where o.id = target_order_id
      and o.customer_id = public.current_customer_profile_id()
  )
$$;

create function public.is_current_driver_assigned_to_order(target_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.assignments a
    where a.order_id = target_order_id
      and a.driver_id = public.current_driver_profile_id()
  )
$$;

alter table public.app_users enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.driver_profiles enable row level security;
alter table public.orders enable row level security;
alter table public.assignments enable row level security;
alter table public.order_status_events enable row level security;
alter table public.payment_reviews enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update on public.app_users to authenticated;
grant select, insert, update on public.customer_profiles to authenticated;
grant select, insert, update on public.driver_profiles to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert, update on public.assignments to authenticated;
grant select, insert on public.order_status_events to authenticated;
grant select, insert, update on public.payment_reviews to authenticated;

create policy app_users_read_self_or_admin
on public.app_users
for select
to authenticated
using (id = public.current_app_user_id() or public.is_admin());

create policy app_users_admin_insert
on public.app_users
for insert
to authenticated
with check (public.is_admin());

create policy app_users_admin_update
on public.app_users
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy customer_profiles_read_self_or_admin
on public.customer_profiles
for select
to authenticated
using (user_id = public.current_app_user_id() or public.is_admin());

create policy customer_profiles_admin_insert
on public.customer_profiles
for insert
to authenticated
with check (public.is_admin());

create policy customer_profiles_admin_update
on public.customer_profiles
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy driver_profiles_read_authorized
on public.driver_profiles
for select
to authenticated
using (
  user_id = public.current_app_user_id()
  or public.is_admin()
);

create policy driver_profiles_admin_insert
on public.driver_profiles
for insert
to authenticated
with check (public.is_admin());

create policy driver_profiles_admin_update
on public.driver_profiles
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy orders_read_authorized
on public.orders
for select
to authenticated
using (
  public.is_admin()
  or customer_id = public.current_customer_profile_id()
  or public.is_current_driver_assigned_to_order(orders.id)
);

create policy orders_customer_insert_own
on public.orders
for insert
to authenticated
with check (
  public.is_customer()
  and customer_id = public.current_customer_profile_id()
);

create policy orders_admin_update
on public.orders
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy assignments_read_authorized
on public.assignments
for select
to authenticated
using (
  public.is_admin()
  or driver_id = public.current_driver_profile_id()
  or public.is_current_customer_order(assignments.order_id)
);

create policy assignments_admin_insert
on public.assignments
for insert
to authenticated
with check (
  public.is_admin()
  and assigned_by_user_id = public.current_app_user_id()
);

create policy assignments_admin_update
on public.assignments
for update
to authenticated
using (public.is_admin())
with check (
  public.is_admin()
  and assigned_by_user_id = public.current_app_user_id()
);

create policy order_status_events_read_authorized
on public.order_status_events
for select
to authenticated
using (public.can_read_order(order_id));

create policy payment_reviews_read_authorized
on public.payment_reviews
for select
to authenticated
using (public.can_read_order(order_id));

create policy payment_reviews_customer_insert_evidence
on public.payment_reviews
for insert
to authenticated
with check (
  status = 'PENDING_REVIEW'
  and reviewed_by_user_id is null
  and reviewed_at is null
  and public.is_current_customer_order(payment_reviews.order_id)
);

create policy payment_reviews_admin_insert
on public.payment_reviews
for insert
to authenticated
with check (
  public.is_admin()
  and (
    reviewed_by_user_id is null
    or reviewed_by_user_id = public.current_app_user_id()
  )
);

create policy payment_reviews_admin_update
on public.payment_reviews
for update
to authenticated
using (public.is_admin())
with check (
  public.is_admin()
  and (
    reviewed_by_user_id is null
    or reviewed_by_user_id = public.current_app_user_id()
  )
);
