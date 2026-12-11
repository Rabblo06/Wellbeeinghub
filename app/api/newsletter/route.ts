/**
 * POST /api/newsletter : step 1 of double opt-in.
 * Emails a confirmation link to the visitor and tells the owner about the request.
 */
import { validateNewsletter } from "@/lib/validation";
import { emailConfig, emailMode, tokenSecret } from "@/lib/server/config";
import { sendEmail } from "@/lib/server/email";
import { allow, firstSeen, once } from "@/lib/server/protection";
import { fail, hash, isSubmissionId, looksLikeSpam, readForm, reference, SEND_FAILED, text, ukDateTime } from "@/lib/server/request";
import { createToken } from "@/lib/server/tokens";
import { newsletterConfirmRequest, ownerNewsletterNotice } from "@/lib/server/templates";

type Result = { ok: true; simulated: boolean; confirmUrl?: string } | { ok: false; error: string; status: number };

export async function POST(request: Request) {
  const form = await readForm(request, "newsletter");
  if ("response" in form) return form.response;
  const { body } = form;
  if (looksLikeSpam(body)) return fail("We couldn't accept this submission.", 400);

  const submissionId = text(body.submissionId);
  if (!isSubmissionId(submissionId)) return fail("Please reload the page and try again.", 400);

  const input = { email: text(body.email), consent: body.consent === true };
  const errors = validateNewsletter(input);
  if (Object.keys(errors).length) return fail("Please check the highlighted details.", 422, errors);

  const id = `${submissionId}-${hash(input.email)}`;
  const result = await once<Result>(`newsletter:${id}`, async () => {
    if (!allow(`newsletter-to:${hash(input.email.toLowerCase())}`, 3)) {
      return { ok: false, error: "We've already sent a few links to that address. Check your inbox.", status: 429 };
    }
    const received = firstSeen(id);
    // The token's start time is fixed too, so a retry builds the identical link.
    const token = createToken(input.email, tokenSecret(), 24, received.getTime());
    const confirmUrl = `${emailConfig().appUrl}/newsletter/confirm?token=${token}`;

    const sent = await sendEmail({
      ...newsletterConfirmRequest(confirmUrl),
      to: input.email,
      idempotencyKey: `newsletter-confirm/${id}`,
    });
    if (!sent.ok) return { ok: false, error: SEND_FAILED, status: 502 };

    // sendEmail logs its own errors; the visitor's sign-up carries on either way.
    await sendEmail({
      ...ownerNewsletterNotice({
        reference: reference("NL", id),
        email: input.email,
        status: "Requested (awaiting confirmation)",
        submittedAt: ukDateTime(received),
      }),
      to: emailConfig().adminEmail || "owner@wellnest.example",
      idempotencyKey: `newsletter-owner/${id}`,
    });

    const simulated = emailMode() === "simulate";
    // In test mode no email arrives, so hand the link back for the demo.
    return { ok: true, simulated, confirmUrl: simulated ? `/newsletter/confirm?token=${token}` : undefined };
  });

  return result.ok ? Response.json(result) : fail(result.error, result.status);
}
