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

Copy is placeholder pending fernando-adhd-ph-filter (welcome.tsx convention). PRD
deviation still open: name kept required. Truly skippable name needs a migration
(`profiles.display_name` is NOT NULL + validate check) — nullable display_name or an
`onboarding_complete` flag.

## NEXT STEP — resume here: pick from the backlog below

Suggested next: Settings screen (notification time pref + sign out) — self-contained,
no walls, and sign-out lets you re-test onboarding without clearing localStorage.

## Other self-contained backlog (no walls)

- Settings screen: notification time preference (PRD onboarding step 3), sign out.
- Task history / multiple tasks: today only `getLatestTask` shows one task; past
  tasks vanish from view. Decide if single-active-task is intentional (ADHD focus)
  or add a list.
- Gentle finished states, local notification scheduling groundwork.
- Copy debt: run `fernando-adhd-ph-filter` over the activation copy. Real strings
  now span welcome.tsx, firstshrink.tsx ("What's one thing you've been avoiding?",
  "See? Startable.", "Breaking it down..."), and shrink.tsx. All still placeholder.

## Test data note (live prod DB, project tbggdwmrbdflemrnjvfq)

Browser QA across sessions has left throwaway anon users + tasks. Owner-only RLS /
anon-denied, so these can only be cleaned via the Supabase SQL editor or service
role, NOT from the client. Accumulates one set per onboarding test run.
- Earlier session: anon "Tester" + "do my laundry" task + an activity row.
- 2026-05-31 onboarding test: 2 anon auth users, 2 "Fernando" profiles, 1 task
  "clean out my overflowing email inbox" + its 8 task_steps.
All harmless. Clean up later, or add a sign-out flow (Settings backlog) so future
onboarding tests reuse one user instead of compounding new rows.
