# Phase 1 — /cso security audit on the init migration

Audit subject: `supabase/migrations/00000000000000_init.sql`
Auditor: agent applying gstack `/cso` methodology (RLS focus subset, full infrastructure scan deferred until there is infrastructure)
Date: 2026-05-17
Status: PASS WITH MEDIUM-PRIORITY RECOMMENDATIONS. Migration is safe to apply but two function-hygiene fixes are recommended before the next migration adds anything more sensitive.

## Scope
The migration creates one table (`public.profiles`), one trigger function (`public.set_updated_at`), one trigger, three RLS policies, and explicit role grants. Phase 1 only. This audit covers:

- RLS correctness (the load-bearing security control)
- Trigger function hygiene
- Role privilege grants
- PII handling per D8 (plaintext storage with strong RLS)
- SQL injection surface (none — migration is static)
- Cascade and delete semantics

Out of scope (no infrastructure to audit yet): secrets archaeology, CI/CD pipeline, dependency supply chain, network controls, MFA, backups.

## Findings

### PASS — RLS enabled and policies key on `auth.uid()`
`alter table public.profiles enable row level security;` is present. Three policies exist (select, insert, update) and each ties to `auth.uid() = id` either in `using` or `with check`. No policy grants access to other users' rows. Verified by inspection.

### PASS — anon role has no access
`revoke all on public.profiles from anon;` makes the intent explicit even though Supabase's default revokes anon writes. No policy targets the anon role, so the revoke is the only reason anon is locked out — that is correct.

### PASS — No delete policy by design
Deletes are not exposed to client code. Per the migration comment, deletes cascade from `auth.users` when an account is removed via Supabase Auth admin. Application code never issues `DELETE FROM profiles` and the absence of a delete RLS policy enforces that boundary.

### PASS — `with check` on insert prevents identity spoofing
The insert policy uses `with check (auth.uid() = id)`, which means a malicious authenticated user cannot insert a profile row claiming another user's UUID as id. Primary key + foreign key to `auth.users(id)` adds defense-in-depth.

### PASS — Display name constraint is reasonable
`check (length(trim(display_name)) between 1 and 50)` rejects empty and overlong values. Mirror constraint in `apps/mobile/src/lib/profile.ts validateDisplayName` keeps client and database in sync — when they drift, the database wins.

### MEDIUM — Trigger function `set_updated_at` has no explicit `search_path`
The function does not specify `set search_path = ''` or similar. In modern Supabase with `pg_catalog, public` as the default and no `SECURITY DEFINER` flag, this is unlikely to be exploitable today. But the broadly recommended pattern is to lock the path so a future migration that introduces a malicious schema cannot intercept `now()` or `pg_catalog` symbols.

Recommended fix in a follow-up migration (do not edit the init migration — it has not been applied yet so we can amend it before the first push):

```sql
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;
```

Decision: amend the init migration in place since it has never been applied. See PR-style suggested edit below.

### MEDIUM — `created_at` is user-controllable on insert
The insert policy does not constrain `created_at`, only `id`. A client could send a row with `created_at = '1970-01-01'`. Not a vulnerability but a data-integrity concern. Cheap fix: drop the column default and write `created_at` in a `before insert` trigger so it is always `now()`, ignoring user input.

Phase 1 risk: low (single-screen onboarding, no use of `created_at` in product logic yet). Phase 2+ risk: higher when retention queries start filtering by `created_at`. Recommended to fix before Phase 4 paywall work.

### LOW — Verify Supabase defaults at apply time
Supabase frequently updates default privilege grants. Before `bunx supabase db push` runs against the live project, run `\dp public.profiles` after apply to verify:
- `authenticated` has `arwd` (insert, update, select) — wait, we did NOT grant delete. Expected `arw` only.
- `anon` has nothing.
- `service_role` has full access (bypasses RLS).

### INFO — Crisis flow column scoping (D5 dependency)
The migration creates no crisis-related columns. The `apps/mobile/src/crisis/` folder per D5 is screen-level only. When real crisis-flow tracking is added (after O1 closes with PH legal counsel review), audit the schema separately — that data is sensitive.

### INFO — PII inventory
Current PII surface:
- `auth.users.email` (managed by Supabase, not our schema)
- `public.profiles.display_name` (free-text, potentially real names)
- `auth.users.id` (UUID, not in itself PII but identifies the user)

Phase 1 PII handling is acceptable under D8 (plaintext storage protected by RLS). Zero-knowledge end-to-end is deferred to v3.

## Recommended in-place edit to the init migration

Replace the trigger function block in `supabase/migrations/00000000000000_init.sql` with the hardened version that sets explicit search_path. Since the migration has never been applied, amending in place is safe.

```sql
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;
```

This is the only required change before the migration is safe to apply.

## Gate decision
Migration may be applied AFTER the `search_path` fix is committed. The `created_at` data-integrity finding is recommended for a follow-up migration before Phase 4. No HIGH severity findings.
