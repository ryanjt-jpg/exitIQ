import { generateWeeklyDigest } from "./claude.js";

export async function buildDigest(interviews, orgName) {
  const payload = interviews.map((item) => ({
    summary: item.summary,
    themes: item.themes,
    sentiment: item.sentiment,
    messages: item.messages
  }));

  return generateWeeklyDigest(payload, orgName);
}
