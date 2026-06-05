# Otterly build session handoff (2026-06-05)

Continuation notes for a fresh session. Read this plus the memory files
(MEMORY.md auto-loads) before resuming.

## Where it stands

Phase 2 wedge is LIVE, retrained, branded, and polished. The full loop works in
browser dev against live prod: onboarding (welcome → first shrink → name, name
SKIPPABLE → home) → Shrink tab (Gemini 2.5 Flash returns 3-7 ADHD-tuned steps,
charge dial easy/medium/hard, emotion-first intro on hard tasks, per-step
5/10/25 timer, one-tap re-shrink) → activity recorded → Home streak card +
current task → gentle finished states (shared CompletionCard, FadeInDown).

The design system is locked in DESIGN.md (root) and fully implemented:
- Brand: calm/refined-organic, muted teal hero (NOT purple), warm sand accent,
  otter/calm-water motif. "Calm, starting feels possible."
- Fonts wired: Fraunces (display + italic warm moments), General Sans (body/UI,
  global Text default, bundled ttf), DM Sans tabular (numbers).
- Full dark mode: manual Light/Dark toggle in Settings (persisted, AsyncStorage
  key `otterly.theme`). ThemeProvider/useTheme/useThemedStyles live in the
  design-system package. Nav chrome themed too. System-following deliberately
  NOT wired.
- CLAUDE.md requires reading DESIGN.md before any UI work.

## Dev loop (no phone needed)

- `cd ~/code/otterly/apps/mobile && bun start` → http://localhost:8081.
- After adding native deps or font assets: restart Metro with `--clear`
  (hot reload won't pick them up).
- GOTCHA (cost a debugging loop): packages/design-system declares react in
  devDependencies, so Bun gives it its own copy. metro.config.js has a resolver
  pinning react/react-native to the app copy — without it, hooks in package
  components throw "Invalid hook call". Don't remove that resolver.
- Visual QA: gstack browse drives the real flow. Screenshots land in /tmp,
  copy to ~/Desktop for Fernando.

## Backend (Supabase project tbggdwmrbdflemrnjvfq, linked)

- Tables: profiles (display_name now NULLABLE = skipped), tasks, task_steps,
  daily_activity. Owner-only RLS throughout.
- Edge function `shrink-task` deployed (verifies JWT itself, --no-verify-jwt).
  GEMINI_API_KEY is a Supabase secret. Free-tier 429 risk is real (~35 calls
  exhausted it once); fn returns a calm "busy" message. Paid tier is a wall.
- Migrations: 4 applied, Local==Remote. Hands-off path:
  `NODE_OPTIONS="--dns-result-order=ipv4first" bunx supabase db push`
- Prod-SQL: `bunx supabase db query --linked "<sql>"`. Test-data cleanup:
  `delete from auth.users where is_anonymous = true;` (cascades). Inspect first;
  destructive prod ops need Fernando's explicit per-batch OK. Prod CLEAN
  (all-zeros) as of 2026-06-05.

## Operating mode

- Decide product/design/impl autonomously; advisor at real decision points.
- Pushes to main + prod migrations: Fernando approves per batch (he says
  "push to main"). Commit freely; ask before pushing.
- Customer-facing copy through fernando-copy + fernando-adhd-ph-filter before
  commit. House style strictly.
- Verification honesty: claims are "web-verified, native correct-by-construction"
  until there's a device build.

## Walls (Fernando sets up, do NOT block)

- Custom SMTP for auth emails (REQUIRED before the OTP flows deliver, and
  before launch). Supabase built-in SMTP is team-member-only + ~2/hour, so the
  save-account / sign-in codes never arrive. Fix: verify getotterly.com as a
  sending domain in Resend (DNS records in Cloudflare), then Supabase dashboard
  -> Project Settings -> Auth -> SMTP: host smtp.resend.com, port 465, user
  "resend", password = Resend API key, sender no-reply@getotterly.com. The
  email templates already carry {{ .Token }} (done 2026-06-05).

- LiveKit (~$50/mo) → Phase 3 body-doubling, the differentiator. Build when it exists.
- Device path: Xcode install (~15GB) or Apple Developer ($99/yr). Unblocks
  reminders fire-test, voice input, real-device QA. Parked 2026-06-03.
- Gemini paid tier (the 429 risk). https://ai.dev/rate-limit
- RevenueCat + store enrollment → paywall.

## In flight / next

- Store readiness block DONE 2026-06-06: identity (bundle ID com.getotterly.app,
  PERMANENT), in-app account deletion, email-OTP account flows (delivery walled
  on custom SMTP), Fraunces "O." icon set, listing draft in
  docs/store/app-store-listing.md. NOT done: per-user LLM rate limiting —
  deliberately deferred to pre-launch (needed before public, not before beta).

- Waitlist page rebrand (getotterly.com): capture WORKS (Resend secrets are
  set — the old "secrets pending" note is stale). Reskin to DESIGN.md pending.
  Repo: apps/web/index.html (page), apps/waitlist-worker/ (worker, untouched).
  Deploys: Cloudflare Pages `otterly-waitlist` via wrangler@3 (Node 20 pin).
- Reminders: built + persisted, web-verified; the notification actually FIRING
  needs a device build (wall).
- Phase 3 body-doubling: next per the plan, gated on LiveKit.

## Decisions of note

- D23: Home shows one active task, no list in v1.
- Skippable name shipped 2026-06-05 (migration 20260605000000): null
  display_name = skipped; Home greets "Hi there"; Settings hides the name card;
  NO add-a-name-later affordance in v1 (conscious cut).
- Dark mode supersedes DESIGN.md's original deferral (logged in DESIGN.md).
