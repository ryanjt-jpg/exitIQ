import { Resend } from "resend";
import { emailEnabled, env } from "../config.js";

function markdownToHtml(markdown) {
  return markdown
    .replace(/^### (.*$)/gim, "<h3>$1</h3>")
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/^# (.*$)/gim, "<h1>$1</h1>")
    .replace(/\*\*(.*)\*\*/gim, "<strong>$1</strong>")
    .replace(/\n\n/g, "<br/><br/>");
}

export async function sendDigestEmail({ to, subject, markdown }) {
  if (!emailEnabled) {
    throw new Error("Email is not configured");
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const html = markdownToHtml(markdown);

  await resend.emails.send({
    from: env.DIGEST_FROM_EMAIL,
    to,
    subject,
    html
  });
}
