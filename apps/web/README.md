# Otterly waitlist landing page

Static single-page site. Plain HTML, CSS, vanilla JS. Deploys to Cloudflare Pages by dragging the folder into the dashboard. Wires to a Supabase Edge Function that adds emails to a Resend Audience.

## Files
- `index.html`: the page (mobile-first, ~190 lines including styles and script)
- `_redirects`: Cloudflare Pages redirect rules (empty by default)
- `package.json`: local dev script (`bun run dev` serves on localhost)

## Before first deploy

### 1. Create the Resend Audience
1. Sign up at https://resend.com if not already.
2. Verify your sending domain (otterly.app or whichever you own). Without verification Resend will not let you send confirmation emails later.
3. Go to Audiences in the dashboard. Create one named exactly `Otterly Waitlist`.
4. Copy the audience UUID from the URL or the audience detail page.
5. Generate an API key at https://resend.com/api-keys. Scope: Full access OR limited to the audience.
6. Save both values to your password manager. Do NOT paste them into chat or commit them.

### 2. Set Supabase secrets

The Otterly app Supabase project must exist (separate from gbrain). See `supabase/README.md` if not yet provisioned. Once it exists and you are linked:

```bash
bunx supabase secrets set RESEND_API_KEY="<your-api-key>"
bunx supabase secrets set RESEND_AUDIENCE_ID="<audience-uuid>"
```

The CLI reads the value silently if you omit the `=`. Even cleaner:

```bash
bunx supabase secrets set RESEND_API_KEY
# (paste value, press Enter)
```

### 3. Deploy the Edge Function

```bash
bunx supabase functions deploy waitlist
```

Verify with:

```bash
curl -X POST "https://<your-otterly-app-ref>.supabase.co/functions/v1/waitlist" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

You should get `{"success":true}`. Open the Resend Audiences dashboard. The test email should appear in the list.

### 4. Set the endpoint in index.html

Open `index.html` and change:

```js
const ENDPOINT = (window.OTTERLY_WAITLIST_ENDPOINT) || "https://YOUR-OTTERLY-APP-REF.supabase.co/functions/v1/waitlist";
```

Replace `YOUR-OTTERLY-APP-REF` with your real Supabase project ref. Save.

## Deploy to Cloudflare Pages

### Option A: drag-and-drop (fastest)
1. Cloudflare dashboard → Workers and Pages → Create application → Pages → Upload assets.
2. Project name: `otterly-waitlist`.
3. Drag the `apps/web/` folder into the upload area. Skip the `package.json` if Cloudflare flags it; the page is fully static.
4. Click Deploy. You get a URL like `otterly-waitlist.pages.dev`.

### Option B: from GitHub (recommended for ongoing edits)
1. Cloudflare dashboard → Workers and Pages → Create application → Pages → Connect to Git.
2. Pick the `fmacademiajr/otterly` repo.
3. Build settings:
   - Production branch: `main`
   - Build command: (leave empty)
   - Build output directory: `apps/web`
4. Save and deploy. Every push to `main` re-deploys.

## Point a custom domain

In Cloudflare Pages → your project → Custom domains → Set up a custom domain.

If the domain is registered at Cloudflare, the DNS records auto-add. If elsewhere, you need to point the apex (`otterly.app`) or subdomain (`www.otterly.app`) to the Cloudflare Pages CNAME they show you. Wait up to 24 hours for global propagation, usually live in minutes.

After the custom domain is live, optionally uncomment the http→https redirect in `_redirects`.

## House style note

Copy on this page passed `fernando-adhd-ph-filter`. No streak language, no shame, no fire emoji. If you edit the page, run any new user-facing string through the filter before commit.
