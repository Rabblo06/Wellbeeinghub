"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { validateNewsletter } from "@/lib/validation";
import { Field, FieldError, Honeypot, SubmitButton } from "./Field";
import { useSubmit } from "./useSubmit";

type Done = { simulated: boolean; confirmUrl?: string };

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Done | null>(null);
  const success = useRef<HTMLDivElement>(null);
  const { submit, sending, error } = useSubmit<Done>("/api/newsletter", (r) => (r.simulated ? "Saved in test mode" : "Check your inbox"));

  useEffect(() => {
    if (done) success.current?.focus();
  }, [done]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validateNewsletter({ email, consent });
    setErrors(found);
    if (found.email) return document.getElementById("newsletter-email")?.focus();
    if (found.consent) return document.getElementById("newsletter-consent")?.focus();
    const { data, fieldErrors } = await submit({ email, consent, website: trap });
    if (fieldErrors) setErrors(fieldErrors);
    if (data) setDone(data);
  }

  if (done) {
    return (
      <div className="success-panel" ref={success} tabIndex={-1} role="status">
        <h3>One more step</h3>
        {done.simulated ? (
          <>
            <p className="test-mode">Test mode: no real email was sent.</p>
            {done.confirmUrl && (
              <p>
                <Link href={done.confirmUrl}>Open the confirmation link</Link> to finish, as you would from the email.
              </p>
            )}
          </>
        ) : (
          <p>We’ve sent a link to {email}. Select it within 24 hours to confirm your subscription.</p>
        )}
      </div>
    );
  }

  return (
    <form className="form newsletter-form" onSubmit={onSubmit} noValidate>
      <Field id="newsletter-email" label="Email address" error={errors.email}>
        {(a) => <input {...a} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <div className={`field ${errors.consent ? "has-error" : ""}`}>
        <label className="checkbox">
          <input
            id="newsletter-consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? "newsletter-consent-error" : undefined}
          />
          <span>
            I agree to receive community updates by email. I can unsubscribe at any time. <Link href="/privacy">Privacy information</Link>
          </span>
        </label>
        <FieldError id="newsletter-consent-error" message={errors.consent} />
      </div>
      <Honeypot value={trap} onChange={setTrap} />
      {error && (
        <p className="submit-error" role="alert">
          {error}
        </p>
      )}
      <SubmitButton sending={sending} sendingText="Subscribing…">
        {error ? "Try again" : "Subscribe"}
      </SubmitButton>
    </form>
  );
}
