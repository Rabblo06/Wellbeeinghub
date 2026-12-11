/**
 * Newsletter "double opt-in" without a database.
 * The confirmation link carries the email address and an expiry time, plus a
 * signature. Only our server knows the secret, so the link cannot be forged.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

function sign(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function createToken(email: string, secret: string, hoursValid = 24, now = Date.now()): string {
  const data = Buffer.from(JSON.stringify({ email, expires: now + hoursValid * 3_600_000 })).toString("base64url");
  return `${data}.${sign(data, secret)}`;
}

/** Returns the email address if the token is genuine and not expired. */
export function readToken(token: string, secret: string, now = Date.now()): string | null {
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  const expected = Buffer.from(sign(data, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try {
    const { email, expires } = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    return typeof email === "string" && typeof expires === "number" && expires > now ? email : null;
  } catch {
    return null;
  }
}
