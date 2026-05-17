// Cloudflare Pages Function. Reachable at /waitlist on getotterly.com.
// Same-domain endpoint so no CORS needed from the marketing page.
//
// Secrets required (set in Cloudflare Pages dashboard → Settings → Environment variables):
//   RESEND_API_KEY        from resend.com/api-keys
//   RESEND_AUDIENCE_ID    UUID of the "Otterly Waitlist" audience created
//                         once in resend.com/audiences

interface Env {
  RESEND_API_KEY: string;
  RESEND_AUDIENCE_ID: string;
}

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

function isValidEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) &&
    value.trim().length <= 254
  );
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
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

  let payload: { email?: unknown };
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
    return json(200, { success: true });
  }

  // Treat duplicate-contact as success from the user's perspective.
  const text = await resendRes.text();
  if (resendRes.status === 422 && /already.*exist/i.test(text)) {
    return json(200, { success: true });
  }

  let resendError = "Could not save right now. Try again in a minute.";
  try {
    const parsed = JSON.parse(text);
    if (parsed?.message && typeof parsed.message === "string") {
      resendError = parsed.message;
    }
  } catch {
    // Keep the friendly default.
  }
  return json(502, { error: resendError });
};
