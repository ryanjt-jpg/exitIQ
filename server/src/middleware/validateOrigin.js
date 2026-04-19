import { supabaseAdmin } from "../lib/supabase.js";

export async function validateOrigin(req, res, next) {
  const apiKey = req.body?.apiKey || req.headers["x-api-key"];
  if (!apiKey) {
    return res.status(400).json({ error: "Missing apiKey" });
  }

  const { data: org, error } = await supabaseAdmin
    .from("organizations")
    .select("id, domains")
    .eq("api_key", apiKey)
    .maybeSingle();

  if (error || !org) {
    return res.status(401).json({ error: "Invalid apiKey" });
  }

  const requestOrigin = req.headers.origin || "";
  const isLocalDev = !requestOrigin || requestOrigin.includes("localhost") || requestOrigin.includes("127.0.0.1");

  const domains = org.domains || [];
  const allowed = domains.some((domain) => requestOrigin.includes(domain));

  if (!isLocalDev && !allowed) {
    return res.status(403).json({ error: "Origin not allowed" });
  }

  req.orgId = org.id;
  next();
}
