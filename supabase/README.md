# Otterly Supabase

This directory holds migrations and config for the **Otterly app** Supabase project (where user data lives). This is **separate** from the gbrain Supabase project (where project knowledge lives, per decisions log D15).

## Project provisioning (not done yet)

The Otterly app Supabase project must be created via the dashboard before any migration can be applied. Per lessons learned during Block D (see `~/.claude/projects/-Users-fernandoacademiajr/memory/reference_supabase_gbrain_setup.md`):

1. Browser: https://supabase.com/dashboard → New project
2. Name: `otterly-app`. Region: `ap-southeast-1` (Singapore). Tier: Pro (same org as gbrain).
3. **Save the database password to your password manager AT THE CREATION SCREEN.** Supabase only shows it once.
4. Wait ~90 seconds for the project to be healthy.
5. Note the project ref (the 20-char id in the URL).

## Local CLI setup

```
bunx supabase init             # only if config.toml does not exist yet
bunx supabase link --project-ref <otterly-app-ref>
```

## Applying migrations

```
bunx supabase db push          # applies migrations to the linked project
```

If you hit the same IPv6 / SCRAM issues we hit on gbrain, prepend Node DNS resolution order to force IPv4:

```
NODE_OPTIONS="--dns-result-order=ipv4first" bunx supabase db push
```

## Generating TypeScript types

After migrations apply, regenerate types so the mobile app can import strongly-typed table rows:

```
bunx supabase gen types typescript --linked > packages/types/src/database.ts
```

## Current migrations

- `20260517000000_create_profiles.sql` — creates `profiles` table with RLS scoped to `auth.uid()`. Run `/cso security audit` on this before applying. (Originally named `00000000000000_init.sql`; renamed during Phase 1 close because the Supabase CLI auto-skips any migration file with `init` in its name as a template.)
