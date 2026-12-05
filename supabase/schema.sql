-- SafeTag Supabase database schema
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'SafeTag User',
  email text,
  nickname text default '',
  phone text default '',
  description text default '',
  profile_photo text default '',
  public_id text unique not null,
  public_profile_enabled boolean not null default true,
  share_phone boolean not null default false,
  share_email boolean not null default false,
  share_instagram boolean not null default false,
  share_facebook boolean not null default false,
  share_tiktok boolean not null default false,
  share_emergency_contacts boolean not null default true,
  device_name text default 'SafeTag Keychain',
  emergency_hotline text default '',
  return_instructions text default '',
  profile_visibility text default 'public',
  social_links jsonb not null default '{}'::jsonb,
  family_contacts jsonb not null default '[]'::jsonb,
  nft_status text default 'Not Set Up',
  ble_status text default 'Disconnected',
  last_detected timestamptz,
  public_profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.public_profiles (
  public_id text primary key,
  profile_id uuid not null references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  email text,
  description text,
  return_instructions text,
  public_profile_enabled boolean not null default true,
  device_name text,
  share_phone boolean not null default false,
  share_instagram boolean not null default false,
  share_facebook boolean not null default false,
  share_tiktok boolean not null default false,
  social_links jsonb not null default '{}'::jsonb,
  family_contacts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.location_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  accuracy double precision,
  timestamp timestamptz not null default now()
);

create index if not exists location_history_user_timestamp_idx
  on public.location_history(user_id, timestamp desc);

alter table public.profiles enable row level security;
alter table public.public_profiles enable row level security;
alter table public.location_history enable row level security;

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users create own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users delete own profile" on public.profiles
  for delete using (auth.uid() = id);

create policy "Public profiles are readable" on public.public_profiles
  for select using (public_profile_enabled = true);
create policy "Users create own public profile" on public.public_profiles
  for insert with check (auth.uid() = profile_id);
create policy "Users update own public profile" on public.public_profiles
  for update using (auth.uid() = profile_id) with check (auth.uid() = profile_id);
create policy "Users delete own public profile" on public.public_profiles
  for delete using (auth.uid() = profile_id);

create policy "Users read own location history" on public.location_history
  for select using (auth.uid() = user_id);
create policy "Users create own location history" on public.location_history
  for insert with check (auth.uid() = user_id);
create policy "Users delete own location history" on public.location_history
  for delete using (auth.uid() = user_id);

create or replace function public.delete_current_user()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_current_user() from public;
revoke all on function public.delete_current_user() from anon;
grant execute on function public.delete_current_user() to authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  safe_public_id text;
begin
  safe_public_id := 'safetag-' || replace(gen_random_uuid()::text, '-', '') || '-' || extract(epoch from now())::bigint::text;

  insert into public.profiles (
    id,
    full_name,
    email,
    public_id,
    public_profile_enabled,
    social_links,
    family_contacts,
    public_profile
  ) values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'SafeTag User'),
    new.email,
    safe_public_id,
    true,
    '{}'::jsonb,
    '[]'::jsonb,
    '{}'::jsonb
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        updated_at = now();

  insert into public.public_profiles (
    public_id,
    profile_id,
    full_name,
    public_profile_enabled,
    social_links,
    family_contacts
  ) values (
    safe_public_id,
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'SafeTag User'),
    true,
    '{}'::jsonb,
    '[]'::jsonb
  )
  on conflict (public_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public;
revoke all on function public.handle_new_auth_user() from anon;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();
