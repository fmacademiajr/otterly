# Otterly waitlist landing page

Static single-page site (Cloudflare Pages) plus a Cloudflare Worker that captures emails to a Resend Audience.

## Files

- `index.html`: the page (mobile-first). Form posts to the Worker URL.
- `images/`: persona portraits used in the Who-it-is-for section
- `_redirects`: Cloudflare Pages redirect rules
- `package.json`: local dev script

The Worker lives at `../waitlist-worker/` (separate apps folder, not part of the Pages deploy).

## Architecture

- Static page deploys to Cloudflare Pages project `otterly-waitlist`, custom domain `getotterly.com`.
- Form submits to standalone Cloudflare Worker `otterly-waitlist-api` at `https://otterly-waitlist-api.fernando-856.workers.dev`.
- Worker forwards to Resend Audiences API.

Pages Functions were the original design but the Functions runtime did not register on this account after multiple deploy attempts. Switched to a standalone Worker. See `../waitlist-worker/waitlist.js`.

## Setting the Worker secrets

Run these in your terminal from `apps/waitlist-worker/`:

```bash
cd ~/code/otterly/apps/waitlist-worker
npx wrangler@3 secret put RESEND_API_KEY --name otterly-waitlist-api
# paste the Resend API key when prompted

npx wrangler@3 secret put RESEND_AUDIENCE_ID --name otterly-waitlist-api
# paste the Otterly Waitlist audience UUID when prompted
```

Or use the Cloudflare dashboard: Workers & Pages → otterly-waitlist-api → Settings → Variables and Secrets.

## Deploying

Static site:

```bash
cd ~/code/otterly/apps/web
npx wrangler@3 pages deploy . --project-name otterly-waitlist --branch main --commit-dirty=true
```

Worker:

```bash
cd ~/code/otterly/apps/waitlist-worker
npx wrangler@3 deploy /Users/fernandoacademiajr/code/otterly/apps/waitlist-worker/waitlist.js \
  --name otterly-waitlist-api --compatibility-date 2026-05-17
```

## Smoke test

```bash
curl -X POST https://otterly-waitlist-api.fernando-856.workers.dev \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

Expect `{"success":true}`. Check the Resend Audiences dashboard, the test email is in `Otterly Waitlist`.

If secrets are not set yet, expect `{"error":"Waitlist is not configured yet. Try again later."}` with HTTP 500.

## Local preview

```bash
cd apps/web
bunx serve .
```

The page renders but the form fails locally (Worker is hosted, not local).

## Custom domain

`getotterly.com` is bound to the `otterly-waitlist` Pages project. DNS at Cloudflare. HTTPS automatic.

## House style note

Copy on this page passed `fernando-adhd-ph-filter`. No streak language, no shame, no fire emoji. If you edit the page, run any new user-facing string through the filter before commit.

## Alternative backend (kept as reference)

`supabase/functions/waitlist/index.ts` is a Supabase Edge Function variant of the same logic. Kept in the repo because the pattern is useful inside the Otterly app (in-app feedback capture, etc), but the waitlist marketing page uses the Cloudflare Worker above.
