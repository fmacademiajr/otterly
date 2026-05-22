# Phase 1 close Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take Phase 1 from Days-1-4-code-complete to verified-on-iPhone, with the Otterly app's own Supabase project provisioned and the full welcome → name → profile → home flow pressure-tested against a real backend, then `/retro` and `/ship`.

**Architecture:** Mostly operational sequence — provision Supabase, apply the existing init migration with the Block-D-learning workarounds baked in, generate types, fill `.env`, scaffold the D5 crisis placeholder route, then run a structured on-device verification covering all 10 success criteria from `docs/architecture/phase1-close-scope.md`. One real code change (crisis screen). Tests are pre-existing; we run them, do not add new ones, unless on-device verification surfaces a bug that warrants a regression test.

**Tech Stack:** Bun, Expo + Expo Router (file-based routing), Expo Go on iPhone, Supabase CLI (`bunx supabase`), Supabase Pro Postgres + RLS, Supabase Auth (anonymous), expo-secure-store, `@otterly/design-system` workspace package, `@otterly/types` workspace package.

**Scope fence:** The "Out of scope" list in `docs/architecture/phase1-close-scope.md` (lines 91-102) is a hard boundary. Do NOT pull in W1 carry-overs (Mac → VPS SSH, gbrain Block D retry, `/git-guardrails` replacement). Do NOT lift the auth gate into `(tabs)/_layout.tsx`. Do NOT scaffold the consent screen.

**File map:**
- Create: `apps/mobile/app/crisis/index.tsx` (D5 placeholder route, ~25 lines)
- Create (not committed, gitignored): `apps/mobile/.env` (Supabase URL + anon key)
- Modify (regenerate): `packages/types/src/database.ts` (auto-generated from Supabase schema; commit the regenerated file)
- Create: `docs/retros/W2.md` (Friday retro)
- Read-only / verify: `apps/mobile/src/lib/profile.test.ts` (11 tests, pre-existing; we only run them)

**Outputs persisted in this session beyond code:**
- Supabase project (created in dashboard, lives in cloud)
- Anonymous sign-ins enabled (dashboard toggle)
- DB password (in your password manager)
- Verification observations (in `docs/retros/W2.md`)

---

### Task 1: Pre-flight on Mac Mini

**Files:** none (read-only verification)

- [ ] **Step 1: Confirm repo state**

Run: `cd ~/code/otterly && git status && git log --oneline -3`
Expected: clean working tree, on branch `main`, last commit `5ce336a Phase 1 close: scope doc from /office-hours, post-review-pass`.

- [ ] **Step 2: Confirm Bun is installed**

Run: `bun --version`
Expected: any `1.x.x` version prints, no command-not-found.

- [ ] **Step 3: Confirm Supabase CLI is reachable via bunx**

Run: `bunx supabase --version`
Expected: a version number prints (e.g. `1.x.x`). First-time invocation may take ~15s while bunx fetches the CLI; that's fine.

- [ ] **Step 4: Reinstall workspace dependencies (defensive)**

Run: `bun install`
Expected: completes without errors. No new lockfile changes — if `bun.lock` ends up modified, stop and investigate before proceeding.

- [ ] **Step 5: Run the existing test suite as a baseline**

Run: `cd apps/mobile && bun test && cd -` (the project uses Bun's built-in test runner directly — there is no `test` script in `apps/mobile/package.json`)
Expected: 11 pass, 0 fail (the `validateDisplayName` suite shipped in `9a0bca6`). If any test fails here, stop — something regressed and you need to fix the baseline before continuing.

---

### Task 2: Provision Supabase project (dashboard work)

**Files:** none (cloud-side state)

- [ ] **Step 1: Generate a URL-safe DB password**

Run: `openssl rand -base64 32 | tr -d '/+=\n' | pbcopy && echo "Length: $(pbpaste | wc -c | tr -d ' ')"`
Expected: `Length: 32` (give or take a few — the point is no `/`, `+`, `=`, or newline). The password is now on your clipboard.

- [ ] **Step 2: Verify URL-safety of the clipboard contents**

Run: `pbpaste | grep -qE '[/+=]' && echo BAD || echo SAFE`
Expected: `SAFE`. If `BAD`, regenerate from Step 1. The Block D failure mode is unsafe chars in the pooler URL — this check exists to never re-burn that 45 minutes.

- [ ] **Step 3: Save the password to your password manager NOW**

Open your password manager. Create new entry: title `Otterly app Supabase DB`. Paste from clipboard. Save.

Do this before Step 4 — if you skip it and provisioning succeeds, you cannot easily recover the password without using the reset endpoint, which is the second Block D footgun.

- [ ] **Step 4: Create the project in the Supabase dashboard**

Open: https://supabase.com/dashboard/projects
Sign in: `fernando@fernandoacademiajr.com`
Click: `New project`
Organization: your personal org (same one that owns gbrain)
Name: `otterly-app`
Database password: paste from clipboard
Region: `East US (North Virginia)` (per D22 — US default)
Pricing plan: `Free` (try Free first per the open question in the scope doc; only upgrade to Pro if Block D symptoms reproduce)
Click: `Create new project`

- [ ] **Step 5: Wait for provisioning to finish**

Wait until the dashboard shows the project as ready (green dot, ~60-90 seconds). Do NOT click any password-reset link, do NOT delete-and-recreate if it feels slow.

- [ ] **Step 6: Enable Anonymous sign-ins**

In the sidebar: `Authentication` → `Providers` (or `Sign In / Up`)
Find: `Anonymous Sign-Ins` (it is OFF by default)
Toggle: ON
Save.

If you skip this step, `ensureAnonymousSession` in `apps/mobile/src/lib/session.ts` will throw on first onboarding submit and you will spend time debugging client code that is actually correct.

- [ ] **Step 7: Capture project ref, URL, and anon key**

Sidebar: `Project Settings` → `API`

Open a scratchpad (anything that is NOT a chat input and NOT a file you might commit) and write down:

```
PROJECT_REF=<the short ID, e.g. abcdefghijkl — from the URL or the "Reference ID" field>
SUPABASE_URL=<the full https URL>
SUPABASE_ANON_KEY=<the long "anon public" JWT>
```

You will use all three in Tasks 3 and 5.

---

### Task 3: Link and apply the init migration

**Files:**
- Read-only: `supabase/migrations/20260517000000_create_profiles.sql` (renamed from `00000000000000_init.sql` during execution because Supabase CLI auto-skips any migration with `init` in the filename)
- Read-only: `supabase/README.md` (the IPv4-first workaround note)

- [ ] **Step 1: Export the IPv4-first DNS workaround**

Run: `export NODE_OPTIONS="--dns-result-order=ipv4first"`
Expected: no output. This is in effect only for the current shell session — if you open a new terminal, re-export.

This is Block D learning #2 (per `supabase/README.md` lines 28-31 and `docs/retros/W1.md` line 45). Skip it and node's default IPv6-first resolution may stall against Supabase's pooler.

- [ ] **Step 2: Link the local repo to the new project**

Run (replace `<PROJECT_REF>` with the value from Task 2 Step 7):
```bash
bunx supabase link --project-ref <PROJECT_REF>
```
Paste the DB password when prompted (from clipboard or password manager).
Expected: `Finished supabase link.` within ~10 seconds.

If it hangs more than 30 seconds: kill with `Ctrl+C`, re-check that `NODE_OPTIONS` is still exported in this shell (`echo $NODE_OPTIONS` should show `--dns-result-order=ipv4first`), and retry.

- [ ] **Step 3: Push the migration**

Run: `bunx supabase db push`
Expected output includes something like:
```
Applying migration 20260517000000_create_profiles.sql...
Finished supabase db push.
```

- [ ] **Step 4: Verify the grant matrix**

Open the Supabase dashboard → `SQL Editor` → `New query`. Paste:
```sql
SELECT grantee, privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'public' AND table_name = 'profiles'
ORDER BY grantee, privilege_type;
```
Run.

Expected rows (`authenticated` gets exactly INSERT, SELECT, UPDATE — no DELETE; `anon` does NOT appear at all; `postgres` and `service_role` appear with full grants):
```
authenticated | INSERT
authenticated | SELECT
authenticated | UPDATE
postgres      | DELETE
postgres      | INSERT
postgres      | REFERENCES
postgres      | SELECT
postgres      | TRIGGER
postgres      | TRUNCATE
postgres      | UPDATE
service_role  | DELETE
service_role  | INSERT
service_role  | REFERENCES
service_role  | SELECT
service_role  | TRIGGER
service_role  | TRUNCATE
service_role  | UPDATE
```

If ANY row has `grantee = anon`: STOP. The migration's `revoke all from anon` did not stick. Investigate before continuing — this is a real RLS bypass risk.

- [ ] **Step 5: Verify RLS is enabled on the table**

In the same SQL editor, run:
```sql
SELECT relname, relrowsecurity
FROM pg_class
WHERE oid = 'public.profiles'::regclass;
```
Expected: one row, `profiles | t` (the `t` is Postgres boolean true).

If `relrowsecurity` is `f`: STOP. RLS is off and the policies are inert. Re-apply the migration before continuing.

- [ ] **Step 6: Verify the search_path hardening on the trigger function**

In the SQL editor, run:
```sql
SELECT proname, proconfig
FROM pg_proc
WHERE proname = 'set_updated_at' AND pronamespace = 'public'::regnamespace;
```
Expected: one row with `proconfig` containing `search_path=`. This confirms commit `670f7d1` (the `/cso` hardening) is live.

If `proconfig` is `NULL`, the migration applied an older version of the function. Investigate before continuing.

---

### Task 4: Generate TypeScript types

**Files:**
- Modify: `packages/types/src/database.ts`

- [ ] **Step 1: Capture the current state of the types file (if any)**

Run: `ls -la packages/types/src/database.ts 2>/dev/null && wc -l packages/types/src/database.ts 2>/dev/null || echo "file does not exist yet"`
Expected: either a line count, or "file does not exist yet."

- [ ] **Step 2: Generate types from the live schema**

Run: `bunx supabase gen types typescript --linked > packages/types/src/database.ts`
Expected: file written, no errors, ~30-60 lines for a single-table schema. The output is a `Database` type with `public.profiles.Row | Insert | Update` shapes.

- [ ] **Step 3: Inspect the generated types**

Run: `cat packages/types/src/database.ts | head -60`
Expected: types include `display_name: string | null`, `id: string`, `created_at: string`, `updated_at: string` (the `profiles` columns). If any column is missing or has the wrong nullability, the migration did not apply the schema you expected — STOP and investigate.

- [ ] **Step 4: Typecheck the mobile workspace**

Run: `bun --cwd apps/mobile typecheck` (alias for `tsc --noEmit` per `apps/mobile/package.json`)
Expected: 0 errors.

If errors surface in `apps/mobile/src/lib/profile.ts` (the file that imports from `@otterly/types`): the generated types may have a slightly different shape than what `profile.ts` expected. Two options — adjust `profile.ts` to match the generated types (preferred, types are the source of truth) OR re-check the migration. Do NOT hand-edit `packages/types/src/database.ts`; it is regenerated.

- [ ] **Step 5: Commit**

Run:
```bash
git add packages/types/src/database.ts
git commit -m "Phase 1 close: regenerate Supabase types after init migration apply"
```

---

### Task 5: Fill `apps/mobile/.env`

**Files:**
- Create (gitignored, not committed): `apps/mobile/.env`

- [ ] **Step 1: Copy the example file**

Run: `cp apps/mobile/.env.example apps/mobile/.env`
Expected: file created, no overwrite warning (the `.env` should not already exist; if it does, the previous Phase 1 work left state — review and merge).

- [ ] **Step 2: Edit `.env` with real values**

Open `apps/mobile/.env` in any editor. Replace:
- `EXPO_PUBLIC_SUPABASE_URL=https://YOUR-OTTERLY-APP-REF.supabase.co` → paste the `SUPABASE_URL` value from Task 2 Step 7
- `EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY` → paste the `SUPABASE_ANON_KEY` value from Task 2 Step 7

Save.

- [ ] **Step 3: Confirm `.env` is gitignored**

Run: `git status apps/mobile/.env`
Expected: NO output (the file is ignored). If `git status` shows the file as untracked: STOP. The root `.gitignore` line `.env` should cover this — check the gitignore and fix before proceeding.

- [ ] **Step 4: Sanity-check the env values from the shell**

Run: `grep -c '^EXPO_PUBLIC_SUPABASE_' apps/mobile/.env`
Expected: `2` (both vars present). If `0` or `1`, the file did not save correctly.

Run: `grep -E '^EXPO_PUBLIC_SUPABASE_URL=https://.+\.supabase\.co$' apps/mobile/.env | wc -l | tr -d ' '`
Expected: `1`. If `0`, the URL was pasted incorrectly (probably has trailing whitespace or wrong scheme).

---

### Task 6: Scaffold the D5 crisis placeholder route

**Files:**
- Create: `apps/mobile/app/crisis/index.tsx`

- [ ] **Step 1: Confirm the design-system tokens used below actually exist**

Run: `grep -nE 'crisisSurface|crisisText' packages/design-system/src/tokens/colors.ts`
Expected: two matches (lines defining `crisisSurface` and `crisisText`). These tokens were reserved for exactly this use case at design-system creation time.

If they are gone (someone refactored), update the file contents in Step 2 to use the closest equivalents — `colors.text` on `colors.background` would be the fallback.

- [ ] **Step 2: Create the file**

Create: `apps/mobile/app/crisis/index.tsx` with contents:

```tsx
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@otterly/design-system';

// Crisis flow placeholder per D5. The route exists so navigation paths
// are ready; real content (PH 1553, US 988, Samaritans 116 123) lands
// only after O1 closes with PH legal counsel review. Do NOT add hotline
// numbers here before then.
export default function CrisisScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Crisis routing under review</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.crisisSurface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  heading: {
    color: colors.crisisText,
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.semibold,
    lineHeight: typography.fontSize['2xl'] * typography.lineHeight.normal,
    textAlign: 'center',
  },
});
```

- [ ] **Step 3: Run the placeholder copy through `fernando-adhd-ph-filter`**

In Claude Code (in this repo), ask:
> "Run the user-facing string 'Crisis routing under review' through fernando-adhd-ph-filter and tell me whether it passes or needs revision."

Expected: the filter passes the string (no streak language, no shame, no fire emoji, no false-urgent tone). If it returns a revision, apply the revision and re-run Step 2's file with the revised string.

This is the CLAUDE.md gate: "Customer-facing copy must run through fernando-adhd-ph-filter before commit." Even a five-word placeholder counts. The discipline matters more than the outcome on this specific string.

- [ ] **Step 4: Typecheck the mobile workspace again**

Run: `bun --cwd apps/mobile typecheck` (alias for `tsc --noEmit` per `apps/mobile/package.json`)
Expected: 0 errors.

If errors mention a missing `crisisSurface` or `crisisText` export: Step 1 should have caught this. Recheck the design-system tokens file.

- [ ] **Step 5: Commit**

Run:
```bash
git add apps/mobile/app/crisis/index.tsx
git commit -m "Phase 1 close: scaffold crisis placeholder route per D5"
```

---

### Task 7: Start the Expo dev server and connect iPhone

**Files:** none (runtime verification)

- [ ] **Step 1: Confirm iPhone and Mac Mini are on the same WiFi**

On the iPhone: Settings → WiFi → confirm the network matches what the Mac Mini is on. If they differ, the LAN QR code in Step 3 will not work — you'll need the tunnel fallback.

- [ ] **Step 2: Confirm Expo Go is installed and signed in on the iPhone**

Open Expo Go on the iPhone. If it asks to sign in, sign in with the same account you'll use for EAS later (per O10). Sign-in is not strictly required to scan QR codes, but it makes future builds easier.

- [ ] **Step 3: Start the dev server**

Run (from the repo root):
```bash
bun --cwd apps/mobile start
```
Expected: Metro starts, prints a QR code in the terminal, and shows `Metro waiting on exp://<LAN-IP>:8081`. Keep this terminal open for the rest of Task 7-10.

- [ ] **Step 4: Scan the QR code with Expo Go**

iPhone → Expo Go → tap `Scan QR code` → point at the Mac Mini terminal.

Expected within 30-60 seconds: Metro shows `Bundling complete`, the iPhone shows the bundling progress bar, then the welcome screen renders.

If the iPhone fails to connect (timeout, network error): kill the dev server with `Ctrl+C`, restart with `bun --cwd apps/mobile start --tunnel`. The tunnel mode routes via Expo's relay, slower but works across networks.

- [ ] **Step 5: Verify the welcome screen render**

On the iPhone, confirm:
- The background is white (`colors.background` = `#FFFFFF`)
- The design-system Button is visible and tappable
- No red error screen (LogBox) at the top
- No yellow warning banner unless it's an unrelated Expo warning

In the Mac Mini terminal, confirm Metro shows no `Unable to resolve module` errors. If `@otterly/design-system` fails to resolve, the workspace wiring is broken — STOP and re-check `apps/mobile/metro.config.js` plus the `package.json` `dependencies`.

---

### Task 8: Verify the onboarding write flow end-to-end

**Files:** none (runtime verification)

- [ ] **Step 1: Tap into the name screen**

From the welcome screen, tap the Button that advances onboarding. Expected: navigation to `app/onboarding/name.tsx`, an input field is focused.

If tap does nothing: check the Button's onPress handler in `apps/mobile/app/onboarding/welcome.tsx`. This is a small bug to fix before continuing (Task 11 territory).

- [ ] **Step 2: Type and submit a display name**

Type: `Fernando`
Submit (whatever the submit affordance is — Button or keyboard return).

Expected: the screen advances to the home tab. The transition may take 1-3 seconds (anon sign-in + profile upsert + navigation).

- [ ] **Step 3: Confirm "Hi, Fernando" on the home tab**

The home tab should render `Hi, Fernando` as the heading. This proves:
- Anonymous sign-in returned a session (`ensureAnonymousSession`)
- The profile row was upserted (`saveDisplayName`)
- The home-tab auth gate at `app/(tabs)/index.tsx:14-58` fetched the profile back

If the screen shows an `ActivityIndicator` indefinitely: the profile fetch is stuck. Check the Metro console for network errors.

If it redirects back to `/onboarding/welcome`: the profile write failed OR the read failed. Check the Supabase dashboard logs (Settings → Logs) for the failing RLS check.

- [ ] **Step 4: Verify the row in the Supabase dashboard**

Dashboard → `Table Editor` → `profiles`
Expected: exactly one row with:
- `id`: a UUID (matches `auth.users.id` for the just-created anonymous user)
- `display_name`: `Fernando`
- `created_at`: today's timestamp (within the last few minutes)
- `updated_at`: same as `created_at`

If there are zero rows: the profile write was rejected (likely RLS — check Task 3 Step 4 again). If there are more than one: a previous run leaked state — delete the extras from the dashboard before continuing.

---

### Task 9: Verify session persistence across cold start

**Files:** none (runtime verification)

- [ ] **Step 1: Force-quit Expo Go on the iPhone**

iPhone → swipe up to open the app switcher → swipe Expo Go up to close.

(Don't just close to the home screen — fully force-quit, so the JS runtime and the in-memory session both die.)

- [ ] **Step 2: Reopen Expo Go and re-scan the QR**

Open Expo Go from the home screen → tap the project (it should be in recent projects) OR re-scan the QR from the Mac Mini terminal.

Expected within 30-60 seconds: Metro re-bundles (faster this time due to cache), the iPhone shows the home tab directly with `Hi, Fernando` — NO onboarding screens.

This proves `expo-secure-store` persisted the session and the auth gate at `(tabs)/index.tsx` saw both session + profile on cold start.

If it routes to `/onboarding/welcome` instead: secure-store is not persisting OR the session token expired (anon sessions are long-lived but check `apps/mobile/src/lib/supabase.ts` for the `persistSession: true` flag in the supabase-js client config).

---

### Task 10: Verify network-drop recovery

**Files:** none (runtime verification)

- [ ] **Step 1: Reset the local state on the iPhone**

In Expo Go: long-press the Otterly entry in the recent projects list → `Reload` (or fully reset via Settings → Clear data if the option exists).

Alternative cleaner reset: in the Mac Mini terminal running Expo, press `r` to force a reload of the JS bundle. This does NOT clear secure-store. To clear secure-store, uninstall and re-install Expo Go, OR add a temporary dev-only "reset" button to the home screen — but for a single verification this is overkill. Just delete the test profile from the Supabase dashboard (`Table Editor` → `profiles` → delete the row), then force-quit and reopen Expo Go. The auth gate's "session but no profile" branch (`index.tsx:55`) will redirect to onboarding.

- [ ] **Step 2: Enable airplane mode on the iPhone**

iPhone → Control Center → enable Airplane mode (and confirm WiFi also turns off, or turn it off manually if Airplane mode leaves WiFi on).

The iPhone is now fully offline. The Expo Go runtime is still loaded — only network requests will fail.

- [ ] **Step 3: Try to submit a name with no network**

In Expo Go: type a name on the onboarding/name screen, submit.

Expected behavior is ONE of:
- (a) `ensureAnonymousSession` succeeds locally (supabase-js may return a cached session) → `saveDisplayName` throws a network error → the screen shows an error state OR stays on the name screen
- (b) `ensureAnonymousSession` itself throws → the screen stays on the name screen

Either is acceptable. Capture which one you see (write the exact screen state into your scratch notes for the retro).

What is NOT acceptable: the screen advances to the home tab with no profile written. That would mean the navigation runs before the write resolves — a bug to fix in Task 11.

- [ ] **Step 4: Re-enable network and re-launch**

iPhone → Control Center → disable Airplane mode → reconnect to WiFi.
Force-quit Expo Go.
Reopen.

Expected: the app routes back into onboarding (either welcome or name) because no profile was persisted. The user can complete onboarding normally and arrive at the home tab.

If the app gets stuck in any in-between state (loading spinner forever, redirect loop, blank screen): write down the exact symptom for Task 11.

---

### Task 11: Fix anything that blocked Tasks 7-10

**Files:** depends on what bugs surfaced — most likely candidates:
- `apps/mobile/src/lib/session.ts` (session persistence, anonymous sign-in)
- `apps/mobile/src/lib/profile.ts` (write/read flow)
- `apps/mobile/app/(tabs)/index.tsx` (auth gate redirect logic)
- `apps/mobile/app/onboarding/name.tsx` (submit handler)

- [ ] **Step 1: Triage each verification gap**

For each issue found in Tasks 7-10, note in a scratchpad:
- (a) The exact symptom (what you saw vs what was expected)
- (b) Which file is the most likely owner
- (c) Whether it blocks Phase 1 close or can be deferred to Phase 2

If no issues: skip the rest of Task 11 entirely, jump to Task 12.

- [ ] **Step 2: For each blocking issue, follow the project debugging escalation**

Per the project CLAUDE.md: `mattpocock /diagnose → gstack /investigate → superpowers systematic-debugging`.

In Claude Code, start with: "Use /diagnose on this symptom: [paste exact symptom from Step 1]. The file most likely involved is [path from Step 1]."

If `/diagnose` does not produce a root cause in one pass, escalate to `/investigate`.

- [ ] **Step 3: Apply each fix as its own commit**

Each fix should be one logical change. After fix:
- Re-run `bunx --cwd apps/mobile tsc --noEmit` (must pass)
- Re-run `bun --cwd apps/mobile test` (still 11/11, plus any regression test you added)
- Re-run the specific verification step that surfaced the bug
- Commit:
```bash
git add <files>
git commit -m "Phase 1 close: fix <one-line bug description>"
```

- [ ] **Step 4: If a fix is non-trivial, add a regression test**

If the bug was in a unit-testable layer (`profile.ts`, `session.ts` — anything pure), write a failing test that reproduces it, confirm it fails (red), apply the fix, confirm it passes (green). Mattpocock `/tdd` is the right skill for this — fast, surgical, single-bug TDD.

If the bug was in an Expo Router screen or relied on real device behavior: skip the regression test (Phase 1 has no device-level test infra) and document the bug + fix in `docs/retros/W2.md` instead so it's recoverable from project memory.

- [ ] **Step 5: Re-run Tasks 7-10 (or just the affected step) to confirm green**

After each fix, re-run the verification step it was supposed to unblock. Do NOT skip re-verification — a fix that compiles but does not actually unblock is the most expensive thing to discover later.

---

### Task 12: Write the Week 2 retro

**Files:**
- Create: `docs/retros/W2.md`

- [ ] **Step 1: Create the retro file**

Create: `docs/retros/W2.md` with this structure, filling in your honest observations:

```markdown
# Week 2 retro (DATE)

Phase 1 close: provision Otterly app's Supabase project, verify the full onboarding flow end-to-end on iPhone via Expo Go, ship.

## What got done
- (list each completed task / verification step)

## What broke or surprised
- (especially: anything Block-D-flavored during provisioning; any drift between phase1-close-scope.md's verification points and what actually happened on-device; anything in fernando-adhd-ph-filter or design-system that surprised you)

## What is still open
- (anything from Tasks 11 that got deferred rather than fixed)
- (any Phase 2 prep you noticed while doing this work)

## Time and tool notes
- Estimated 3-4 human hours per the scope doc. Actual: X.Y hours.
- (any CC time burns, especially around iPhone verification re-runs)

## For Phase 2 (Task Shrinker)
- (concrete handoffs — what Phase 1 left in good shape for Phase 2, what plumbing might still need a second pass once it carries real product weight)
```

- [ ] **Step 2: Fill it in honestly**

Three-paragraph minimum. Be specific. Quote exact error messages or surprising console output. The point of the retro is to make project-memory queryable later — vague reflections do not query.

- [ ] **Step 3: Commit**

Run:
```bash
git add docs/retros/W2.md
git commit -m "Week 2 retro: Phase 1 close"
```

---

### Task 13: Ship

**Files:** none (this is a git operation)

- [ ] **Step 1: Confirm all verification points pass**

Read through `docs/architecture/phase1-close-scope.md` "Success criteria (the deliverable)" section. For each of the 10 numbered points, confirm you actually completed and observed it. If any point did NOT pass, return to Task 11 — do NOT ship a partially-verified Phase 1.

- [ ] **Step 2: Confirm clean working tree**

Run: `git status`
Expected: `nothing to commit, working tree clean` (all fixes from Task 11 and the retro from Task 12 are committed).

- [ ] **Step 3: Run the test suite one more time**

Run: `cd apps/mobile && bun test && cd -` (the project uses Bun's built-in test runner directly — there is no `test` script in `apps/mobile/package.json`)
Expected: 11/11 still passing (plus any regression tests added in Task 11). If anything is failing, stop — fix before pushing.

- [ ] **Step 4: Run typecheck one more time**

Run: `bun --cwd apps/mobile typecheck` (alias for `tsc --noEmit` per `apps/mobile/package.json`)
Expected: 0 errors.

- [ ] **Step 5: Invoke `/ship` in Claude Code (preferred) OR push directly**

In Claude Code, run: `/ship`. The gstack skill will detect this is a solo-on-main project, run tests, review the diff against `origin/main`, and push. Follow its prompts.

If `/ship` is unavailable or you prefer manual: `git push origin main`. The repo is solo on main, no PR workflow.

- [ ] **Step 6: Confirm push landed**

Run: `git log origin/main..HEAD`
Expected: empty (all local commits are pushed). If it prints anything, the push did not land — retry.

- [ ] **Step 7: Mark Phase 1 closed**

In Claude Code, ask gstack: `/context-save Phase 1 closed on (DATE), verified end-to-end on iPhone. Otterly app Supabase project provisioned. Crisis placeholder live. Next: Phase 2 Task Shrinker per PRD §5.6.`

This persists the close state for future sessions to find via context-restore.

---

## Self-review notes (for the executing engineer)

This plan covers all 10 success criteria and all 9 work items from `docs/architecture/phase1-close-scope.md`, in a slightly tighter sequence:

| Scope-doc work item | This plan |
|---|---|
| 1. Provision Supabase project | Task 2 |
| 2. Apply init migration | Task 3 |
| 3. Generate types | Task 4 |
| 4. Fill .env | Task 5 |
| 5. Scaffold crisis placeholder | Task 6 |
| 6. Run success-criteria verification | Tasks 7-10 |
| 7. Fix verification blockers | Task 11 |
| 8. Friday `/retro` | Task 12 |
| 9. `/ship` | Task 13 |

| Scope-doc success criterion | This plan |
|---|---|
| 1. `bun test` 11/11 pass | Task 1 Step 5, Task 13 Step 3 |
| 2. `db push` + `\dp` grants verify | Task 3 Steps 3-4 |
| 3. App boots + Metro bundles design-system | Task 7 Steps 4-5 |
| 4. welcome.tsx renders | Task 7 Step 5 |
| 5. name.tsx → session → profile write → / | Task 8 Steps 1-2 |
| 6. Home tab auth gate, "Hi, Fernando" | Task 8 Step 3 |
| 7. Force-quit + relaunch persistence | Task 9 |
| 8. Network-drop recovery | Task 10 |
| 9. Supabase dashboard shows the row | Task 8 Step 4 |
| 10. `/retro` to W2.md | Task 12 |

Out-of-scope items from the scope doc are not pulled in anywhere in this plan. Verify before executing.
