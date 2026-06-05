// Otterly delete-account Edge Function.
// Apple App Store Guideline 5.1.1(v): apps with account creation must offer
// in-app account deletion. Verifies the caller's JWT, then deletes that user
// with the service role. auth.users cascades wipe profiles, tasks, steps,
// activity, and body-double sessions.
// Deploy with: bunx supabase functions deploy delete-account --no-verify-jwt

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return json(405, { error: "Method not allowed." });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return json(401, { error: "Missing authorization." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return json(500, { error: "Server misconfiguration." });
  }

  // Identify the caller from their own JWT. The only account this function
  // can ever delete is the one making the request.
  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: authError } = await callerClient.auth.getUser();
  if (authError || !userData?.user) {
    return json(401, { error: "Not authenticated." });
  }

  const adminClient = createClient(supabaseUrl, serviceKey);
  const { error: deleteError } = await adminClient.auth.admin.deleteUser(
    userData.user.id,
  );
  if (deleteError) {
    console.error("deleteUser failed:", deleteError.message);
    return json(500, { error: "Could not delete the account. Try again." });
  }

  return json(200, { deleted: true });
});
