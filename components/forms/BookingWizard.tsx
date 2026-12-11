"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { HubEvent } from "@/content/events";
import { longDate, timeRange } from "@/lib/dates";
import { MAX_PLACES, validateBooking } from "@/lib/validation";
import { ErrorSummary, Field, Honeypot, SubmitButton } from "./Field";
import { useSubmit } from "./useSubmit";

const steps = ["Choose event", "Your details", "Review", "Confirmed"];
const DRAFT = "wellnest:booking-draft";
export const LAST_BOOKING = "wellnest:last-booking";

export type StoredBooking = {
  reference: string;
  simulated: boolean;
  confirmationSent: boolean;
  name: string;
  email: string;
  places: number;
  eventSlug: string;
};

type Result = { reference: string; simulated: boolean; confirmationSent: boolean };

export function Progress({ current }: { current: number }) {
  return (
    <ol className="progress" aria-label="Booking progress">
      {steps.map((label, i) => (
        <li key={label} className={i < current ? "done" : i === current ? "current" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="progress-mark">{i < current ? <Check aria-hidden="true" size={16} /> : i + 1}</span>
          <span className="progress-label">
            {label}
            {i < current && <span className="sr-only"> (completed)</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function BookingWizard({ events, preselected }: { events: HubEvent[]; preselected: string }) {
  const router = useRouter();
  const bookable = events.filter((e) => e.spacesLeft > 0);
  const startsWithEvent = bookable.some((e) => e.slug === preselected);

  // All the answers live here, so moving between steps never loses them.
  const [step, setStep] = useState(startsWithEvent ? 1 : 0);
  const [data, setData] = useState({ eventSlug: startsWithEvent ? preselected : "", name: "", email: "", places: 1 });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [trap, setTrap] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [problem, setProblem] = useState(0);
  const [moved, setMoved] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const { submit, sending, error, clearError } = useSubmit<Result>("/api/bookings", () => "Booking confirmed");

  const event = bookable.find((e) => e.slug === data.eventSlug);

  // Restore a half-finished booking (for example after a page refresh).
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
      if (saved) {
        setData((d) => ({
          eventSlug: d.eventSlug || (bookable.some((e) => e.slug === saved.eventSlug) ? saved.eventSlug : ""),
          name: saved.name ?? "",
          email: saved.email ?? "",
          places: saved.places ?? 1,
        }));
      }
    } catch {
      // Storage can be unavailable in private browsing. The form still works.
    }
    setLoaded(true);
    // Runs once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify(data));
    } catch {}
  }, [data, loaded]);

  // After changing step, move focus to the new heading.
  useEffect(() => {
    if (moved) heading.current?.focus();
  }, [moved]);
  useEffect(() => {
    if (problem) summary.current?.focus();
  }, [problem]);

  function go(next: number) {
    setErrors({});
    clearError();
    setStep(next);
    setMoved((n) => n + 1);
  }

  function showErrors(found: Record<string, string>) {
    setErrors(found);
    setProblem((n) => n + 1);
  }

  function set<K extends keyof typeof data>(key: K, value: (typeof data)[K]) {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (step === 0) {
      if (!event) return showErrors({ [`event-${bookable[0]?.slug}`]: "Choose an event to continue." });
      return go(1);
    }
    if (!event) return go(0);

    const found = validateBooking(data, event.spacesLeft);
    if (Object.keys(found).length) {
      if (step === 2) setStep(1);
      return showErrors(found);
    }
    if (step === 1) return go(2);

    const result = await submit({ ...data, website: trap });
    if (result.fieldErrors) {
      setStep(1);
      showErrors(result.fieldErrors);
    }
    if (result.data) {
      try {
        const stored: StoredBooking = { ...data, ...result.data };
        sessionStorage.setItem(LAST_BOOKING, JSON.stringify(stored));
        sessionStorage.removeItem(DRAFT);
      } catch {}
      router.push(`/book/confirmation?ref=${result.data.reference}`);
    }
  }

  if (bookable.length === 0) {
    return (
      <div className="empty">
        <h2>No events are open for booking</h2>
        <p>Please check back soon, or contact us.</p>
        <Link href="/contact" className="btn btn-primary">
          Contact us
        </Link>
      </div>
    );
  }

  return (
    <div className="wizard">
      <Progress current={step} />
      <form onSubmit={onSubmit} noValidate className="form">
        <ErrorSummary errors={errors} ref={summary} />

        {step === 0 && (
          <fieldset className="step">
            <legend>
              <h2 ref={heading} tabIndex={-1}>
                Which event would you like?
              </h2>
            </legend>
            <div className="choices">
              {bookable.map((e) => (
                <label key={e.slug} className="choice">
                  <input
                    type="radio"
                    name="event"
                    id={`event-${e.slug}`}
                    checked={data.eventSlug === e.slug}
                    onChange={() => {
                      setData((d) => ({ ...d, eventSlug: e.slug, places: Math.min(d.places, e.spacesLeft) }));
                      setErrors({});
                    }}
                  />
                  <span>
                    <strong>{e.title}</strong>
                    <span>
                      {longDate(e.date)}, {timeRange(e.start, e.end)}
                    </span>
                    <span className="muted">
                      {e.location}. {e.spacesLeft} places left.
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {step === 1 && event && (
          <div className="step">
            <h2 ref={heading} tabIndex={-1}>
              Your details
            </h2>
            <p className="chosen">
              Booking <strong>{event.title}</strong> on {longDate(event.date)}.
            </p>
            <Field id="name" label="Your name" error={errors.name}>
              {(a) => <input {...a} autoComplete="name" value={data.name} onChange={(e) => set("name", e.target.value)} />}
            </Field>
            <Field id="email" label="Email address" hint="We’ll send your confirmation here." error={errors.email}>
              {(a) => <input {...a} type="email" autoComplete="email" value={data.email} onChange={(e) => set("email", e.target.value)} />}
            </Field>
            <Field id="places" label="Number of places" hint="Include yourself." error={errors.places}>
              {(a) => (
                <select {...a} value={data.places} onChange={(e) => set("places", Number(e.target.value))}>
                  {Array.from({ length: Math.min(MAX_PLACES, event.spacesLeft) }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
        )}

        {step === 2 && event && (
          <div className="step">
            <h2 ref={heading} tabIndex={-1}>
              Check your booking
            </h2>
            <dl className="summary">
              {[
                ["Event", event.title, 0],
                ["Date", longDate(event.date), 0],
                ["Time", timeRange(event.start, event.end), 0],
                ["Location", event.location, 0],
                ["Name", data.name, 1],
                ["Email", data.email, 1],
                ["Places", String(data.places), 1],
              ].map(([label, value, editStep]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                  {(label === "Event" || label === "Name" || label === "Email" || label === "Places") && (
                    <dd>
                      <button type="button" className="text-button" onClick={() => go(editStep as number)}>
                        Change<span className="sr-only"> {String(label).toLowerCase()}</span>
                      </button>
                    </dd>
                  )}
                </div>
              ))}
            </dl>
            <p className="muted">
              We use these details only to manage your booking. <Link href="/privacy">Privacy information</Link>
            </p>
          </div>
        )}

        <Honeypot value={trap} onChange={setTrap} />
        {error && (
          <p className="submit-error" role="alert">
            {error}
          </p>
        )}

        <div className="wizard-actions">
          {step > 0 && (
            <button type="button" className="btn btn-secondary" onClick={() => go(step - 1)} disabled={sending}>
              Back
            </button>
          )}
          {step < 2 ? (
            <button type="submit" className="btn btn-primary">
              Next
            </button>
          ) : (
            <SubmitButton sending={sending} sendingText="Booking your place…">
              {error ? "Try again" : "Confirm booking"}
            </SubmitButton>
          )}
        </div>
      </form>
    </div>
  );
}
