-- Break recursive RLS checks between orders and assignments.
-- Direct PostgREST inserts with `select=...` evaluate SELECT policies after INSERT;
-- the previous cross-table policy pair could recurse and surface as HTTP 500.

create or replace function public.is_current_customer_order(target_order_id uuid)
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

create or replace function public.is_current_driver_assigned_to_order(target_order_id uuid)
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

drop policy if exists orders_read_authorized on public.orders;
create policy orders_read_authorized
on public.orders
for select
to authenticated
using (
  public.is_admin()
  or customer_id = public.current_customer_profile_id()
  or public.is_current_driver_assigned_to_order(orders.id)
);

drop policy if exists assignments_read_authorized on public.assignments;
create policy assignments_read_authorized
on public.assignments
for select
to authenticated
using (
  public.is_admin()
  or driver_id = public.current_driver_profile_id()
  or public.is_current_customer_order(assignments.order_id)
);

drop policy if exists payment_reviews_customer_insert_evidence on public.payment_reviews;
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
