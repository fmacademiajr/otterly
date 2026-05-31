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

## NEXT STEP — resume here: onboarding activation reflow

PRD 5.1: onboarding should shrink a task in real time, name optional, 60 seconds.
Current flow: welcome → name (creates anon session + profile) → home.

Planned shrink-first redesign (design was done, not yet built):
1. `welcome.tsx` "Get started" → `ensureAnonymousSession()` → navigate to a new
   first-shrink screen.
2. NEW `app/onboarding/firstshrink.tsx`: "What's one thing you've been avoiding?"
   → `shrinkTask` + `createTaskWithSteps` → show the steps as proof → "Continue".
   Keep it minimal (maybe hide difficulty, default medium; no timers/re-shrink in
   onboarding).
3. `name.tsx`: keep, saves `display_name` → home. Session already exists;
   `ensureAnonymousSession` is idempotent.
4. Home gate fix in `app/(tabs)/index.tsx`: redirect session-but-no-profile →
   `/onboarding/name` (NOT `/welcome`) so a mid-onboarding drop-off finishes naming
   instead of re-shrinking. No session → `/welcome`.

Deferred: truly skippable/optional name. `profiles.display_name` is NOT NULL with a
validate check, so "skip name" needs a migration (nullable display_name or an
`onboarding_complete` flag). Keep name required for now and note the PRD deviation.

RISK to watch: auth-gate redirect loops. After building, test BOTH a fresh
onboarding run AND a reload mid-onboarding, via the browse tool.

## Other self-contained backlog (no walls)

- Settings screen: notification time preference (PRD onboarding step 3), sign out.
- Task history / multiple tasks: today only `getLatestTask` shows one task; past
  tasks vanish from view. Decide if single-active-task is intentional (ADHD focus)
  or add a list.
- Gentle finished states, local notification scheduling groundwork.

## Test data note

Browser QA created an anon "Tester" user + a "do my laundry" task + today's
activity row in the live DB. Harmless, ignore or clean up later.
