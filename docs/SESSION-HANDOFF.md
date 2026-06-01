# Otterly build session handoff (2026-05-31)

Continuation notes for a fresh session. Read this plus the memory files
(MEMORY.md auto-loads) before resuming.

## Where it stands

Phase 2 wedge is LIVE and visually verified in browser dev. The full loop works:
onboarding (welcome → name → home) → Shrink tab (type a task → Gemini returns
9-12 micro-steps → check off, per-step 5/10/25 timer, one-tap re-shrink) →
completing a step records activity → Home shows a streak card plus the current
task with a progress bar.

All commits pushed to `origin/main`, HEAD = `3fc2e9e`:
- `81ec0a9` Task Shrinker (Gemini edge fn + tasks/task_steps tables + UI)
- `3883812` Home dashboard (greeting, current-task progress, completion)
- `d16e7f2` ADHD-shaped streak system (append-only daily_activity, forgiving)
- `3fc2e9e` Tab bar fix (Home tab, brand teal, removed template cruft)
- plus infra: `842ef20` vault wiring, `823db8a` iOS bundle fix, `a5413f7` web-single

## Dev loop (no phone needed)

- `cd ~/code/otterly/apps/mobile && bun start` then open http://localhost:8081 in a
  browser. `web.output` is `single` (SPA) so it renders in the browser.
- Metro was left running in the background on :8081 by the last session. If stale,
  kill `expo start` and run `bun start --clear`.
- Visual QA: the gstack `browse` tool drove the real flow; screenshots are at
  `~/Desktop/otterly-0*.png`. Browse can only write screenshots to /tmp, then copy.

## Backend (Supabase project tbggdwmrbdflemrnjvfq, linked)

- Tables: `profiles`, `tasks`, `task_steps`, `daily_activity`. All owner-only RLS,
  anon denied, verified via REST probes.
- Edge function `shrink-task` DEPLOYED with `--no-verify-jwt` (verifies the caller
  JWT itself), calls Gemini 2.5 Flash. `GEMINI_API_KEY` is a Supabase secret.
- Migration history is reconciled (`migration list` shows all Local==Remote). The
  DB password is cached in the CLI keychain, so migrations run hands-off:
  `NODE_OPTIONS="--dns-result-order=ipv4first" bunx supabase db push`.

## Operating mode (Fernando wants an autonomous build)

- Decide product/design/impl autonomously. Call the advisor at real decision points
  (it caught a streak data-model bug pre-build). Deep-research only when a decision
  turns on ADHD facts you do not have.
- Walls Fernando will set up later, do NOT block on them: LiveKit (body-doubling,
  ~$50/mo), RevenueCat + Apple/Play enrollment (paywall). Voice input is deferred
  (needs a native module, would be web-broken in the dev loop).
- Pushes to `main` and prod migrations need Fernando's OK each time (no standing
  permission rule yet — the auto-classifier blocked adding one on a bare "push").
  He approves per batch. Commit freely; ask before pushing.

## DONE 2026-05-31: onboarding activation reflow (commit 0a1e01e)

Shrink-first onboarding is built and verified. New flow:
welcome → "Get started" (`ensureAnonymousSession`) → `app/onboarding/firstshrink.tsx`
(type a real avoided task → Gemini steps as proof → Continue) → name → home.

- `firstshrink.tsx`: fixed medium difficulty, no timers/re-shrink, task persists.
- `welcome.tsx`: async Get started with submit guard + error Alert; `router.replace`
  (not push) so back-swipe can't double-fire `createTaskWithSteps`.
- Home gate split in `app/(tabs)/index.tsx`: no session → `/welcome`; session but no
  profile → `/onboarding/name` (NOT welcome). Mid-onboarding drop-off loop fixed.

All four auth states verified via browse against the live backend: no-session→welcome;
happy path (8 real Gemini steps, persisted); session-no-profile→name (no loop);
returning-user reload→stable home. Screenshots: `~/Desktop/otterly-09/10-*.png`.

## DONE 2026-05-31 (second session): Settings, copy pass, D23

- Settings tab (commit b089329): third tab Home/Shrink/Settings. Working sign-out
  (`signOut` in `src/lib/session.ts` → `router.replace('/onboarding/welcome')`).
  Verified via browse. Sign-out also lets QA re-onboard without clearing
  localStorage. Daily-reminder row is an honest "Coming soon" (see gated ask 1).
- Copy pass (commit e3888c1): activation copy run through fernando-copy +
  fernando-adhd-ph-filter. Most strings were already clean. Fixes: "cannot"→"can't"
  (welcome), "See? Startable."→"See? Small enough to start." (firstshrink),
  "Nice work."→"That counts." (shrink). Stale "placeholder copy" comments updated.
- D23 (decisions log): Home shows one active task, no list in v1. Checked D1-D22 +
  PRD first; not previously decided. Flagged for Fernando to override.

## DONE 2026-06-01: daily reminders (commit d9b67c6, migration applied)

Settings daily-reminder picker is live. Preset anchor moments (Off / Morning 09:00 /
Midday 12:00 / Evening 18:00 / Night 21:00), not a free picker — cross-platform, no
datetime module, predictable time fits ADHD use.

- Migration 20260601000000 APPLIED to prod (`db push`, history reconciled
  Local==Remote): `profiles.reminder_time time` nullable, NULL = off. Existing RLS
  covers it.
- `src/lib/reminders.ts`: expo-notifications, web-guarded. cancel-then-schedule a
  DAILY trigger, permission request, Android channel, normalizeTime for chip match.
- `src/lib/profile.ts`: `saveReminderTime` via update().eq() (not upsert).
- `settings.tsx`: chips schedule BEFORE persisting, so a permission denial never
  saves a time that fires nothing.

Verified on web (browse): bundle loads with expo-notifications; tap Evening →
persists to profiles.reminder_time → survives hard reload (re-fetched from DB) →
Evening chip teal; tap Off → persists null → Off active. Screenshots
`~/Desktop/otterly-12/13-*.png`.
NOT verified (needs a device / EAS dev build, web can't): the notification actually
firing, and the native permission prompt. Built correct-by-construction.

## NEXT STEP — resume here: pick from the backlog below

Backlog is thin. The remaining reminders work is device-only: do an EAS/dev build,
grant notifications, confirm one fires at the set time. Otherwise: gentle finished
states polish, or skippable name (needs a migration, see below).

## Gated asks (need Fernando's OK — do NOT do unprompted)

(none open — both prior asks are done: reminders migration applied, test-data
cleaned. Next migrations, e.g. skippable name, still need per-batch OK.)

## Self-contained backlog (no walls)

- Gentle finished states: Home + Shrink already have done states; light polish only.
- Skippable name (PRD deviation): still open. `profiles.display_name` is NOT NULL +
  validate check, so optional name needs a migration (gated).

## Test data note (live prod DB, project tbggdwmrbdflemrnjvfq)

CLEAN as of 2026-06-01 (verified all-zeros: anon_users, profiles, tasks, steps,
activity all 0). Cleaned twice this day: once via SQL editor, then again after
reminders testing repopulated it.

Cleanup no longer needs the dashboard. Claude can run it from the repo via the
Supabase CLI (uses the cached linked-project connection):
  bunx supabase db query --linked "delete from auth.users where is_anonymous = true;"
Always inspect first (`select ... from auth.users`), it cascades to profiles/tasks/
steps/activity. Still a destructive prod op, so do it only on explicit instruction.
The dashboard SQL is also still at `~/Desktop/otterly-test-data-cleanup.sql`.
Sign-out lets QA reuse one user instead of compounding rows.
