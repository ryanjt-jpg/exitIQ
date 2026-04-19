import express from "express";
import { supabaseAdmin } from "../lib/supabase.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Math.min(Number(req.query.limit || 20), 100);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabaseAdmin
    .from("interviews")
    .select("id, session_id, summary, themes, sentiment, messages, created_at, completed", { count: "exact" })
    .eq("org_id", req.org.id)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (req.query.sentiment) {
    query = query.eq("sentiment", req.query.sentiment);
  }

  if (req.query.theme) {
    query = query.contains("themes", [String(req.query.theme)]);
  }

  const { data, count, error } = await query;
  if (error) {
    return res.status(500).json({ error: "Failed to load responses" });
  }

  return res.json({
    items: data,
    pagination: { page, limit, total: count || 0 }
  });
});

export default router;
