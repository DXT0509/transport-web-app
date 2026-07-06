-- Backend auth integration schema.
-- Supabase migrations are the source of truth for backend auth data.

create extension if not exists pgcrypto with schema extensions;

create type public.user_role as enum ('CUSTOMER', 'DRIVER', 'ADMIN');
create type public.service_type as enum ('DELIVERY', 'RIDE');
create type public.order_status as enum (
  'DRAFT',
  'SUBMITTED',
  'ASSIGNED',
  'ACCEPTED',
  'EN_ROUTE_TO_PICKUP',
  'PICKED_UP',
  'EN_ROUTE_TO_DESTINATION',
  'COMPLETED',
  'CANCELLED',
  'REJECTED'
);
create type public.payment_status as enum (
  'NOT_SUBMITTED',
  'PENDING_REVIEW',
  'CONFIRMED',
  'REJECTED'
);
create type public.driver_availability as enum ('AVAILABLE', 'BUSY', 'INACTIVE');
create type public.assignment_status as enum ('ACTIVE', 'INACTIVE');

create table public.app_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  phone text,
  role public.user_role not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint app_users_auth_user_id_key unique (auth_user_id),
  constraint app_users_display_name_not_blank check (length(btrim(display_name)) > 0)
);

create table public.customer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  default_contact_name text,
  default_contact_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_profiles_user_id_key unique (user_id)
);

create table public.driver_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  availability public.driver_availability not null default 'AVAILABLE',
  vehicle_label text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint driver_profiles_user_id_key unique (user_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customer_profiles(id) on delete restrict,
  service_type public.service_type not null,
  status public.order_status not null default 'SUBMITTED',
  payment_status public.payment_status not null default 'NOT_SUBMITTED',
  pickup_label text,
  pickup_address text not null,
  pickup_contact_name text not null,
  pickup_contact_phone text not null,
  pickup_instructions text,
  destination_label text,
  destination_address text not null,
  destination_contact_name text not null,
  destination_contact_phone text not null,
  destination_instructions text,
  schedule_preference text not null,
  notes text,
  client_request_id text,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_pickup_address_not_blank check (length(btrim(pickup_address)) > 0),
  constraint orders_pickup_contact_name_not_blank check (length(btrim(pickup_contact_name)) > 0),
  constraint orders_pickup_contact_phone_not_blank check (length(btrim(pickup_contact_phone)) > 0),
  constraint orders_destination_address_not_blank check (length(btrim(destination_address)) > 0),
  constraint orders_destination_contact_name_not_blank check (length(btrim(destination_contact_name)) > 0),
  constraint orders_destination_contact_phone_not_blank check (length(btrim(destination_contact_phone)) > 0),
  constraint orders_schedule_preference_not_blank check (length(btrim(schedule_preference)) > 0),
  constraint orders_version_positive check (version > 0),
  constraint orders_client_request_id_not_blank check (
    client_request_id is null or length(btrim(client_request_id)) > 0
  )
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  driver_id uuid not null references public.driver_profiles(id) on delete restrict,
  assigned_by_user_id uuid not null references public.app_users(id) on delete restrict,
  status public.assignment_status not null default 'ACTIVE',
  assigned_at timestamptz not null default now(),
  ended_at timestamptz,
  reason text,
  constraint assignments_inactive_has_ended_at check (
    status = 'ACTIVE' or ended_at is not null
  ),
  constraint assignments_active_has_no_ended_at check (
    status = 'INACTIVE' or ended_at is null
  )
);

create table public.order_status_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  previous_status public.order_status,
  new_status public.order_status not null,
  actor_user_id uuid not null references public.app_users(id) on delete restrict,
  actor_role public.user_role not null,
  note text,
  created_at timestamptz not null default now(),
  constraint order_status_events_status_changed check (
    previous_status is null or previous_status <> new_status
  )
);

create table public.payment_reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  evidence_reference text not null,
  status public.payment_status not null default 'PENDING_REVIEW',
  reviewed_by_user_id uuid references public.app_users(id) on delete restrict,
  reviewed_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payment_reviews_evidence_reference_not_blank check (length(btrim(evidence_reference)) > 0),
  constraint payment_reviews_allowed_status check (status in ('PENDING_REVIEW', 'CONFIRMED', 'REJECTED')),
  constraint payment_reviews_rejection_reason_required check (
    status <> 'REJECTED' or length(btrim(coalesce(rejection_reason, ''))) > 0
  ),
  constraint payment_reviews_review_metadata_required check (
    status = 'PENDING_REVIEW' or (reviewed_by_user_id is not null and reviewed_at is not null)
  )
);

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger app_users_set_updated_at
before update on public.app_users
for each row execute function public.set_updated_at();

create trigger customer_profiles_set_updated_at
before update on public.customer_profiles
for each row execute function public.set_updated_at();

create trigger driver_profiles_set_updated_at
before update on public.driver_profiles
for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create trigger payment_reviews_set_updated_at
before update on public.payment_reviews
for each row execute function public.set_updated_at();

create function public.enforce_profile_role()
returns trigger
language plpgsql
as $$
declare
  linked_role public.user_role;
begin
  select role into linked_role
  from public.app_users
  where id = new.user_id;

  if tg_table_name = 'customer_profiles' and linked_role <> 'CUSTOMER' then
    raise exception 'customer profile requires CUSTOMER app user';
  end if;

  if tg_table_name = 'driver_profiles' and linked_role <> 'DRIVER' then
    raise exception 'driver profile requires DRIVER app user';
  end if;

  return new;
end;
$$;

create trigger customer_profiles_enforce_role
before insert or update of user_id on public.customer_profiles
for each row execute function public.enforce_profile_role();

create trigger driver_profiles_enforce_role
before insert or update of user_id on public.driver_profiles
for each row execute function public.enforce_profile_role();

create function public.enforce_admin_assignment_actor()
returns trigger
language plpgsql
as $$
declare
  actor_role public.user_role;
begin
  select role into actor_role
  from public.app_users
  where id = new.assigned_by_user_id and is_active = true;

  if actor_role <> 'ADMIN' then
    raise exception 'assignment actor must be an active ADMIN';
  end if;

  return new;
end;
$$;

create trigger assignments_enforce_admin_actor
before insert or update of assigned_by_user_id on public.assignments
for each row execute function public.enforce_admin_assignment_actor();

create unique index assignments_one_active_per_order_idx
  on public.assignments(order_id)
  where status = 'ACTIVE';

create unique index orders_customer_client_request_id_idx
  on public.orders(customer_id, client_request_id)
  where client_request_id is not null;

create index app_users_auth_role_active_idx
  on public.app_users(auth_user_id, role, is_active);

create index customer_profiles_user_id_idx
  on public.customer_profiles(user_id);

create index driver_profiles_user_id_availability_idx
  on public.driver_profiles(user_id, availability, is_active);

create index orders_customer_status_created_idx
  on public.orders(customer_id, status, created_at desc);

create index orders_status_service_payment_created_idx
  on public.orders(status, service_type, payment_status, created_at desc);

create index orders_payment_status_created_idx
  on public.orders(payment_status, created_at desc);

create index assignments_driver_status_order_idx
  on public.assignments(driver_id, status, order_id);

create index assignments_order_driver_status_idx
  on public.assignments(order_id, driver_id, status);

create index order_status_events_order_created_idx
  on public.order_status_events(order_id, created_at desc);

create index payment_reviews_order_status_created_idx
  on public.payment_reviews(order_id, status, created_at desc);
