/** Shared checks that every form API route runs before doing anything. */
import { createHash } from "node:crypto";
import { missingLiveSettings } from "./config.ts";
import { allow } from "./protection.ts";

export type Body = Record<string, unknown>;

export function fail(error: string, status: number, fieldErrors?: Record<string, string>) {
  return Response.json({ ok: false, error, fieldErrors }, { status });
}

export const SEND_FAILED = "We couldn't send that just now. Your details are still here, so please try again in a moment.";

export async function readForm(request: Request, route: string): Promise<{ body: Body } | { response: Response }> {
  // 1. Only accept submissions from our own pages.
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return { response: fail("This form can only be sent from our website.", 403) };
  }

  // 2. Read the data, with a size limit.
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return { response: fail("The form data was not in the expected format.", 415) };
  }
  const raw = await request.text();
  if (raw.length > 10_000) return { response: fail("That message is too large.", 413) };
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { response: fail("The form data was not in the expected format.", 400) };
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { response: fail("The form data was not in the expected format.", 400) };
  }

  // 3. Rate limit by visitor address (stored only as a hash).
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const max = Number(process.env.RATE_LIMIT_MAX) || 8;
  if (!allow(`${route}:${hash(ip)}`, max)) {
    return { response: fail("You've sent this several times. Please wait 10 minutes and try again.", 429) };
  }

  // 4. Is email set up properly?
  const missing = missingLiveSettings();
  if (missing.length) {
    console.error(`[email] Live mode is missing: ${missing.join(", ")}`);
    return { response: fail("Our email service isn't set up yet, so this form can't be sent.", 503) };
  }

  return { body: body as Body };
}

/** The hidden "website" field is invisible to people. Only spam bots fill it in. */
export const looksLikeSpam = (body: Body) => typeof body.website === "string" && body.website.trim() !== "";

export const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Each form sends a random id so a double click is only processed once. */
export const isSubmissionId = (value: string) => /^[a-zA-Z0-9-]{8,64}$/.test(value);

export function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

/** A short reference such as WN-7K3F9Q. The same submission always gets the same one. */
export function reference(prefix: string, submissionId: string): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L, which are easy to confuse
  const bytes = createHash("sha256").update(`${prefix}:${submissionId}`).digest();
  return `${prefix}-${Array.from(bytes.subarray(0, 6), (b) => alphabet[b % alphabet.length]).join("")}`;
}

export function ukDateTime(date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/London" }).format(date);
}
