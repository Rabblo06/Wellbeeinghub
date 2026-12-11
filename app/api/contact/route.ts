/** POST /api/contact : emails the website owner. Their reply goes to the sender. */
import { validateContact } from "@/lib/validation";
import { emailConfig, emailMode } from "@/lib/server/config";
import { sendEmail } from "@/lib/server/email";
import { firstSeen, once } from "@/lib/server/protection";
import { fail, hash, isSubmissionId, looksLikeSpam, readForm, reference, SEND_FAILED, text, ukDateTime } from "@/lib/server/request";
import { ownerContactNotice } from "@/lib/server/templates";

type Result = { ok: true; reference: string; simulated: boolean } | { ok: false };

export async function POST(request: Request) {
  const form = await readForm(request, "contact");
  if ("response" in form) return form.response;
  const { body } = form;
  if (looksLikeSpam(body)) return fail("We couldn't accept this submission.", 400);

  const submissionId = text(body.submissionId);
  if (!isSubmissionId(submissionId)) return fail("Please reload the page and try again.", 400);

  const input = { name: text(body.name), email: text(body.email), topic: text(body.topic), message: text(body.message) };
  const errors = validateContact(input);
  if (Object.keys(errors).length) return fail("Please check the highlighted details.", 422, errors);

  const id = `${submissionId}-${hash(JSON.stringify(input))}`;
  const result = await once<Result>(`contact:${id}`, async () => {
    const ref = reference("CT", id);
    const sent = await sendEmail({
      ...ownerContactNotice({ ...input, reference: ref, submittedAt: ukDateTime(firstSeen(id)) }),
      to: emailConfig().adminEmail || "owner@wellnest.example",
      replyTo: input.email,
      idempotencyKey: `contact/${id}`,
    });
    return sent.ok ? { ok: true, reference: ref, simulated: emailMode() === "simulate" } : { ok: false };
  });

  return result.ok ? Response.json(result) : fail(SEND_FAILED, 502);
}
