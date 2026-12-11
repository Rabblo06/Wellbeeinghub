"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Copy } from "lucide-react";
import { sileo } from "sileo";
import { getEvent } from "@/content/events";
import { longDate, timeRange } from "@/lib/dates";
import { LAST_BOOKING, Progress, type StoredBooking } from "./BookingWizard";

export function BookingConfirmation({ reference }: { reference: string }) {
  // undefined = still looking, null = nothing found
  const [booking, setBooking] = useState<StoredBooking | null | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(LAST_BOOKING) ?? "null") as StoredBooking | null;
      setBooking(saved && saved.reference === reference ? saved : null);
    } catch {
      setBooking(null);
    }
  }, [reference]);

  useEffect(() => {
    if (booking) heading.current?.focus();
  }, [booking]);

  if (booking === undefined) return <p role="status">Loading your booking…</p>;

  const event = booking && getEvent(booking.eventSlug);
  if (!booking || !event) {
    return (
      <div className="empty">
        <h1>We can’t show that booking here</h1>
        <p>Booking details are only kept in the browser tab you booked with. Check your email for the confirmation, or contact us.</p>
        <div className="button-row">
          <Link href="/events" className="btn btn-primary">
            See events
          </Link>
          <Link href="/contact" className="btn btn-secondary">
            Contact us
          </Link>
        </div>
      </div>
    );
  }

  async function copyReference(reference: string) {
    try {
      await navigator.clipboard.writeText(reference);
      sileo.success({ title: "Reference copied" });
    } catch {
      // Some browsers block copying, so say what to do instead.
      sileo.error({ title: "Couldn’t copy", description: "Select the reference and copy it yourself." });
    }
  }

  return (
    <div className="wizard">
      <Progress current={3} />
      <div className="confirmation">
        <svg className="tick" viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">
          <circle cx="40" cy="40" r="38" />
          <path d="M23 41l12 12 23-25" />
        </svg>
        <h1 ref={heading} tabIndex={-1}>
          You’re booked in
        </h1>
        <p className="lead">We’re looking forward to seeing you, {booking.name}.</p>

        {booking.simulated ? (
          <p className="test-mode">Test mode: no real email was sent. The messages were saved on the server for checking.</p>
        ) : booking.confirmationSent ? (
          <p>A confirmation email is on its way to {booking.email}. If you can’t see it, check your junk folder.</p>
        ) : (
          <p className="submit-error">
            Your place is booked, but we couldn’t send your confirmation email. Please save your booking reference.
          </p>
        )}

        <div className="reference">
          <p>
            Booking reference <strong>{booking.reference}</strong>
          </p>
          <button type="button" className="btn btn-copy" onClick={() => copyReference(booking.reference)}>
            <Copy aria-hidden="true" size={18} />
            Copy reference
          </button>
        </div>
        <dl className="summary">
          <div>
            <dt>Event</dt>
            <dd>{event.title}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{longDate(event.date)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{timeRange(event.start, event.end)}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{event.location}</dd>
          </div>
          <div>
            <dt>Places</dt>
            <dd>{booking.places}</dd>
          </div>
        </dl>
        <div className="button-row">
          <Link href="/events" className="btn btn-primary">
            Find another event
          </Link>
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            Print this page
          </button>
        </div>
      </div>
    </div>
  );
}
