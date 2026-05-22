// Cloudflare Worker. Standalone deployment, not Pages Functions.
// Deployed as: otterly-waitlist-api.fernando-856.workers.dev
// Called cross-origin from https://getotterly.com, so CORS headers matter.
//
// Secrets (set via: npx wrangler@3 secret put NAME --name otterly-waitlist-api):
//   RESEND_API_KEY        from resend.com/api-keys
//   RESEND_AUDIENCE_ID    UUID of the "Otterly Waitlist" audience
//
// Domain verification on resend.com/domains is required for confirmation
// emails to actually deliver. Until verified, the audience-add still works,
// the confirmation send silently fails, and the signup still succeeds.

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const FROM_ADDRESS = "Otterly <hello@getotterly.com>";
const REPLY_TO = "fmacademia@gmail.com";
const SUBJECT = "You are on the Otterly waitlist";

const TEXT_BODY = `Hi,

You are on the Otterly waitlist.

Otterly is body-doubling for ADHD brains, on your phone. It sits with you while you start hard tasks. Launching in the Philippines first in 2026.

I will email you when Otterly is ready for early users. No spam between now and then.

If you want to share what made you sign up, hit reply.

Fernando Academia Jr.
Building Otterly
Manila, Philippines
`;

const HTML_BODY = `<!doctype html>
<html><body style="font-family: -apple-system, system-ui, sans-serif; font-size: 16px; line-height: 1.5; color: #1b1c1c; max-width: 560px; margin: 0 auto; padding: 24px;">
<p>Hi,</p>
<p>You are on the Otterly waitlist.</p>
<p>Otterly is body-doubling for ADHD brains, on your phone. It sits with you while you start hard tasks. Launching in the Philippines first in 2026.</p>
<p>I will email you when Otterly is ready for early users. No spam between now and then.</p>
<p>If you want to share what made you sign up, hit reply.</p>
<p>Fernando Academia Jr.<br>Building Otterly<br>Manila, Philippines</p>
</body></html>`;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

function isValidEmail(value) {
  return (
    typeof value === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) &&
    value.trim().length <= 254
  );
}

async function sendConfirmationEmail(env, email) {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_ADDRESS,
        to: [email],
        reply_to: REPLY_TO,
        subject: SUBJECT,
        text: TEXT_BODY,
        html: HTML_BODY,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      console.log("Confirmation email failed:", res.status, body);
    }
  } catch (err) {
    console.log("Confirmation email error:", err && err.message);
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== "POST") {
      return json(405, { error: "Method not allowed." });
    }

    if (!env.RESEND_API_KEY || !env.RESEND_AUDIENCE_ID) {
      return json(500, {
        error: "Waitlist is not configured yet. Try again later.",
      });
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json(400, { error: "Send a JSON body with an email field." });
    }

    const raw = payload.email;
    if (!isValidEmail(raw)) {
      return json(400, { error: "That email looks off. Check it and try again." });
    }
    const email = raw.trim().toLowerCase();

    const resendRes = await fetch(
      `https://api.resend.com/audiences/${encodeURIComponent(env.RESEND_AUDIENCE_ID)}/contacts`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, unsubscribed: false }),
      },
    );

    if (resendRes.status === 200 || resendRes.status === 201) {
      await sendConfirmationEmail(env, email);
      return json(200, { success: true });
    }

    const text = await resendRes.text();
    if (resendRes.status === 422 && /already.*exist/i.test(text)) {
      // Duplicate signup. Do not re-send the confirmation email.
      return json(200, { success: true });
    }

    let resendError = "Could not save right now. Try again in a minute.";
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed.message === "string") {
        resendError = parsed.message;
      }
    } catch {
      // keep friendly default
    }
    return json(502, { error: resendError });
  },
};
