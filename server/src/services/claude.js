import Anthropic from "@anthropic-ai/sdk";
import { env } from "../config.js";

const anthropic = env.MOCK_AI || !env.ANTHROPIC_API_KEY ? null : new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

function parseClaudeJson(response) {
  const textBlocks = response.content?.filter((part) => part.type === "text") ?? [];
  const raw = textBlocks.map((block) => block.text).join("\n").replace(/```json|```/g, "").trim();
  return JSON.parse(raw);
}

function inferThemesFromMessages(messages) {
  const text = messages
    .filter((m) => m.role === "user")
    .map((m) => String(m.content || "").toLowerCase())
    .join(" ");

  const themes = [];
  if (/(price|pricing|expensive|cost|budget)/.test(text)) themes.push("pricing too high");
  if (/(slack|integration|integrate|api)/.test(text)) themes.push("missing integration");
  if (/(onboard|setup|confus|learn|adopt)/.test(text)) themes.push("onboarding confusion");
  if (/(competitor|switch|alternative)/.test(text)) themes.push("switched to competitor");
  if (themes.length === 0) themes.push("general product mismatch");

  return themes.slice(0, 4);
}

function inferSentiment(messages) {
  const text = messages
    .filter((m) => m.role === "user")
    .map((m) => String(m.content || "").toLowerCase())
    .join(" ");

  if (/(terrible|bad|frustrat|angry|hate|expensive|confus)/.test(text)) return "negative";
  if (/(great|love|good|helpful|solid)/.test(text)) return "positive";
  return "neutral";
}

function mockInterviewTurn(messages) {
  const userReplies = messages.filter((m) => m.role === "user").length;

  if (userReplies <= 1) {
    return {
      message: "Thanks for sharing. Was it mainly budget pressure, or did the value not feel strong enough?",
      done: false
    };
  }

  if (userReplies === 2) {
    return {
      message: "Got it. What almost made you stay, if anything?",
      done: false
    };
  }

  return {
    message: "Thank you for being candid. This feedback helps us improve. Wishing you the best.",
    done: true
  };
}

export async function conductInterview(messages) {
  if (env.MOCK_AI) {
    return mockInterviewTurn(messages);
  }

  if (!anthropic) {
    throw new Error("Anthropic is not configured");
  }

  const SYSTEM = `You are a polite, empathetic cancellation interviewer for a SaaS product.
Your job: conduct a SHORT exit interview - exactly 3 questions total, no more.

Rules:
- Ask exactly one focused follow-up question per turn
- Never be pushy or try to retain the user - this is purely about listening
- After the user has replied 3 times total, respond with a warm closing message
- Always respond ONLY with valid JSON: {"message": string, "done": boolean}
- done must be true only after the 3rd user reply, false otherwise
- Keep each message under 40 words
- Sound human and genuinely curious, not scripted`;

  const response = await anthropic.messages.create({
    model: env.ANTHROPIC_MODEL,
    max_tokens: 200,
    system: SYSTEM,
    messages
  });

  return parseClaudeJson(response);
}

export async function summarizeInterview(messages) {
  if (env.MOCK_AI) {
    const themes = inferThemesFromMessages(messages);
    const sentiment = inferSentiment(messages);

    return {
      summary:
        "User cancelled due to a mix of pricing/value mismatch and product fit concerns. They also shared practical friction points that affected retention confidence.",
      themes,
      sentiment
    };
  }

  if (!anthropic) {
    throw new Error("Anthropic is not configured");
  }

  const SYSTEM = `You analyze a completed cancellation interview and return structured data.
Respond ONLY with valid JSON - no preamble, no markdown fences:
{
  "summary": "2-3 sentence plain English summary of why this user cancelled",
  "themes": ["array", "of", "short", "theme", "tags"],
  "sentiment": "positive | neutral | negative"
}
Theme tags should be short (2-4 words), consistent across interviews (e.g. "pricing too high", "missing integration", "switched to competitor", "onboarding confusion").`;

  const response = await anthropic.messages.create({
    model: env.ANTHROPIC_MODEL,
    max_tokens: 300,
    system: SYSTEM,
    messages: [...messages, { role: "user", content: "Please analyze this interview now." }]
  });

  return parseClaudeJson(response);
}

export async function generateWeeklyDigest(interviews, orgName) {
  if (env.MOCK_AI) {
    const themeCounter = new Map();
    const sentStats = { positive: 0, neutral: 0, negative: 0 };

    for (const interview of interviews) {
      for (const theme of interview.themes || []) {
        themeCounter.set(theme, (themeCounter.get(theme) || 0) + 1);
      }
      const sentiment = interview.sentiment || "neutral";
      if (sentStats[sentiment] !== undefined) sentStats[sentiment] += 1;
    }

    const topThemes = Array.from(themeCounter.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([theme, count]) => ({ theme, count, examples: [] }));

    const markdown = `## Weekly Churn Digest - ${orgName}\n\nInterviews analyzed: ${interviews.length}.\n\n### Top Themes\n${
      topThemes.map((t, i) => `${i + 1}. ${t.theme} (${t.count})`).join("\n") || "No recurring themes yet."
    }\n\n### Recommendations\n1. Investigate top cancellation theme in onboarding and pricing touchpoints.\n2. Add one retention experiment tied to the top 2 themes.\n3. Track week-over-week theme movement.`;

    return { markdown, topThemes, sentStats };
  }

  if (!anthropic) {
    throw new Error("Anthropic is not configured");
  }

  const SYSTEM = `You are a product analyst. Given a list of cancellation interview summaries,
generate a weekly churn digest for the product team at ${orgName}.

Respond ONLY with valid JSON:
{
  "markdown": "full digest in markdown format",
  "topThemes": [{"theme": string, "count": number, "examples": [string]}],
  "sentStats": {"positive": number, "neutral": number, "negative": number}
}

The markdown should include:
- A one-paragraph executive summary
- Top themes section with counts and example quotes
- Claude's interpretation and 2-3 actionable recommendations
- Keep it scannable, honest, and useful. No fluff.`;

  const response = await anthropic.messages.create({
    model: env.ANTHROPIC_MODEL,
    max_tokens: 1500,
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Here are ${interviews.length} cancellation interviews from the past week:\n\n${JSON.stringify(interviews, null, 2)}`
      }
    ]
  });

  return parseClaudeJson(response);
}
