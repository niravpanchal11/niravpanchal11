// CORS + JSON helpers shared by the edge functions

// Comma-separated list of allowed browser origins, e.g.
// "https://niravpanchal.me,https://niravpanchal11.github.io". "*" allows any.
const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "*")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  const allowOrigin = allowed.includes("*") ? "*" : allowed.includes(origin) ? origin : allowed[0] ?? "";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

export function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), "Content-Type": "application/json" },
  });
}

// Returns a response for CORS preflight / wrong method / missing key, or null to continue.
export function guard(req: Request): Response | null {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  if (req.method !== "POST") return json(req, { success: false, message: "Method not allowed" }, 405);

  // The site sends the project's publishable key in the `apikey` header.
  // If PORTFOLIO_API_KEY is set (the deploy workflow sets it to the publishable key),
  // require it to match. Names starting with SUPABASE_ are reserved by Supabase.
  const expected = Deno.env.get("PORTFOLIO_API_KEY");
  if (expected && req.headers.get("apikey") !== expected) {
    return json(req, { success: false, message: "Unauthorized" }, 401);
  }
  return null;
}
