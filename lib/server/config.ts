/**
 * Reads email settings from environment variables.
 * This file is only used on the server, so secrets never reach the browser.
 */
import { randomBytes } from "node:crypto";

export type EmailMode = "live" | "simulate";

export function emailMode(): EmailMode {
  // Real email is only sent when you explicitly ask for it.
  return process.env.EMAIL_MODE === "live" ? "live" : "simulate";
}

export function emailConfig() {
  return {
    mode: emailMode(),
    apiKey: process.env.RESEND_API_KEY ?? "",
    adminEmail: process.env.ADMIN_EMAIL ?? "",
    from: process.env.EMAIL_FROM || "Wellnest <onboarding@resend.dev>",
    appUrl: (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  };
}

/** Which required settings are missing for live mode? */
export function missingLiveSettings(): string[] {
  if (emailMode() !== "live") return [];
  return ["RESEND_API_KEY", "ADMIN_EMAIL", "TOKEN_SECRET"].filter((key) => !process.env[key]);
}

// In simulate mode we can use a temporary secret that changes on each restart.
const temporarySecret = randomBytes(32).toString("hex");

export function tokenSecret(): string {
  return process.env.TOKEN_SECRET || temporarySecret;
}
