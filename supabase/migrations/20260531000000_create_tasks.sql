-- Otterly Task Shrinker data model.
-- Creates `tasks` and `task_steps` tables with strict RLS.
--
-- Reviewer checklist before applying (gstack /cso pass):
-- [ ] RLS is enabled on every public table (tasks and task_steps here)
-- [ ] Every policy keyed to auth.uid() — no anon reads of other users' rows
-- [ ] No policy is permissive across all rows
-- [ ] Foreign key cascade matches intended delete behavior

-- 1. tasks
-- One row per user-created task. user_id defaults to auth.uid() at insert time.
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

comment on table public.tasks is
  'One row per Otterly task. user_id matches auth.users.id. difficulty drives the Task Shrinker step-count heuristic.';

-- 2. task_steps
-- Ordered steps belonging to a task. Cascades on task delete.
create table public.task_steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  position int not null,
  text text not null,
  is_done boolean not null default false,
  done_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.task_steps is
  'Ordered micro-steps for a task. position is 1-based. done_at is set when is_done flips to true.';

-- 3. Indexes
-- Tasks are queried by owner, newest first (home screen list).
create index tasks_user_id_created_at_idx
  on public.tasks (user_id, created_at desc);

-- Steps are always fetched by task.
create index task_steps_task_id_idx
  on public.task_steps (task_id);

-- 4. Row level security — tasks
alter table public.tasks enable row level security;

-- Users can read their own tasks only
create policy "tasks_select_own"
  on public.tasks
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Users can insert their own tasks only
create policy "tasks_insert_own"
  on public.tasks
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Users can update their own tasks only
create policy "tasks_update_own"
  on public.tasks
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete their own tasks only
create policy "tasks_delete_own"
  on public.tasks
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 5. Row level security — task_steps
alter table public.task_steps enable row level security;

-- Users can read their own steps only
create policy "task_steps_select_own"
  on public.task_steps
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Users can insert their own steps only
create policy "task_steps_insert_own"
  on public.task_steps
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Users can update their own steps only
create policy "task_steps_update_own"
  on public.task_steps
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete their own steps only
create policy "task_steps_delete_own"
  on public.task_steps
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 6. anon role gets NOTHING (no policies = no access under RLS)
-- Explicit revoke to be safe even if a future Supabase default changes.
revoke all on public.tasks from anon;
revoke all on public.task_steps from anon;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.task_steps to authenticated;
