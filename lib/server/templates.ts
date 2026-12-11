/**
 * Email templates. Each returns a subject, an HTML version and a plain-text version.
 * Email apps support very little CSS, so styles are written inline and layout uses tables.
 */
import { site } from "../site.ts";

/** Stops anything a visitor typed from being treated as HTML. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

type Row = [label: string, value: string];

type Content = {
  subject: string;
  heading: string;
  intro: string;
  rows?: Row[];
  button?: { label: string; url: string };
  outro?: string;
};

function render({ subject, heading, intro, rows = [], button, outro }: Content) {
  const rowHtml = rows
    .map(
      ([label, value]) => `<tr>
<td style="padding:12px 16px 12px 0;border-top:1px solid #d6e3ee;color:#455676;font-size:14px;vertical-align:top;width:38%">${escapeHtml(label)}</td>
<td style="padding:12px 0;border-top:1px solid #d6e3ee;color:#13213f;font-size:15px;font-weight:600;white-space:pre-wrap;word-break:break-word">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;background:#f6fafd;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6fafd"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#14285c;padding:24px 32px;color:#ffffff;font-family:Georgia,serif;font-size:26px">${escapeHtml(site.name)}<div style="font-family:Arial,sans-serif;font-size:13px;color:#bde0f0;margin-top:4px">${site.tagline}</div></td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:normal;font-size:28px;line-height:1.25;color:#14285c">${escapeHtml(heading)}</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#13213f">${escapeHtml(intro)}</p>
${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowHtml}</table>` : ""}
${button ? `<p style="margin:28px 0 0"><a href="${escapeHtml(button.url)}" style="display:inline-block;background:#14285c;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:999px">${escapeHtml(button.label)}</a></p><p style="font-size:13px;color:#455676;word-break:break-all">${escapeHtml(button.url)}</p>` : ""}
${outro ? `<p style="margin:24px 0 0;font-size:15px;line-height:1.6;color:#13213f">${escapeHtml(outro)}</p>` : ""}
</td></tr>
<tr><td style="background:#e5f3fa;padding:20px 32px;font-size:13px;line-height:1.6;color:#33415e">${escapeHtml(site.name)}, ${escapeHtml(site.address.join(", "))}<br>${site.phone} &middot; ${site.email}<br>This is a demonstration website. The organisation and its contact details are fictional.</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    `${site.name} - ${site.tagline}`,
    "",
    heading,
    "",
    intro,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...(button ? ["", `${button.label}: ${button.url}`] : []),
    ...(outro ? ["", outro] : []),
    "",
    "--",
    `${site.name}, ${site.address.join(", ")}`,
    `${site.phone} | ${site.email}`,
    "This is a demonstration website. The organisation and its contact details are fictional.",
  ].join("\n");

  return { subject, html, text };
}

export type BookingDetails = {
  reference: string;
  name: string;
  email: string;
  places: number;
  eventName: string;
  eventDate: string;
  eventTime: string;
  location: string;
  submittedAt: string;
};

export function participantConfirmation(b: BookingDetails) {
  return render({
    subject: `You're booked: ${b.eventName} (${b.reference})`,
    heading: "Your place is booked",
    intro: `Hello ${b.name}, we're looking forward to seeing you. Here are your booking details.`,
    rows: [
      ["Name", b.name],
      ["Event", b.eventName],
      ["Date", b.eventDate],
      ["Time", b.eventTime],
      ["Location", b.location],
      ["Places", String(b.places)],
      ["Booking reference", b.reference],
    ],
    outro: `Can't make it? Phone ${site.phone} or email ${site.email} and quote your booking reference.`,
  });
}

export function ownerBookingNotice(b: BookingDetails) {
  return render({
    subject: `New booking: ${b.eventName} (${b.reference})`,
    heading: "New event booking",
    intro: "A visitor has booked a place through the website.",
    rows: [
      ["Request type", "Event booking"],
      ["Participant name", b.name],
      ["Email address", b.email],
      ["Event", b.eventName],
      ["Date and time", `${b.eventDate}, ${b.eventTime}`],
      ["Places", String(b.places)],
      ["Booking reference", b.reference],
      ["Submitted", b.submittedAt],
    ],
  });
}

export function ownerContactNotice(c: { reference: string; name: string; email: string; topic: string; message: string; submittedAt: string }) {
  return render({
    subject: `Website message: ${c.topic} (${c.reference})`,
    heading: "New contact message",
    intro: "Reply to this email to answer the sender.",
    rows: [
      ["Request type", "Contact form"],
      ["Name", c.name],
      ["Email address", c.email],
      ["Topic", c.topic],
      ["Message", c.message],
      ["Reference", c.reference],
      ["Submitted", c.submittedAt],
    ],
  });
}

export function newsletterConfirmRequest(url: string) {
  return render({
    subject: `Please confirm your ${site.name} newsletter sign-up`,
    heading: "One more step",
    intro: "Someone asked to receive community updates at this address. If that was you, confirm below. The link works for 24 hours.",
    button: { label: "Confirm my subscription", url },
    outro: "If you didn't ask for this, ignore this email and you won't hear from us.",
  });
}

export function ownerNewsletterNotice(n: { reference: string; email: string; status: string; submittedAt: string }) {
  return render({
    subject: `Newsletter ${n.status.toLowerCase()} (${n.reference})`,
    heading: "Newsletter sign-up",
    intro: "A visitor used the newsletter form.",
    rows: [
      ["Request type", "Newsletter subscription"],
      ["Email address", n.email],
      ["Status", n.status],
      ["Reference", n.reference],
      ["Submitted", n.submittedAt],
    ],
  });
}
