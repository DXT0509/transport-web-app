-- Controlled backend operations for multi-row role-sensitive changes.

create function public.assign_driver(
  p_order_id uuid,
  p_driver_id uuid,
  p_expected_version integer,
  p_reason text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_id uuid := public.current_app_user_id();
  existing_order public.orders%rowtype;
  updated_order public.orders%rowtype;
begin
  if not public.is_admin() then
    raise exception 'only active ADMIN users can assign drivers';
  end if;

  select * into existing_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'order not found';
  end if;

  if existing_order.version <> p_expected_version then
    raise exception 'stale order version';
  end if;

  if existing_order.status not in ('SUBMITTED', 'ASSIGNED', 'ACCEPTED', 'EN_ROUTE_TO_PICKUP', 'PICKED_UP', 'EN_ROUTE_TO_DESTINATION') then
    raise exception 'order is not assignment eligible';
  end if;

  if not exists (
    select 1
    from public.driver_profiles dp
    join public.app_users au on au.id = dp.user_id
    where dp.id = p_driver_id
      and dp.is_active = true
      and dp.availability = 'AVAILABLE'
      and au.is_active = true
      and au.role = 'DRIVER'
  ) then
    raise exception 'driver is not active or eligible';
  end if;

  update public.assignments
  set status = 'INACTIVE',
      ended_at = now(),
      reason = coalesce(p_reason, reason)
  where order_id = p_order_id
    and status = 'ACTIVE';

  insert into public.assignments (order_id, driver_id, assigned_by_user_id, status, reason)
  values (p_order_id, p_driver_id, actor_id, 'ACTIVE', p_reason);

  update public.orders
  set status = 'ASSIGNED',
      version = version + 1
  where id = p_order_id
  returning * into updated_order;

  if existing_order.status <> 'ASSIGNED' then
    insert into public.order_status_events (
      order_id,
      previous_status,
      new_status,
      actor_user_id,
      actor_role,
      note
    )
    values (
      p_order_id,
      existing_order.status,
      'ASSIGNED',
      actor_id,
      'ADMIN',
      coalesce(p_reason, 'Driver assigned')
    );
  end if;

  return updated_order;
end;
$$;

create function public.update_driver_status(
  p_order_id uuid,
  p_new_status public.order_status,
  p_expected_version integer,
  p_note text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_id uuid := public.current_app_user_id();
  driver_profile_id uuid := public.current_driver_profile_id();
  existing_order public.orders%rowtype;
  updated_order public.orders%rowtype;
begin
  if not public.is_driver() then
    raise exception 'only active DRIVER users can update driver status';
  end if;

  select * into existing_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'order not found';
  end if;

  if existing_order.version <> p_expected_version then
    raise exception 'stale order version';
  end if;

  if not exists (
    select 1
    from public.assignments a
    where a.order_id = p_order_id
      and a.driver_id = driver_profile_id
      and a.status = 'ACTIVE'
  ) then
    raise exception 'driver is not actively assigned to this order';
  end if;

  if not (
    (existing_order.status = 'ASSIGNED' and p_new_status = 'ACCEPTED')
    or (existing_order.status = 'ACCEPTED' and p_new_status = 'EN_ROUTE_TO_PICKUP')
    or (existing_order.status = 'EN_ROUTE_TO_PICKUP' and p_new_status = 'PICKED_UP')
    or (existing_order.status = 'PICKED_UP' and p_new_status = 'EN_ROUTE_TO_DESTINATION')
    or (existing_order.status = 'EN_ROUTE_TO_DESTINATION' and p_new_status = 'COMPLETED')
  ) then
    raise exception 'driver status transition is not allowed';
  end if;

  update public.orders
  set status = p_new_status,
      version = version + 1
  where id = p_order_id
  returning * into updated_order;

  insert into public.order_status_events (
    order_id,
    previous_status,
    new_status,
    actor_user_id,
    actor_role,
    note
  )
  values (
    p_order_id,
    existing_order.status,
    p_new_status,
    actor_id,
    'DRIVER',
    p_note
  );

  return updated_order;
end;
$$;

create function public.review_qr_payment(
  p_order_id uuid,
  p_decision public.payment_status,
  p_expected_version integer,
  p_rejection_reason text default null
)
returns public.payment_reviews
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_id uuid := public.current_app_user_id();
  existing_order public.orders%rowtype;
  review_row public.payment_reviews%rowtype;
begin
  if not public.is_admin() then
    raise exception 'only active ADMIN users can review QR payments';
  end if;

  if p_decision not in ('CONFIRMED', 'REJECTED') then
    raise exception 'payment review decision must be CONFIRMED or REJECTED';
  end if;

  if p_decision = 'REJECTED' and length(btrim(coalesce(p_rejection_reason, ''))) = 0 then
    raise exception 'rejection reason is required';
  end if;

  select * into existing_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'order not found';
  end if;

  if existing_order.version <> p_expected_version then
    raise exception 'stale order version';
  end if;

  select * into review_row
  from public.payment_reviews
  where order_id = p_order_id
    and status = 'PENDING_REVIEW'
  order by created_at desc
  limit 1
  for update;

  if found then
    update public.payment_reviews
    set status = p_decision,
        reviewed_by_user_id = actor_id,
        reviewed_at = now(),
        rejection_reason = case when p_decision = 'REJECTED' then p_rejection_reason else null end
    where id = review_row.id
    returning * into review_row;
  else
    insert into public.payment_reviews (
      order_id,
      evidence_reference,
      status,
      reviewed_by_user_id,
      reviewed_at,
      rejection_reason
    )
    values (
      p_order_id,
      'admin-created-review',
      p_decision,
      actor_id,
      now(),
      case when p_decision = 'REJECTED' then p_rejection_reason else null end
    )
    returning * into review_row;
  end if;

  update public.orders
  set payment_status = p_decision,
      version = version + 1
  where id = p_order_id;

  return review_row;
end;
$$;

grant execute on function public.assign_driver(uuid, uuid, integer, text) to authenticated;
grant execute on function public.update_driver_status(uuid, public.order_status, integer, text) to authenticated;
grant execute on function public.review_qr_payment(uuid, public.payment_status, integer, text) to authenticated;
