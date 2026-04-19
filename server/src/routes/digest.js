import express from "express";
import { emailEnabled } from "../config.js";
import { requireAuth } from "../middleware/auth.js";
import { supabaseAdmin } from "../lib/supabase.js";
import { buildDigest } from "../services/digest.js";
import { sendDigestEmail } from "../services/email.js";

const router = express.Router();

router.post("/generate", requireAuth, async (req, res) => {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: interviews, error } = await supabaseAdmin
    .from("interviews")
    .select("summary, themes, sentiment, messages, created_at")
    .eq("org_id", req.org.id)
    .eq("completed", true)
    .gte("created_at", weekAgo)
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(500).json({ error: "Failed to fetch interviews" });
  }

  if (!interviews?.length) {
    return res.status(400).json({ error: "No interviews in the last 7 days" });
  }

  const digest = await buildDigest(interviews, req.org.name);

  const weekOf = new Date(now);
  weekOf.setDate(weekOf.getDate() - weekOf.getDay());

  const { data: saved, error: saveError } = await supabaseAdmin
    .from("digests")
    .insert({
      org_id: req.org.id,
      week_of: weekOf.toISOString().slice(0, 10),
      content: digest.markdown,
      top_themes: digest.topThemes,
      sent_stats: digest.sentStats
    })
    .select("id, created_at")
    .single();

  if (saveError) {
    return res.status(500).json({ error: "Failed to save digest" });
  }

  if (emailEnabled && Array.isArray(req.org.digest_emails) && req.org.digest_emails.length > 0) {
    const subject = `ExitIQ: ${interviews.length} cancellations last week at ${req.org.name} - here's why`;
    await sendDigestEmail({
      to: req.org.digest_emails,
      subject,
      markdown: digest.markdown
    });
  }

  return res.json({ digestId: saved.id, createdAt: saved.created_at, emailed: emailEnabled });
});

export default router;
