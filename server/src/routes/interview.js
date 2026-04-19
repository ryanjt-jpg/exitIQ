import express from "express";
import { conductInterview, summarizeInterview } from "../services/claude.js";
import { env } from "../config.js";
import { supabaseAdmin } from "../lib/supabase.js";
import { apiKeyRateLimit, interviewStartRateLimit } from "../middleware/rateLimit.js";
import { validateOrigin } from "../middleware/validateOrigin.js";

const router = express.Router();

function sanitizeText(input) {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 500);
}

function extractError(error) {
  if (!error) return { message: "Unknown error" };
  return {
    message: error.message || "Unknown error",
    type: error.type || error.name,
    status: error.status || error.statusCode,
    code: error.error?.type || error.code
  };
}

async function queueSummary(interviewId, messages) {
  try {
    const result = await summarizeInterview(messages);
    await supabaseAdmin
      .from("interviews")
      .update({
        summary: result.summary,
        themes: result.themes,
        sentiment: result.sentiment,
        completed: true
      })
      .eq("id", interviewId);
  } catch (error) {
    console.error("Failed to summarize interview", extractError(error));
  }
}

router.post("/start", validateOrigin, apiKeyRateLimit, interviewStartRateLimit, async (req, res) => {
  const opening = "Hey, sorry to see you go. Before you leave - what's the main reason you're cancelling today?";

  const initialMessages = [{ role: "assistant", content: opening }];

  const { data, error } = await supabaseAdmin
    .from("interviews")
    .insert({
      org_id: req.orgId,
      messages: initialMessages
    })
    .select("session_id")
    .single();

  if (error) {
    return res.status(500).json({ error: "Could not start interview" });
  }

  return res.json({
    sessionId: data.session_id,
    message: opening
  });
});

router.post("/reply", apiKeyRateLimit, async (req, res) => {
  const sessionId = sanitizeText(req.body?.sessionId);
  const userMessage = sanitizeText(req.body?.message);

  if (!sessionId || !userMessage) {
    return res.status(400).json({ error: "sessionId and message are required" });
  }

  const { data: interview, error } = await supabaseAdmin
    .from("interviews")
    .select("id, messages, completed")
    .eq("session_id", sessionId)
    .maybeSingle();

  if (error || !interview) {
    return res.status(404).json({ error: "Interview not found" });
  }

  if (interview.completed) {
    return res.status(400).json({ error: "Interview already completed" });
  }

  const messages = [...(interview.messages || []), { role: "user", content: userMessage }];

  let reply;
  try {
    reply = await conductInterview(messages);
  } catch (claudeError) {
    const details = extractError(claudeError);
    console.error("Interview generation failed", details);

    if (env.NODE_ENV !== "production") {
      return res.status(502).json({ error: "Interview engine unavailable", details });
    }

    return res.status(502).json({ error: "Interview engine unavailable" });
  }

  const updatedMessages = [...messages, { role: "assistant", content: reply.message }];

  const { error: updateError } = await supabaseAdmin
    .from("interviews")
    .update({
      messages: updatedMessages,
      completed: Boolean(reply.done)
    })
    .eq("id", interview.id);

  if (updateError) {
    return res.status(500).json({ error: "Failed to persist interview" });
  }

  if (reply.done) {
    setImmediate(() => queueSummary(interview.id, updatedMessages));
  }

  return res.json({ message: reply.message, done: Boolean(reply.done) });
});

export default router;
