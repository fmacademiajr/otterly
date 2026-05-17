# Phase 1 — Foundations: plan

`writing-plans` from superpowers, against `phase1-framing.md` in this directory. Build order, file structure, and the specific Claude Code commands that produce each artifact.

## Monorepo structure (proposed)

```
otterly/
  apps/
    mobile/                          # Expo app, the only app in Phase 1
      app/                           # Expo Router file-based routes
        _layout.tsx                  # Root layout, session provider
        index.tsx                    # Home (post-auth landing)
        onboarding/
          _layout.tsx
          welcome.tsx                # Step 0: app intro
          name.tsx                   # Step 1: user types their name (Block I test feature)
          consent.tsx                # Step 2: privacy + crisis-flow disclosure
        sign-in.tsx
        crisis/                      # Hard-stop placeholder per D5
          index.tsx
      src/
        lib/
          supabase.ts                # Supabase client singleton
          session.ts                 # Session hook
        components/
          (re-export from packages/design-system)
      app.json                       # Expo config
      eas.json                       # EAS build profiles
      package.json
      tsconfig.json
    # No web/ in Phase 1. Marketing site is later.
  packages/
    design-system/
      src/
        tokens/
          colors.ts                  # Color tokens
          typography.ts              # Type scale
          spacing.ts                 # Spacing scale
        components/
          Button.tsx                 # One real component
        index.ts
      package.json
      tsconfig.json
    types/
      src/
        database.ts                  # Supabase generated types
        index.ts
      package.json
      tsconfig.json
  supabase/
    config.toml                      # supabase CLI config
    migrations/
      00000000000000_init.sql        # profiles table + RLS policies
    seed.sql
  scripts/
    dev.sh                           # bun run dev shortcuts
  docs/                              # Already exists
  package.json                       # Root, defines workspaces
  bun.lock
  .gitignore
```

## Step-by-step build order (5-7 hours over the week)

### Day 1 (2 hours): Monorepo scaffold + design system stub
- Initialize Bun workspaces at the repo root: root `package.json` with `"workspaces": ["apps/*", "packages/*"]`.
- Create `packages/design-system/` with tokens (colors, typography, spacing) and a single Button.
- Create `packages/types/` (empty, fills up after Supabase types are generated).
- Verify `bun install` resolves cleanly.

Commands:
```
bun init -y
# Edit root package.json to add "workspaces"
mkdir -p packages/design-system/src/{tokens,components}
mkdir -p packages/types/src
# Write color/typography/spacing tokens by hand (small files)
# Write Button.tsx, ~50 lines
bun install
```

`/review` pass on the design-system package after writing. Commit.

### Day 2 (2 hours): Expo app scaffold
- `bunx create-expo-app apps/mobile --template tabs@latest` then trim back to two screens.
- Convert to Expo Router file-based routing (the latest template uses Router by default).
- Wire `packages/design-system` as a dependency.
- Render a placeholder onboarding/welcome screen using the Button component.
- Verify `bun --cwd apps/mobile start` boots and the QR-scanned app shows the welcome screen on iPhone.

Commands:
```
cd ~/code/otterly
bunx create-expo-app apps/mobile --template tabs@latest
# Trim to apps/mobile/app/{index.tsx, onboarding/welcome.tsx}
# Add packages/design-system to apps/mobile/package.json dependencies
bun install
bun --cwd apps/mobile start
```

`/qa` browser test will skip (no web target). Manual iPhone QA via Expo Go.

### Day 3 (2 hours): Supabase schema + auth
- `bunx supabase init` at repo root.
- Write `supabase/migrations/00000000000000_init.sql`:
  ```sql
  create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    display_name text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
  );

  alter table public.profiles enable row level security;

  create policy "users read own profile"
    on public.profiles for select
    using (auth.uid() = id);

  create policy "users write own profile"
    on public.profiles for insert
    with check (auth.uid() = id);

  create policy "users update own profile"
    on public.profiles for update
    using (auth.uid() = id);
  ```
- `/cso security audit` on the migration. Human gate before commit.
- Apply migration to the Otterly app's Supabase project (NOT the gbrain project — that is a separate Supabase project).
- Generate TypeScript types: `bunx supabase gen types typescript > packages/types/src/database.ts`.

### Day 4 (1 hour): Auth flow wiring
- Add `supabase-js` to `apps/mobile`.
- Create `apps/mobile/src/lib/supabase.ts` singleton.
- Create `apps/mobile/src/lib/session.ts` hook using Supabase Auth `onAuthStateChange`.
- Onboarding flow: sign in anonymously first (Supabase Auth anonymous sign-in), capture name on `onboarding/name.tsx`, write profile row.
- Home screen at `app/index.tsx` reads profile and shows "Hi, <name>".

### Day 5 (Friday, 30 min): /retro
- `/retro` → `docs/retros/W1.md`. Honest reflection on what slowed us, what worked.

## What gets skipped vs the playbook v3 W1 list

The playbook lists `/autoplan` and `/ship` from gstack. Both are useful but for Phase 1 the writing-plans output here is enough. Reserve `/autoplan` for Phase 2-3 when the work multi-tracks. Reserve `/ship` for the first real release in Phase 7.

## Supabase project provisioning question (DEPENDS on Block D outcome)

The "Otterly app" Supabase project (where user data lives) is SEPARATE from the gbrain Supabase project (where project knowledge lives, D15).

The Otterly app Supabase project does not exist yet. It needs to be created before Day 3. Since Block D ran into pooler/SCRAM/IPv6 issues today, treat the Otterly Supabase project the same way: create via dashboard (not API), save the password immediately, prefer the IPv4 add-on or IPv4-first DNS resolution from the start.

## Methodology overlap matrix applied

| Day | Skill | Source |
|---|---|---|
| 1 | `/review` after design system | gstack |
| 2 | `/qa` (manual iPhone QA, since no web target) | gstack / mattpocock |
| 3 | `/cso` security audit on RLS migration | gstack |
| 4 | `/tdd` on session hook unit tests | mattpocock |
| 5 | `/retro` | gstack |

## Gates (human approval required)

- Migrations land only after `/cso` passes AND human reviews.
- Crisis flow content (PH hotlines, language) does not ship until O1 closes.
- Anything user-facing must pass `fernando-adhd-ph-filter` even if it is a placeholder (the filter will flag streak/shame patterns early).
