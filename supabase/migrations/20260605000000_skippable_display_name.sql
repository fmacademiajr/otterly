-- Make display_name optional so the onboarding name step can be skipped
-- (PRD deviation, parked in backlog since 2026-05-31). NULL = user skipped;
-- the app greets generically ("Hi there") and Settings hides the name card.

alter table public.profiles
  drop constraint profiles_display_name_check;

alter table public.profiles
  alter column display_name drop not null;

alter table public.profiles
  add constraint profiles_display_name_check
  check (display_name is null or length(trim(display_name)) between 1 and 50);

comment on column public.profiles.display_name is
  'Optional display name from the onboarding name screen. NULL when the user skipped.';
