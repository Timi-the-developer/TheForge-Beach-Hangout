-- =====================================================================
-- The Forge Beach Hangout — database setup
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run once on a fresh project.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------
create type registration_category as enum ('general', 'vip');
create type registration_status as enum (
  'awaiting_payment', 'pending_verification', 'confirmed', 'rejected', 'cancelled'
);
create type payment_method as enum ('bank_transfer', 'paystack');
create type submission_status as enum ('submitted', 'confirmed', 'rejected');
create type admin_role as enum ('admin', 'checkin');
create type email_delivery_status as enum ('pending', 'sent', 'failed');
create type checkin_result as enum ('valid', 'already_checked_in', 'invalid');

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
-- Random code from an alphabet without look-alike characters (no 0/O, 1/I).
create or replace function random_code(len int) returns text
language plpgsql volatile as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea := gen_random_bytes(len);
  result text := '';
begin
  for i in 0 .. len - 1 loop
    result := result || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
  end loop;
  return result;
end $$;

-- Long unguessable token, URL-safe.
create or replace function random_token() returns text
language sql volatile as $$
  select translate(encode(gen_random_bytes(24), 'base64'), '+/=', '-_');
$$;

create or replace function touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Settings (exactly one row)
-- ---------------------------------------------------------------------
create table event_settings (
  id                     boolean primary key default true check (id),
  general_price_kobo     integer not null default 500000  check (general_price_kobo > 0),
  child_price_kobo       integer not null default 200000  check (child_price_kobo >= 0),
  vip_table_price_kobo   integer not null default 5000000 check (vip_table_price_kobo > 0),
  max_children           integer not null default 5 check (max_children between 0 and 20),
  max_vip_tables         integer not null default 5 check (max_vip_tables between 1 and 20),
  vip_table_capacity     integer check (vip_table_capacity > 0),          -- people per table (optional)
  vip_tables_available   integer check (vip_tables_available >= 0),       -- total limit (optional)
  registration_open      boolean not null default true,
  registration_closes_at timestamptz default '2026-12-19 18:00:00+01',
  bank_name              text not null default 'OPay',
  account_number         text not null default '8103323601',
  account_name           text not null default 'Akpan Etimbuk Saviour',
  updated_at             timestamptz not null default now()
);
insert into event_settings default values;
create trigger event_settings_touch before update on event_settings
  for each row execute function touch_updated_at();

-- ---------------------------------------------------------------------
-- Groups
-- ---------------------------------------------------------------------
create table jehovah_groups (
  id         smallint primary key,
  name       text not null unique,
  meaning    text not null,
  colour     text not null
);
insert into jehovah_groups (id, name, meaning, colour) values
  (1, 'Jehovah Jireh',    'The Lord will provide',     '#F5B700'),
  (2, 'Jehovah Rapha',    'The Lord who heals',        '#1FA67A'),
  (3, 'Jehovah Nissi',    'The Lord is my banner',     '#E4572E'),
  (4, 'Jehovah Shalom',   'The Lord is peace',         '#2E86DE'),
  (5, 'Jehovah Shammah',  'The Lord is there',         '#8E44AD'),
  (6, 'Jehovah Tsidkenu', 'The Lord our righteousness','#0F1B3D');

-- ---------------------------------------------------------------------
-- Organisers (linked to Supabase Auth users)
-- ---------------------------------------------------------------------
create table admin_users (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null unique,
  full_name   text not null,
  role        admin_role not null,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Registrations
-- ---------------------------------------------------------------------
create table registrations (
  id                    uuid primary key default gen_random_uuid(),
  category              registration_category not null,
  code                  text not null unique,              -- e.g. FBH-G-7K3QX9 (also the ticket ID)
  status_token          text not null unique default random_token(), -- private status-page link
  idempotency_key       uuid not null unique,              -- stops double submissions
  full_name             text not null check (char_length(btrim(full_name)) between 2 and 120),
  email                 text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  phone                 text not null check (phone ~ '^\+?[0-9]{7,15}$'),
  child_count           integer not null default 0 check (child_count between 0 and 20),
  vip_table_count       integer not null default 0 check (vip_table_count between 0 and 20),
  vip_details           text check (char_length(vip_details) <= 1000),
  potluck_contribution  text check (char_length(potluck_contribution) <= 500),
  additional_info       text check (char_length(additional_info) <= 1000),
  consent_at            timestamptz not null,
  amount_due_kobo       integer not null check (amount_due_kobo > 0),
  status                registration_status not null default 'awaiting_payment',
  status_note           text,                               -- shown to the attendee (e.g. rejection reason)
  group_id              smallint references jehovah_groups (id),
  group_assigned_at     timestamptz,
  confirmed_at          timestamptz,
  confirmed_by          uuid references admin_users (id),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),

  constraint category_shape check (
    (category = 'general' and vip_table_count = 0)
    or (category = 'vip' and child_count = 0 and vip_table_count >= 1 and group_id is null)
  ),
  constraint confirmed_general_has_group check (
    not (category = 'general' and status = 'confirmed') or group_id is not null
  ),
  constraint group_only_after_confirmation check (
    group_id is null or status in ('confirmed', 'cancelled')
  ),
  constraint confirmed_has_confirmer check (
    status <> 'confirmed' or confirmed_at is not null
  )
);
create index registrations_status_idx on registrations (status);
create index registrations_phone_idx on registrations (phone, category);
create index registrations_group_idx on registrations (group_id) where group_id is not null;
create trigger registrations_touch before update on registrations
  for each row execute function touch_updated_at();

-- A group, once assigned, can never be changed or removed.
create or replace function registrations_group_is_permanent() returns trigger
language plpgsql as $$
begin
  if old.group_id is not null and new.group_id is distinct from old.group_id then
    raise exception 'Group assignment is permanent and cannot be changed';
  end if;
  return new;
end $$;
create trigger registrations_group_permanent before update on registrations
  for each row execute function registrations_group_is_permanent();

create table registration_children (
  id               uuid primary key default gen_random_uuid(),
  registration_id  uuid not null references registrations (id) on delete cascade,
  position         smallint not null check (position >= 1),
  full_name        text not null check (char_length(btrim(full_name)) between 1 and 120),
  unique (registration_id, position)
);

-- ---------------------------------------------------------------------
-- Payment submissions (proof of transfer; later also Paystack)
-- ---------------------------------------------------------------------
create table payment_submissions (
  id                     uuid primary key default gen_random_uuid(),
  registration_id        uuid not null references registrations (id) on delete cascade,
  method                 payment_method not null default 'bank_transfer',
  transaction_reference  text check (char_length(btrim(transaction_reference)) between 3 and 100), -- optional
  sender_name            text check (char_length(btrim(sender_name)) between 2 and 120),          -- optional
  amount_claimed_kobo    integer check (amount_claimed_kobo > 0),
  receipt_path           text,                               -- object path in the private 'receipts' bucket
  status                 submission_status not null default 'submitted',
  amount_received_kobo   integer check (amount_received_kobo > 0), -- what the organiser saw in OPay
  reviewed_by            uuid references admin_users (id),
  reviewed_at            timestamptz,
  review_note            text,
  created_at             timestamptz not null default now()
);
create index payment_submissions_registration_idx on payment_submissions (registration_id);
create index payment_submissions_status_idx on payment_submissions (status, created_at);
-- Only one confirmed payment per registration.
create unique index payment_submissions_one_confirmed
  on payment_submissions (registration_id) where status = 'confirmed';
-- A transaction reference can only be confirmed once, across all registrations.
create unique index payment_submissions_reference_once
  on payment_submissions (method, lower(btrim(transaction_reference))) where status = 'confirmed';

-- ---------------------------------------------------------------------
-- Tickets
-- ---------------------------------------------------------------------
create table tickets (
  id                  uuid primary key default gen_random_uuid(),
  registration_id     uuid not null unique references registrations (id) on delete cascade,
  ticket_code         text not null unique,                -- same as registration code
  qr_token            text not null unique default random_token(),
  kind                registration_category not null,
  issued_at           timestamptz not null default now(),
  email_status        email_delivery_status not null default 'pending',
  email_sent_count    integer not null default 0,
  email_last_sent_at  timestamptz,
  email_last_error    text,
  checked_in_at       timestamptz,
  checked_in_by       uuid references admin_users (id)
);

create or replace function tickets_checkin_is_permanent() returns trigger
language plpgsql as $$
begin
  if old.checked_in_at is not null and new.checked_in_at is distinct from old.checked_in_at then
    raise exception 'Ticket is already checked in';
  end if;
  return new;
end $$;
create trigger tickets_checkin_permanent before update on tickets
  for each row execute function tickets_checkin_is_permanent();

create table checkin_attempts (
  id           bigserial primary key,
  ticket_id    uuid references tickets (id),
  lookup       text not null,
  result       checkin_result not null,
  attempted_by uuid references admin_users (id),
  attempted_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Audit log
-- ---------------------------------------------------------------------
create table audit_log (
  id            bigserial primary key,
  actor_id      uuid references admin_users (id),
  action        text not null,
  entity        text not null,
  entity_id     text,
  details       jsonb,
  created_at    timestamptz not null default now()
);
create index audit_log_entity_idx on audit_log (entity, entity_id);

-- ---------------------------------------------------------------------
-- Security: row-level security ON everywhere, no public policies.
-- Only the website's server (service role key) can read or write.
-- ---------------------------------------------------------------------
alter table event_settings        enable row level security;
alter table jehovah_groups        enable row level security;
alter table admin_users           enable row level security;
alter table registrations         enable row level security;
alter table registration_children enable row level security;
alter table payment_submissions   enable row level security;
alter table tickets               enable row level security;
alter table checkin_attempts      enable row level security;
alter table audit_log             enable row level security;

-- ---------------------------------------------------------------------
-- Function: create a registration (prices always computed here)
-- Returns the registration code and private status token.
-- ---------------------------------------------------------------------
create or replace function create_registration(p jsonb)
returns table (code text, status_token text, is_existing boolean)
language plpgsql as $$
declare
  s              event_settings;
  v_category     registration_category := (p ->> 'category')::registration_category;
  v_key          uuid := (p ->> 'idempotency_key')::uuid;
  v_children     jsonb := coalesce(p -> 'children', '[]'::jsonb);
  v_child_count  int := coalesce((p ->> 'child_count')::int, 0);
  v_tables       int := coalesce((p ->> 'vip_table_count')::int, 0);
  v_email        text := lower(btrim(p ->> 'email'));
  v_phone        text := btrim(p ->> 'phone');
  v_amount       int;
  v_code         text;
  v_id           uuid;
  v_existing     registrations;
  i              int;
begin
  select * into s from event_settings where id;

  -- Same form submitted twice → return the first result.
  select * into v_existing from registrations r where r.idempotency_key = v_key;
  if found then
    return query select v_existing.code, v_existing.status_token, true;
    return;
  end if;

  if not s.registration_open or (s.registration_closes_at is not null and now() > s.registration_closes_at) then
    raise exception 'REGISTRATION_CLOSED';
  end if;

  -- Same person, same category, still open → send them back to their existing registration.
  select * into v_existing from registrations r
   where r.category = v_category and r.phone = v_phone and lower(r.email) = v_email
     and lower(btrim(r.full_name)) = lower(btrim(p ->> 'full_name'))
     and r.status in ('awaiting_payment', 'pending_verification', 'rejected')
   order by r.created_at desc limit 1;
  if found then
    return query select v_existing.code, v_existing.status_token, true;
    return;
  end if;

  if v_category = 'general' then
    if v_child_count < 0 or v_child_count > s.max_children then
      raise exception 'INVALID_CHILD_COUNT';
    end if;
    if jsonb_array_length(v_children) <> v_child_count then
      raise exception 'CHILD_NAMES_MISMATCH';
    end if;
    v_tables := 0;
    v_amount := s.general_price_kobo + v_child_count * s.child_price_kobo;
  else
    if v_tables < 1 or v_tables > s.max_vip_tables then
      raise exception 'INVALID_TABLE_COUNT';
    end if;
    if s.vip_tables_available is not null and
       (select coalesce(sum(vip_table_count), 0) from registrations
         where category = 'vip' and status <> 'cancelled' and status <> 'rejected') + v_tables > s.vip_tables_available then
      raise exception 'VIP_TABLES_SOLD_OUT';
    end if;
    v_child_count := 0;
    v_children := '[]'::jsonb;
    v_amount := v_tables * s.vip_table_price_kobo;
  end if;

  -- Insert with a unique, readable code (retry on the rare collision).
  loop
    v_code := 'FBH-' || case when v_category = 'vip' then 'V' else 'G' end || '-' || random_code(6);
    begin
      insert into registrations (
        category, code, idempotency_key, full_name, email, phone, child_count, vip_table_count,
        vip_details, potluck_contribution, additional_info, consent_at, amount_due_kobo
      ) values (
        v_category, v_code, v_key, btrim(p ->> 'full_name'), v_email, v_phone, v_child_count, v_tables,
        nullif(btrim(p ->> 'vip_details'), ''), nullif(btrim(p ->> 'potluck_contribution'), ''),
        nullif(btrim(p ->> 'additional_info'), ''), now(), v_amount
      ) returning id into v_id;
      exit;
    exception when unique_violation then
      -- Another request with the same idempotency key won the race.
      select * into v_existing from registrations r where r.idempotency_key = v_key;
      if found then
        return query select v_existing.code, v_existing.status_token, true;
        return;
      end if;
      -- Otherwise it was a code collision; loop and try a new code.
    end;
  end loop;

  for i in 0 .. v_child_count - 1 loop
    insert into registration_children (registration_id, position, full_name)
    values (v_id, i + 1, btrim(v_children ->> i));
  end loop;

  return query select r.code, r.status_token, false from registrations r where r.id = v_id;
end $$;

-- ---------------------------------------------------------------------
-- Function: attendee submits proof of transfer
-- Never confirms anything — only moves to 'pending_verification'.
-- ---------------------------------------------------------------------
create or replace function submit_payment_proof(
  p_status_token text, p_reference text, p_sender_name text, p_amount_claimed_kobo int, p_receipt_path text
) returns uuid
language plpgsql as $$
declare
  r registrations;
  v_id uuid;
begin
  select * into r from registrations where status_token = p_status_token for update;
  if not found then
    raise exception 'REGISTRATION_NOT_FOUND';
  end if;
  if r.status not in ('awaiting_payment', 'rejected') then
    raise exception 'PROOF_NOT_ALLOWED_IN_STATUS_%', upper(r.status::text);
  end if;

  insert into payment_submissions (registration_id, transaction_reference, sender_name, amount_claimed_kobo, receipt_path)
  values (r.id, nullif(btrim(p_reference), ''), nullif(btrim(p_sender_name), ''), p_amount_claimed_kobo, p_receipt_path)
  returning id into v_id;

  update registrations set status = 'pending_verification', status_note = null where id = r.id;
  return v_id;
end $$;

-- ---------------------------------------------------------------------
-- Function: organiser confirms a payment (Release 2 uses this)
-- One transaction: lock → check → confirm → allocate group → create ticket.
-- Safe to call twice: the second call changes nothing.
-- ---------------------------------------------------------------------
create or replace function confirm_payment(
  p_submission_id uuid, p_admin_id uuid, p_amount_received_kobo int
) returns table (ticket_id uuid, already_confirmed boolean, group_name text)
language plpgsql as $$
declare
  sub   payment_submissions;
  r     registrations;
  v_group smallint;
  v_ticket uuid;
begin
  if not exists (select 1 from admin_users where id = p_admin_id and active and role = 'admin') then
    raise exception 'NOT_AUTHORISED';
  end if;

  select * into sub from payment_submissions where id = p_submission_id;
  if not found then raise exception 'SUBMISSION_NOT_FOUND'; end if;

  -- Lock the registration so concurrent clicks queue up here.
  select * into r from registrations where id = sub.registration_id for update;

  if r.status = 'confirmed' then
    return query
      select t.id, true, g.name from tickets t
      left join jehovah_groups g on g.id = r.group_id
      where t.registration_id = r.id;
    return;
  end if;
  if r.status = 'cancelled' then raise exception 'REGISTRATION_CANCELLED'; end if;
  if sub.status <> 'submitted' then raise exception 'SUBMISSION_ALREADY_REVIEWED'; end if;
  if p_amount_received_kobo is null or p_amount_received_kobo < r.amount_due_kobo then
    raise exception 'AMOUNT_TOO_LOW';
  end if;

  update payment_submissions
     set status = 'confirmed', amount_received_kobo = p_amount_received_kobo,
         reviewed_by = p_admin_id, reviewed_at = now()
   where id = sub.id;
  -- (unique index rejects a transaction reference already confirmed elsewhere)

  -- Any other open submissions for this registration are closed.
  update payment_submissions
     set status = 'rejected', reviewed_by = p_admin_id, reviewed_at = now(),
         review_note = 'Superseded by confirmed submission'
   where registration_id = r.id and id <> sub.id and status = 'submitted';

  if r.category = 'general' then
    -- Serialise allocation so counts are never stale.
    perform pg_advisory_xact_lock(hashtext('forge_group_allocation'));
    with counts as (
      select g.id, count(x.id) as n
        from jehovah_groups g
        left join registrations x
          on x.group_id = g.id and x.status = 'confirmed' and x.category = 'general'
       group by g.id
    )
    select id into v_group from counts
     where n = (select min(n) from counts)
     order by random() limit 1;
  end if;

  update registrations
     set status = 'confirmed', status_note = null,
         group_id = v_group, group_assigned_at = case when v_group is not null then now() end,
         confirmed_at = now(), confirmed_by = p_admin_id
   where id = r.id;

  insert into tickets (registration_id, ticket_code, kind)
  values (r.id, r.code, r.category)
  returning id into v_ticket;

  insert into audit_log (actor_id, action, entity, entity_id, details)
  values (p_admin_id, 'confirm_payment', 'registration', r.id::text,
          jsonb_build_object('submission_id', sub.id, 'amount_received_kobo', p_amount_received_kobo, 'group_id', v_group));

  return query select v_ticket, false, (select name from jehovah_groups where id = v_group);
end $$;

-- ---------------------------------------------------------------------
-- Function: organiser rejects a payment submission
-- ---------------------------------------------------------------------
create or replace function reject_payment(
  p_submission_id uuid, p_admin_id uuid, p_reason text
) returns void
language plpgsql as $$
declare
  sub payment_submissions;
  r   registrations;
begin
  if not exists (select 1 from admin_users where id = p_admin_id and active and role = 'admin') then
    raise exception 'NOT_AUTHORISED';
  end if;
  select * into sub from payment_submissions where id = p_submission_id;
  if not found then raise exception 'SUBMISSION_NOT_FOUND'; end if;
  select * into r from registrations where id = sub.registration_id for update;
  if r.status = 'confirmed' then raise exception 'ALREADY_CONFIRMED'; end if;
  if sub.status <> 'submitted' then raise exception 'SUBMISSION_ALREADY_REVIEWED'; end if;

  update payment_submissions
     set status = 'rejected', reviewed_by = p_admin_id, reviewed_at = now(), review_note = p_reason
   where id = sub.id;
  update registrations set status = 'rejected', status_note = p_reason where id = r.id;

  insert into audit_log (actor_id, action, entity, entity_id, details)
  values (p_admin_id, 'reject_payment', 'registration', r.id::text,
          jsonb_build_object('submission_id', sub.id, 'reason', p_reason));
end $$;

-- ---------------------------------------------------------------------
-- Function: check in a ticket by QR token or ticket code
-- ---------------------------------------------------------------------
create or replace function check_in_ticket(p_lookup text, p_admin_id uuid)
returns table (result checkin_result, ticket_id uuid, checked_in_at timestamptz)
language plpgsql as $$
declare
  t tickets;
  v_lookup text := btrim(p_lookup);
begin
  if not exists (select 1 from admin_users where id = p_admin_id and active) then
    raise exception 'NOT_AUTHORISED';
  end if;

  select * into t from tickets
   where qr_token = v_lookup or ticket_code = upper(v_lookup)
   for update;

  if not found or not exists (select 1 from registrations where id = t.registration_id and status = 'confirmed') then
    insert into checkin_attempts (ticket_id, lookup, result, attempted_by)
    values (case when found then t.id end, left(v_lookup, 120), 'invalid', p_admin_id);
    return query select 'invalid'::checkin_result, null::uuid, null::timestamptz;
    return;
  end if;

  if t.checked_in_at is not null then
    insert into checkin_attempts (ticket_id, lookup, result, attempted_by)
    values (t.id, left(v_lookup, 120), 'already_checked_in', p_admin_id);
    return query select 'already_checked_in'::checkin_result, t.id, t.checked_in_at;
    return;
  end if;

  update tickets set checked_in_at = now(), checked_in_by = p_admin_id where id = t.id
  returning tickets.checked_in_at into t.checked_in_at;
  insert into checkin_attempts (ticket_id, lookup, result, attempted_by)
  values (t.id, left(v_lookup, 120), 'valid', p_admin_id);
  return query select 'valid'::checkin_result, t.id, t.checked_in_at;
end $$;

-- The server role needs explicit table access on newer Supabase projects.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

-- Only the server (service role) may call these functions.
revoke all on function create_registration(jsonb) from public;
revoke all on function submit_payment_proof(text, text, text, int, text) from public;
revoke all on function confirm_payment(uuid, uuid, int) from public;
revoke all on function reject_payment(uuid, uuid, text) from public;
revoke all on function check_in_ticket(text, uuid) from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function create_registration(jsonb) from anon, authenticated';
    execute 'revoke all on function submit_payment_proof(text, text, text, int, text) from anon, authenticated';
    execute 'revoke all on function confirm_payment(uuid, uuid, int) from anon, authenticated';
    execute 'revoke all on function reject_payment(uuid, uuid, text) from anon, authenticated';
    execute 'revoke all on function check_in_ticket(text, uuid) from anon, authenticated';
    execute 'grant execute on function create_registration(jsonb) to service_role';
    execute 'grant execute on function submit_payment_proof(text, text, text, int, text) to service_role';
    execute 'grant execute on function confirm_payment(uuid, uuid, int) to service_role';
    execute 'grant execute on function reject_payment(uuid, uuid, text) to service_role';
    execute 'grant execute on function check_in_ticket(text, uuid) to service_role';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Private storage bucket for receipts (max 5 MB; images or PDF)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'])
on conflict (id) do nothing;
