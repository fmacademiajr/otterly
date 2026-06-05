-- Sit-With-Me Room session instrumentation (design doc 2026-06-05).
-- One row per body-double session. The table IS the experiment: the
-- "active-at-10" metric derives from these timestamps.
--
-- Reviewer checklist before applying:
-- [ ] RLS enabled, every policy keyed to auth.uid()
-- [ ] Single open session per user enforced (partial unique index)
-- [ ] task delete leaves session rows (set null) so metrics survive cleanup

create table public.body_double_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  task_id uuid references public.tasks(id) on delete set null,
  entered_from text not null check (entered_from in ('task_button', 'home_card', 'reminder_link')),
  started_at timestamptz not null default now(),
  -- Liveness only (abandonment closure). Scoring events live in scoring_events.
  last_event_at timestamptz not null default now(),
  ended_at timestamptz,
  status text not null default 'active' check (status in ('active', 'done', 'abandoned')),
  checkin_response text check (checkin_response in ('yes', 'stuck')),
  -- Scoring events as timestamps (check-in answer, step toggle, done), the
  -- inputs to "active-at-10". Append-only from the client's perspective.
  scoring_events timestamptz[] not null default '{}',
  completed boolean not null default false
);

comment on table public.body_double_sessions is
  'Sit-With-Me Room sessions. last_event_at = liveness (abandonment closure). scoring_events = intentional actions only (check-in answer, step toggle, done) for the active-at-10 metric. Single open session per user via partial unique index.';

-- Single open session per user. New sessions must close-before-insert.
create unique index body_double_sessions_one_open_idx
  on public.body_double_sessions (user_id)
  where ended_at is null;

-- Sessions are queried by owner, newest first.
create index body_double_sessions_user_started_idx
  on public.body_double_sessions (user_id, started_at desc);

alter table public.body_double_sessions enable row level security;

create policy "body_double_sessions_select_own"
  on public.body_double_sessions
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "body_double_sessions_insert_own"
  on public.body_double_sessions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "body_double_sessions_update_own"
  on public.body_double_sessions
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
