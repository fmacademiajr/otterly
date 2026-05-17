# Otterly waitlist landing page

Static single-page site plus a Cloudflare Pages Function that captures emails to a Resend Audience. Deploys to Cloudflare Pages.

## Files

- `index.html` — the page (mobile-first, ~190 lines including styles and script)
- `functions/waitlist.ts` — Cloudflare Pages Function at `/waitlist`. Forwards emails to Resend Audiences API.
- `images/` — persona portraits used in the Who-it-is-for section
- `_redirects` — Cloudflare Pages redirect rules (empty by default)
- `package.json` — local dev script

## Before first deploy

### 1. Create the Resend Audience

1. Sign up at https://resend.com if not already
2. Sidebar → Audiences → Create audience → name it exactly `Otterly Waitlist`
3. Copy the audience UUID from the URL or audience detail page
4. Sidebar → API Keys → Create API Key. Permission: Full access (or scoped to Audiences if Resend offers granular permissions)
5. Save both values to your password manager. Do NOT paste them anywhere insecure
6. (Optional, only needed when you want to SEND emails to the audience): verify your sending domain in Resend by adding the DNS records to Cloudflare. Not needed to ADD contacts.

### 2. Set Cloudflare Pages secrets

1. Cloudflare dashboard → Workers & Pages → your `otterly-waitlist` project
2. Settings → Environment variables → Production
3. Add variable `RESEND_API_KEY`, paste the value, click "Encrypt" so it is treated as a secret
4. Add variable `RESEND_AUDIENCE_ID`, paste the audience UUID, encrypt as well
5. Save

The function reads `env.RESEND_API_KEY` and `env.RESEND_AUDIENCE_ID` at runtime. Cloudflare injects them per request.

### 3. Deploy

Drag the `apps/web/` folder onto the Cloudflare Pages upload zone, OR (if you connected Git) push to `main`. Cloudflare detects the `functions/` directory automatically and compiles `waitlist.ts` into an edge function.

After deploy, test:

```bash
curl -X POST https://getotterly.com/waitlist \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

Expect `{"success":true}`. Open Resend Audiences dashboard, the test email is in the list.

## Local preview

```bash
cd apps/web
bunx serve .
```

The page renders but the form will fail when submitting against a local server (no functions runtime locally). For end-to-end testing, deploy to a preview Pages URL.

## Custom domain

Already pointed: `getotterly.com` → otterly-waitlist Pages project. DNS records live at Cloudflare. HTTPS automatic.

To add `www.getotterly.com`: Pages project → Custom domains → Set up a custom domain → enter `www.getotterly.com` → Cloudflare adds CNAME automatically. Pages will redirect www to apex.

## House style note

Copy on this page passed `fernando-adhd-ph-filter`. No streak language, no shame, no fire emoji. If you edit the page, run any new user-facing string through the filter before commit.

## Alternative backend (deprecated for this page)

`supabase/functions/waitlist/index.ts` is a Supabase Edge Function variant of the same logic. It is kept in the repo because the same pattern is useful inside the Otterly app (in-app feedback capture, etc) but the waitlist marketing page uses the Cloudflare Pages Function above to avoid a Supabase project dependency for a static-marketing endpoint.
