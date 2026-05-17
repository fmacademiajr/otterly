// Otterly waitlist Edge Function.
// Accepts POST { email }, adds the contact to a Resend Audience.
// Secrets required (set via `bunx supabase secrets set ...`):
//   RESEND_API_KEY        from resend.com/api-keys
//   RESEND_AUDIENCE_ID    UUID of the "Otterly Waitlist" audience created
//                         once in resend.com/audiences

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

// Server-side email validation. Loose RFC-ish check, intentionally permissive
// because Resend will reject truly bad addresses on its side.
function isValidEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) &&
    value.trim().length <= 254
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return json(405, { error: "Method not allowed." });
  }

  const apiKey = Deno.env.get("RESEND_API_KEY");
  const audienceId = Deno.env.get("RESEND_AUDIENCE_ID");
  if (!apiKey || !audienceId) {
    return json(500, {
      error: "Waitlist is not configured. Email Fernando directly.",
    });
  }

  let payload: { email?: unknown };
  try {
    payload = await req.json();
  } catch {
    return json(400, { error: "Send a JSON body with an email field." });
  }

  const raw = payload.email;
  if (!isValidEmail(raw)) {
    return json(400, { error: "That email looks off. Check it and try again." });
  }
  const email = raw.trim().toLowerCase();

  const resendRes = await fetch(
    `https://api.resend.com/audiences/${encodeURIComponent(audienceId)}/contacts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, unsubscribed: false }),
    },
  );

  if (resendRes.status === 200 || resendRes.status === 201) {
    return json(200, { success: true });
  }

  // Resend returns 422 for "contact already exists" on some endpoints.
  // Treat duplicate as a success from the user's perspective.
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
});
