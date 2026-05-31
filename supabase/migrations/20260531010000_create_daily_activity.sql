-- Otterly streak activity log.
-- One immutable row per local date the user completed at least one step.
-- Append-only by design: the row is NEVER deleted when a step is unchecked,
-- so the streak can never punish toggling. The streak is derived from these
-- rows client-side, bucketed in the user's local time (the client stamps
-- activity_date), so there is no UTC drift.
--
-- Reviewer checklist (gstack /cso pass):
-- [ ] RLS enabled, every policy keyed to auth.uid()
-- [ ] No update or delete policy — rows are immutable history
-- [ ] anon gets nothing

create table public.daily_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  activity_date date not null,
  created_at timestamptz not null default now(),
  unique (user_id, activity_date)
);

comment on table public.daily_activity is
  'One row per local date a user was active (completed a step). Append-only; drives the streak.';

alter table public.daily_activity enable row level security;

-- Users read only their own activity
create policy "daily_activity_select_own"
  on public.daily_activity
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Users insert only their own activity
create policy "daily_activity_insert_own"
  on public.daily_activity
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Intentionally no update or delete policy: activity history is immutable.
-- anon gets nothing.
revoke all on public.daily_activity from anon;
grant select, insert on public.daily_activity to authenticated;
