-- Otterly Phase 1 init migration.
-- Creates the single `profiles` table with strict RLS.
--
-- Reviewer checklist before applying (gstack /cso pass):
-- [ ] RLS is enabled on every public table (only `profiles` here)
-- [ ] Every policy keyed to auth.uid() — no anon reads of other users' rows
-- [ ] No policy is permissive across all rows
-- [ ] Foreign key cascade matches intended delete behavior

-- 1. profiles
-- One row per Otterly user. id matches auth.users.id so RLS keys on auth.uid().
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(trim(display_name)) between 1 and 50),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'One row per Otterly user. id matches auth.users.id. display_name captured at onboarding (Phase 1 name screen).';

-- 2. updated_at autoupdate trigger
-- Explicit search_path = '' per /cso audit (docs/architecture/phase1-cso-audit.md).
-- Forces fully-qualified pg_catalog.now() so a future malicious schema cannot
-- intercept symbols. Function is invoker-rights (no SECURITY DEFINER) so it
-- runs with the caller's RLS permissions.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- 3. Row level security
alter table public.profiles enable row level security;

-- Users can read their own profile only
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Users can insert their own profile only (one row per user via PK)
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

-- Users can update their own profile only
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- No delete policy — deletes cascade from auth.users when an account is deleted
-- through Supabase Auth admin (not from app code).

-- 4. anon role gets NOTHING (no policies = no access under RLS)
-- Explicit revoke to be safe even if a future Supabase default changes.
revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;
