import { supabaseAnon, supabaseAdmin } from "../lib/supabase.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Missing bearer token" });
  }

  const { data, error } = await supabaseAnon.auth.getUser(token);
  if (error || !data.user) {
    return res.status(401).json({ error: "Invalid auth token" });
  }

  const { data: org, error: orgError } = await supabaseAdmin
    .from("organizations")
    .select("id, name, user_id, plan, stripe_id, digest_emails")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (orgError || !org) {
    return res.status(403).json({ error: "Organization not found" });
  }

  req.user = data.user;
  req.org = org;
  next();
}
