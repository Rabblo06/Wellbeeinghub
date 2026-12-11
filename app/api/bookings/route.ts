/**
 * POST /api/bookings
 * 1. check the request  2. validate  3. stop duplicates
 * 4. email the owner    5. email the participant
 */
import { getEvent } from "@/content/events";
import { longDate, timeRange, todayInUk } from "@/lib/dates";
import { validateBooking } from "@/lib/validation";
import { emailConfig, emailMode } from "@/lib/server/config";
import { sendEmail } from "@/lib/server/email";
import { allow, firstSeen, isRepeatBooking, once, rememberBooking } from "@/lib/server/protection";
import { fail, hash, isSubmissionId, looksLikeSpam, readForm, reference, SEND_FAILED, text, ukDateTime } from "@/lib/server/request";
import { ownerBookingNotice, participantConfirmation } from "@/lib/server/templates";

type Result =
  | { ok: true; reference: string; simulated: boolean; confirmationSent: boolean }
  | { ok: false; error: string; status: number };

export async function POST(request: Request) {
  const form = await readForm(request, "bookings");
  if ("response" in form) return form.response;
  const { body } = form;
  if (looksLikeSpam(body)) return fail("We couldn't accept this submission.", 400);

  const submissionId = text(body.submissionId);
  if (!isSubmissionId(submissionId)) return fail("Please reload the page and try again.", 400);

  const event = getEvent(text(body.eventSlug));
  if (!event || event.date < todayInUk()) return fail("That event isn't open for booking.", 404);
  if (event.spacesLeft === 0) return fail("Sorry, that event is fully booked.", 409);

  const input = { eventSlug: event.slug, name: text(body.name), email: text(body.email), places: Number(body.places) };
  const errors = validateBooking(input, event.spacesLeft);
  if (Object.keys(errors).length) return fail("Please check the highlighted details.", 422, errors);

  // The id includes the details, so editing them and resending counts as new.
  const id = `${submissionId}-${hash(JSON.stringify(input))}`;
  if (isRepeatBooking(input.email, event.slug, id)) {
    return fail("This email address has just booked this event. Check your inbox for the confirmation.", 409);
  }

  const result = await once<Result>(`booking:${id}`, async () => {
    // Limits how often any one inbox can be emailed.
    if (!allow(`to:${hash(input.email.toLowerCase())}`, 5)) {
      return { ok: false, error: "Too many requests for that email address. Please wait 10 minutes.", status: 429 };
    }
    const details = {
      reference: reference("WN", id),
      name: input.name,
      email: input.email,
      places: input.places,
      eventName: event.title,
      eventDate: longDate(event.date),
      eventTime: timeRange(event.start, event.end),
      location: event.location,
      submittedAt: ukDateTime(firstSeen(id)),
    };

    // The owner's email is the record of the booking, so it must succeed.
    const owner = await sendEmail({
      ...ownerBookingNotice(details),
      to: emailConfig().adminEmail || "owner@wellnest.example",
      replyTo: input.email,
      idempotencyKey: `booking-owner/${id}`,
    });
    if (!owner.ok) return { ok: false, error: SEND_FAILED, status: 502 };

    // If only the participant's copy fails, the booking still stands and we say so.
    const participant = await sendEmail({
      ...participantConfirmation(details),
      to: input.email,
      replyTo: emailConfig().adminEmail || undefined,
      idempotencyKey: `booking-participant/${id}`,
    });

    rememberBooking(input.email, event.slug, id);
    return { ok: true, reference: details.reference, simulated: emailMode() === "simulate", confirmationSent: participant.ok };
  });

  return result.ok ? Response.json(result) : fail(result.error, result.status);
}
