-- Backend auth integration demo seed.
-- Local demo credentials only; do not reuse these placeholder emails/passwords
-- for production or shared environments.

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    '8d210759-76ac-476b-9e1a-78ad54b8ddb7',
    'authenticated',
    'authenticated',
    'dxt@gmail.com',
    crypt('123456', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Seed Customer"}'::jsonb,
    now(),
    now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '2ec4985e-6219-4391-8321-62184aaf1308',
    'authenticated',
    'authenticated',
    'dxt1@gmail.com',
    crypt('123456', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Seed Driver"}'::jsonb,
    now(),
    now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'b6d161cc-5047-4da9-9b3d-03a94fe927c7',
    'authenticated',
    'authenticated',
    'dxt2@gmail.com',
    crypt('123456', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Seed Admin"}'::jsonb,
    now(),
    now()
  )
on conflict (id) do update
set instance_id = excluded.instance_id,
    aud = excluded.aud,
    role = excluded.role,
    email = excluded.email,
    encrypted_password = excluded.encrypted_password,
    email_confirmed_at = excluded.email_confirmed_at,
    raw_app_meta_data = excluded.raw_app_meta_data,
    raw_user_meta_data = excluded.raw_user_meta_data,
    updated_at = now();

insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
values
  (
    '90000000-0000-4000-8000-000000000101',
    '8d210759-76ac-476b-9e1a-78ad54b8ddb7',
    '8d210759-76ac-476b-9e1a-78ad54b8ddb7',
    '{"sub":"8d210759-76ac-476b-9e1a-78ad54b8ddb7","email":"dxt@gmail.com","email_verified":true,"phone_verified":false}'::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    '90000000-0000-4000-8000-000000000102',
    '2ec4985e-6219-4391-8321-62184aaf1308',
    '2ec4985e-6219-4391-8321-62184aaf1308',
    '{"sub":"2ec4985e-6219-4391-8321-62184aaf1308","email":"dxt1@gmail.com","email_verified":true,"phone_verified":false}'::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    '90000000-0000-4000-8000-000000000103',
    'b6d161cc-5047-4da9-9b3d-03a94fe927c7',
    'b6d161cc-5047-4da9-9b3d-03a94fe927c7',
    '{"sub":"b6d161cc-5047-4da9-9b3d-03a94fe927c7","email":"dxt2@gmail.com","email_verified":true,"phone_verified":false}'::jsonb,
    'email',
    now(),
    now(),
    now()
  )
on conflict (provider, provider_id) do update
set user_id = excluded.user_id,
    identity_data = excluded.identity_data,
    updated_at = now();

-- Seed account matrix:
-- | Role     | Auth user ID                         | Email                      | Purpose                                  |
-- | CUSTOMER | 8d210759-76ac-476b-9e1a-78ad54b8ddb7 | dxt@gmail.com              | Validate owned customer orders          |
-- | DRIVER   | 2ec4985e-6219-4391-8321-62184aaf1308 | dxt1@gmail.com             | Validate assignment and status updates  |
-- | ADMIN    | b6d161cc-5047-4da9-9b3d-03a94fe927c7 | dxt2@gmail.com             | Validate assignment and payment review  |

insert into public.app_users (
  id,
  auth_user_id,
  display_name,
  phone,
  role,
  is_active
)
values
  (
    '10000000-0000-4000-8000-000000000101',
    '8d210759-76ac-476b-9e1a-78ad54b8ddb7',
    'Seed Customer',
    '+1555000101',
    'CUSTOMER',
    true
  ),
  (
    '10000000-0000-4000-8000-000000000102',
    '2ec4985e-6219-4391-8321-62184aaf1308',
    'Seed Driver',
    '+1555000102',
    'DRIVER',
    true
  ),
  (
    '10000000-0000-4000-8000-000000000103',
    'b6d161cc-5047-4da9-9b3d-03a94fe927c7',
    'Seed Admin',
    '+1555000103',
    'ADMIN',
    true
  )
on conflict (id) do update
set auth_user_id = excluded.auth_user_id,
    display_name = excluded.display_name,
    phone = excluded.phone,
    role = excluded.role,
    is_active = excluded.is_active;

insert into public.customer_profiles (
  id,
  user_id,
  default_contact_name,
  default_contact_phone
)
values (
  '20000000-0000-4000-8000-000000000101',
  '10000000-0000-4000-8000-000000000101',
  'Seed Customer',
  '+1555000101'
)
on conflict (id) do update
set default_contact_name = excluded.default_contact_name,
    default_contact_phone = excluded.default_contact_phone;

insert into public.driver_profiles (
  id,
  user_id,
  availability,
  vehicle_label,
  is_active
)
values (
  '30000000-0000-4000-8000-000000000102',
  '10000000-0000-4000-8000-000000000102',
  'AVAILABLE',
  'Seed Van 01',
  true
)
on conflict (id) do update
set availability = excluded.availability,
    vehicle_label = excluded.vehicle_label,
    is_active = excluded.is_active;

insert into public.orders (
  id,
  customer_id,
  service_type,
  status,
  payment_status,
  pickup_label,
  pickup_address,
  pickup_contact_name,
  pickup_contact_phone,
  destination_label,
  destination_address,
  destination_contact_name,
  destination_contact_phone,
  schedule_preference,
  notes,
  client_request_id,
  version
)
values
  (
    '40000000-0000-4000-8000-000000000201',
    '20000000-0000-4000-8000-000000000101',
    'DELIVERY',
    'ASSIGNED',
    'PENDING_REVIEW',
    'Warehouse',
    '100 Seed Warehouse Road',
    'Seed Pickup',
    '+1555000201',
    'Customer Home',
    '200 Seed Home Avenue',
    'Seed Dropoff',
    '+1555000202',
    'ASAP',
    'Demo assigned delivery order',
    'seed-delivery-001',
    2
  ),
  (
    '40000000-0000-4000-8000-000000000202',
    '20000000-0000-4000-8000-000000000101',
    'RIDE',
    'SUBMITTED',
    'NOT_SUBMITTED',
    'Office',
    '300 Seed Office Plaza',
    'Seed Rider',
    '+1555000203',
    'Airport',
    '400 Seed Airport Drive',
    'Seed Rider',
    '+1555000203',
    'Tomorrow morning',
    'Demo unassigned ride order',
    'seed-ride-001',
    1
  )
on conflict (id) do update
set status = excluded.status,
    payment_status = excluded.payment_status,
    notes = excluded.notes,
    version = excluded.version;

insert into public.assignments (
  id,
  order_id,
  driver_id,
  assigned_by_user_id,
  status,
  assigned_at,
  reason
)
values (
  '50000000-0000-4000-8000-000000000201',
  '40000000-0000-4000-8000-000000000201',
  '30000000-0000-4000-8000-000000000102',
  '10000000-0000-4000-8000-000000000103',
  'ACTIVE',
  now(),
  'Seed assignment for validation'
)
on conflict (id) do update
set status = excluded.status,
    ended_at = null,
    reason = excluded.reason;

insert into public.order_status_events (
  id,
  order_id,
  previous_status,
  new_status,
  actor_user_id,
  actor_role,
  note
)
values
  (
    '60000000-0000-4000-8000-000000000201',
    '40000000-0000-4000-8000-000000000201',
    null,
    'SUBMITTED',
    '10000000-0000-4000-8000-000000000101',
    'CUSTOMER',
    'Seed order submitted'
  ),
  (
    '60000000-0000-4000-8000-000000000202',
    '40000000-0000-4000-8000-000000000201',
    'SUBMITTED',
    'ASSIGNED',
    '10000000-0000-4000-8000-000000000103',
    'ADMIN',
    'Seed driver assigned'
  ),
  (
    '60000000-0000-4000-8000-000000000203',
    '40000000-0000-4000-8000-000000000202',
    null,
    'SUBMITTED',
    '10000000-0000-4000-8000-000000000101',
    'CUSTOMER',
    'Seed ride submitted'
  )
on conflict (id) do nothing;

insert into public.payment_reviews (
  id,
  order_id,
  evidence_reference,
  status
)
values (
  '70000000-0000-4000-8000-000000000201',
  '40000000-0000-4000-8000-000000000201',
  'seed/payment-evidence/demo-qr-reference.jpg',
  'PENDING_REVIEW'
)
on conflict (id) do update
set evidence_reference = excluded.evidence_reference,
    status = excluded.status,
    reviewed_by_user_id = null,
    reviewed_at = null,
    rejection_reason = null;
