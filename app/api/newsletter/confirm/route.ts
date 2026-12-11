/**
 * POST /api/newsletter/confirm : step 2 of double opt-in.
 * It is a POST (a button press) so that email scanners which open links
 * cannot confirm a subscription by accident.
 */
import { emailConfig, emailMode, tokenSecret } from "@/lib/server/config";
import { sendEmail } from "@/lib/server/email";
import { firstSeen, once } from "@/lib/server/protection";
import { fail, hash, readForm, reference, SEND_FAILED, text, ukDateTime } from "@/lib/server/request";
import { readToken } from "@/lib/server/tokens";
import { ownerNewsletterNotice } from "@/lib/server/templates";

export async function POST(request: Request) {
  const form = await readForm(request, "newsletter-confirm");
  if ("response" in form) return form.response;

  const token = text(form.body.token);
  const email = readToken(token, tokenSecret());
  if (!email) return fail("This link has expired or isn't valid. Please sign up again.", 400);

  const id = hash(token);
  const result = await once(`confirm:${id}`, async () => {
    const sent = await sendEmail({
      ...ownerNewsletterNotice({
        reference: reference("NL", id),
        email,
        status: "Confirmed",
        submittedAt: ukDateTime(firstSeen(id)),
      }),
      to: emailConfig().adminEmail || "owner@wellnest.example",
      idempotencyKey: `newsletter-confirmed/${id}`,
    });
    return { ok: sent.ok, simulated: emailMode() === "simulate" };
  });

  return result.ok ? Response.json(result) : fail(SEND_FAILED, 502);
}
