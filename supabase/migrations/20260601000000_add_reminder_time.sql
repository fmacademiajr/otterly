-- Otterly daily reminder preference.
-- Adds a nullable time-of-day to profiles. NULL means reminders are off.
-- The client schedules a local notification at this time (native only); the
-- column is just the persisted preference so it survives reinstall / new device.
--
-- No new RLS needed: the existing profiles_update_own / profiles_select_own
-- policies are row-level and already cover every column, including this one.
--
-- Reviewer checklist (gstack /cso pass):
-- [ ] No new policy required — row-level update policy covers the new column
-- [ ] Column is nullable (NULL = reminders off), no default
-- [ ] anon still gets nothing (unchanged grants)

alter table public.profiles
  add column reminder_time time;

comment on column public.profiles.reminder_time is
  'Local time-of-day for the daily reminder notification. NULL = reminders off. '
  'Stored as a wall-clock time; the client schedules in the device local zone.';
