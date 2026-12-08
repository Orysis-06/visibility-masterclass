create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  start_date date,
  end_date date,
  timezone text not null default 'Africa/Johannesburg',
  meeting_venue text not null default 'Online via Google Meet',
  is_free boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.events (slug, name, start_date, end_date, timezone, meeting_venue, is_free)
values ('visibility-masterclass-2026', 'The Visibility Masterclass', '2026-12-16', '2026-12-17', 'Africa/Johannesburg', 'Online via Google Meet', true)
on conflict (slug) do nothing;

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id),
  idempotency_key uuid unique not null,
  full_name text not null,
  email text not null,
  phone text not null,
  city text not null,
  category text not null,
  organisation text,
  social_account text not null,
  platforms text[] not null default '{}',
  challenge text not null,
  topics text[] not null default '{}',
  achievement text not null,
  attendance text not null,
  referral text not null,
  future_training text not null,
  status text not null default 'registered'
    check (status in ('registered', 'cancelled', 'attended')),
  registered_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists registrations_event_registered_idx
  on public.registrations(event_id, registered_at desc);
create index if not exists registrations_email_idx
  on public.registrations(lower(email));
create index if not exists registrations_status_idx
  on public.registrations(status);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  channel text not null check (channel = 'email'),
  notification_type text not null,
  recipient text not null,
  provider_message_id text,
  delivery_status text not null check (delivery_status in ('pending', 'sent', 'failed')),
  error_message text,
  attempt_count integer not null default 1,
  attempted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notification_logs_registration_idx
  on public.notification_logs(registration_id, attempted_at desc);
create index if not exists notification_logs_status_idx
  on public.notification_logs(delivery_status);

create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'organiser'
    check (role in ('organiser', 'super_admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.registration_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  attempted_at timestamptz not null default now()
);

create index if not exists registration_attempts_rate_idx
  on public.registration_attempts(ip_hash, attempted_at desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where id = auth.uid()
      and is_active = true
  );
$$;

create or replace function public.consume_registration_attempt(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
begin
  delete from public.registration_attempts
  where attempted_at < now() - interval '24 hours';

  select count(*) into recent_count
  from public.registration_attempts
  where ip_hash = p_ip_hash
    and attempted_at > now() - interval '10 minutes';

  if recent_count >= 8 then
    return false;
  end if;

  insert into public.registration_attempts(ip_hash) values (p_ip_hash);
  return true;
end;
$$;

alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.notification_logs enable row level security;
alter table public.admin_users enable row level security;
alter table public.registration_attempts enable row level security;

do $migration$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'events'
      and policyname = 'No public event writes'
  ) then
    execute $policy$
      create policy "No public event writes"
        on public.events for all
        using (false)
        with check (false)
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'events'
      and policyname = 'No public event writes'
      and cmd = 'ALL'
      and roles::text[] = array['public']::text[]
      and coalesce(qual, '') = 'false'
      and coalesce(with_check, '') = 'false'
  ) then
    raise exception 'Existing policy "No public event writes" does not match the required definition';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'events'
      and policyname = 'Admins can read events'
  ) then
    execute $policy$
      create policy "Admins can read events"
        on public.events for select
        to authenticated
        using (public.is_admin())
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'events'
      and policyname = 'Admins can read events'
      and cmd = 'SELECT'
      and roles::text[] = array['authenticated']::text[]
      and replace(coalesce(qual, ''), 'public.', '') in ('is_admin()', '(is_admin())')
      and with_check is null
  ) then
    raise exception 'Existing policy "Admins can read events" does not match the required definition';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'events'
      and policyname = 'Admins can manage events'
  ) then
    execute $policy$
      create policy "Admins can manage events"
        on public.events for all
        to authenticated
        using (public.is_admin())
        with check (public.is_admin())
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'events'
      and policyname = 'Admins can manage events'
      and cmd = 'ALL'
      and roles::text[] = array['authenticated']::text[]
      and replace(coalesce(qual, ''), 'public.', '') in ('is_admin()', '(is_admin())')
      and replace(coalesce(with_check, ''), 'public.', '') in ('is_admin()', '(is_admin())')
  ) then
    raise exception 'Existing policy "Admins can manage events" does not match the required definition';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'registrations'
      and policyname = 'Registration records are private'
  ) then
    execute $policy$
      create policy "Registration records are private"
        on public.registrations for select
        to authenticated
        using (public.is_admin())
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'registrations'
      and policyname = 'Registration records are private'
      and cmd = 'SELECT'
      and roles::text[] = array['authenticated']::text[]
      and replace(coalesce(qual, ''), 'public.', '') in ('is_admin()', '(is_admin())')
      and with_check is null
  ) then
    raise exception 'Existing policy "Registration records are private" does not match the required definition';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'registrations'
      and policyname = 'Admins can manage registrations'
  ) then
    execute $policy$
      create policy "Admins can manage registrations"
        on public.registrations for update
        to authenticated
        using (public.is_admin())
        with check (public.is_admin())
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'registrations'
      and policyname = 'Admins can manage registrations'
      and cmd = 'UPDATE'
      and roles::text[] = array['authenticated']::text[]
      and replace(coalesce(qual, ''), 'public.', '') in ('is_admin()', '(is_admin())')
      and replace(coalesce(with_check, ''), 'public.', '') in ('is_admin()', '(is_admin())')
  ) then
    raise exception 'Existing policy "Admins can manage registrations" does not match the required definition';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'notification_logs'
      and policyname = 'Notification logs are private'
  ) then
    execute $policy$
      create policy "Notification logs are private"
        on public.notification_logs for select
        to authenticated
        using (public.is_admin())
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'notification_logs'
      and policyname = 'Notification logs are private'
      and cmd = 'SELECT'
      and roles::text[] = array['authenticated']::text[]
      and replace(coalesce(qual, ''), 'public.', '') in ('is_admin()', '(is_admin())')
      and with_check is null
  ) then
    raise exception 'Existing policy "Notification logs are private" does not match the required definition';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'notification_logs'
      and policyname = 'Admins can manage notification logs'
  ) then
    execute $policy$
      create policy "Admins can manage notification logs"
        on public.notification_logs for all
        to authenticated
        using (public.is_admin())
        with check (public.is_admin())
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'notification_logs'
      and policyname = 'Admins can manage notification logs'
      and cmd = 'ALL'
      and roles::text[] = array['authenticated']::text[]
      and replace(coalesce(qual, ''), 'public.', '') in ('is_admin()', '(is_admin())')
      and replace(coalesce(with_check, ''), 'public.', '') in ('is_admin()', '(is_admin())')
  ) then
    raise exception 'Existing policy "Admins can manage notification logs" does not match the required definition';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'admin_users'
      and policyname = 'Users can read their own admin record'
  ) then
    execute $policy$
      create policy "Users can read their own admin record"
        on public.admin_users for select
        to authenticated
        using (id = auth.uid())
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'admin_users'
      and policyname = 'Users can read their own admin record'
      and cmd = 'SELECT'
      and roles::text[] = array['authenticated']::text[]
      and qual = '(id = auth.uid())'
      and with_check is null
  ) then
    raise exception 'Existing policy "Users can read their own admin record" does not match the required definition';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'registration_attempts'
      and policyname = 'Public cannot access registration rate limits'
  ) then
    execute $policy$
      create policy "Public cannot access registration rate limits"
        on public.registration_attempts for all
        using (false)
        with check (false)
    $policy$;
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'registration_attempts'
      and policyname = 'Public cannot access registration rate limits'
      and cmd = 'ALL'
      and roles::text[] = array['public']::text[]
      and coalesce(qual, '') = 'false'
      and coalesce(with_check, '') = 'false'
  ) then
    raise exception 'Existing policy "Public cannot access registration rate limits" does not match the required definition';
  end if;
end
$migration$;

revoke all on public.registration_attempts from anon, authenticated;
revoke all on function public.consume_registration_attempt(text) from public, anon, authenticated;
grant execute on function public.consume_registration_attempt(text) to service_role;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
