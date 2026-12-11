/**
 * Sends one email.
 *  - live mode:     calls the Resend API
 *  - simulate mode: saves the message to the .email-outbox folder instead
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { emailConfig } from "./config.ts";

export type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Resend ignores a repeat request with the same key, so a retry cannot send twice. */
  idempotencyKey: string;
};

export type SendResult = { ok: true } | { ok: false; reason: string };

export async function sendEmail(email: Email): Promise<SendResult> {
  const config = emailConfig();
  return config.mode === "live" ? sendWithResend(email) : saveToOutbox(email);
}

async function sendWithResend(email: Email): Promise<SendResult> {
  const config = emailConfig();
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": email.idempotencyKey,
      },
      body: JSON.stringify({
        from: config.from,
        to: [email.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
        reply_to: email.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { ok: true };
    // Logged on the server only. Visitors see a friendly message instead.
    const detail = await response.text();
    console.error(`[email] Resend refused the message (${response.status}): ${detail.slice(0, 300)}`);
    return { ok: false, reason: `provider-${response.status}` };
  } catch (error) {
    console.error("[email] Could not reach Resend:", error instanceof Error ? error.message : error);
    return { ok: false, reason: "network" };
  }
}

async function saveToOutbox(email: Email): Promise<SendResult> {
  // Lets you demonstrate the error and retry screens without a real provider.
  if (process.env.EMAIL_SIMULATE_FAILURE === "true") return { ok: false, reason: "simulated-failure" };

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const slug = email.idempotencyKey.replace(/[^a-z0-9]+/gi, "-").slice(0, 60);
  const folder = path.join(process.cwd(), ".email-outbox");
  const base = path.join(folder, `${stamp}-${slug}`);
  const header = `SIMULATED EMAIL (not sent)\nTo: ${email.to}\nSubject: ${email.subject}\nReply-To: ${email.replyTo ?? "-"}\n\n`;
  try {
    await mkdir(folder, { recursive: true });
    await writeFile(`${base}.txt`, header + email.text, "utf8");
    await writeFile(`${base}.html`, email.html, "utf8");
  } catch {
    // Some hosts have a read-only disk, so fall back to the server log.
    console.log(header + email.text);
  }
  return { ok: true };
}
