# Backlog

## Now


## Later

- [ ] Auto streak-freeze on a bad day
      why: PRD 5.1 promises "streak freezes auto-applied on bad days"; today the streak is only forgiving via single-rest-day bridging, there is no freeze concept (no table, no column, no grant logic)
      done when: a freeze is granted and consumed so one missed day inside a freeze allowance does not break the run; covered by pure tests on the freeze rule in streak.ts and a migration for freeze state
      risk: integration

- [ ] Voice input on text fields
      why: PRD v1 must-have (D2: text default, voice as upgrade after first shrink); currently zero speech-to-text wiring anywhere
      done when: shrink and room text inputs accept dictation via the platform speech API (iOS Speech / Android STT) with a graceful fallback; verified on a device build, not bun test alone
      risk: integration

- [ ] Free-tier per-user LLM rate cap on shrink-task
      why: pre-launch cost guard; shrink-task enforces no per-user quota today, only Gemini's own 429 passes through
      done when: a per-user daily shrink quota is enforced in the shrink-task edge function backed by a usage table, with a friendly over-limit message; pure quota logic unit-tested
      risk: integration

- [ ] Server-push lifecycle messages (Day 1/3/7)
      why: the retention loop's weakest link; only local daily reminders exist, no push token registration, no scheduled server send
      done when: push tokens are registered and a scheduled function sends the Day 1/3/7 lifecycle copy; copy passes fernando-adhd-ph-filter
      risk: integration

- [ ] RevenueCat paywall and IAP products
      why: PRD section 8 monetization; no paywall, subscription state, or purchase flow exists
      done when: RevenueCat is wired with the Plus monthly/annual products and a paywall screen gated behind the free-tier limits; verified on a device build
      risk: sensitive

- [ ] Crisis detection flow
      why: PRD 5.1 + risk table; app/crisis/index.tsx is a deliberate stub with a structural constraint comment forbidding any link or redirect until real content lands and PH legal counsel reviews (action item O1)
      done when: counsel-approved content and hotline routing (PH 1553, US 988, UK 116 123) land AND the structural-constraint block is lifted by Fernando; never auto-merged
      risk: sensitive

## Done

- [x] Task Shrinker: AI breakdown, difficulty slider, per-step timer, re-shrink
      why: PRD 5.1 must-have; full implementation in shrink.tsx + shrink-task edge fn
      risk: low
      sha: 789b422

- [x] AI Body-Double "Sit-With-Me" room: one-tap entry, greeting, 10-min check-ins, resume
      why: PRD 5.1 must-have (AI body-double is the v1 default per D1)
      risk: low
      sha: 789b422

- [x] Onboarding: welcome, first-shrink aha, name + notification time
      why: PRD 5.1 three-screen onboarding
      risk: low
      sha: 789b422

- [x] Streak counting and display (forgiving, non-punitive) + activity recording
      why: PRD 5.1 streak system, minus the auto-freeze piece (parked in Later)
      risk: low
      sha: 789b422

- [x] Local daily reminder notifications (streak-aware copy, deep-link to room)
      why: PRD 5.1 local nudge; server-push lifecycle parked in Later
      risk: low
      sha: 789b422

- [x] Add an explicit test that future-dated activity cannot inflate a streak
      why: streak.ts silently drops future dates; this is a security property (a client clock or forged date must not grant streak) but it is only covered as a side-effect, never asserted
      done when: a new case in apps/mobile/src/features/streak/streak.test.ts asserts computeStreak(["2099-01-01"], "2026-06-24") returns currentStreak 0 and totalDays 0, and `bun test` is green with no production change
      risk: low
      sha: ffd2a5c

- [x] Make display-name length validation count Unicode code points, matching the DB
      why: validateDisplayName uses String.length (UTF-16 code units) while the DB CHECK uses char_length (code points), so names with emoji/surrogate pairs can pass the client and fail the DB insert (or be rejected when the DB would accept). The client must agree with the constraint it guards
      done when: validateDisplayName in apps/mobile/src/lib/profile-validators.ts counts code points (e.g. [...name].length); apps/mobile/src/lib/profile.test.ts gains a case where UTF-16 length and code-point count differ and asserts the validator agrees with a 50 code-point limit; all existing profile tests stay green under `bun test`
      risk: low
      sha: ffd2a5c

- [x] Pin the reminder-copy day-count boundary against fractional inputs
      why: reminderBody floors daysThisWeek, so sub-integer inputs (a future refactor passing a ratio) would silently change the copy shown; the floor-clamp contract should be locked by a test
      done when: apps/mobile/src/lib/reminders-copy.test.ts asserts reminderBody(0.9) equals the zero-activity line and reminderBody(1.0) equals the "1 of 7 days" line; `bun test` green, no production change
      risk: low
      sha: 852c654
