"use client";

import { useEffect, useRef, useState } from "react";
import { contactTopics, MAX_MESSAGE, validateContact } from "@/lib/validation";
import { ErrorSummary, Field, Honeypot, SubmitButton } from "./Field";
import { useSubmit } from "./useSubmit";

const empty = { name: "", email: "", topic: "", message: "" };

export function ContactForm({ initialTopic }: { initialTopic: string }) {
  const [values, setValues] = useState({ ...empty, topic: initialTopic });
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ reference: string; simulated: boolean } | null>(null);
  const summary = useRef<HTMLDivElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const { submit, sending, error } = useSubmit<{ reference: string; simulated: boolean }>("/api/contact", (r) =>
    r.simulated ? "Saved in test mode" : "Message sent",
  );
  const [attempt, setAttempt] = useState(0);

  // Move focus to the result so screen reader and keyboard users hear it.
  useEffect(() => {
    if (done) success.current?.focus();
  }, [done]);
  useEffect(() => {
    if (attempt) summary.current?.focus();
  }, [attempt]);

  function set(key: keyof typeof empty, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    // Remove an error as soon as the person starts fixing it.
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validateContact(values);
    setErrors(found);
    if (Object.keys(found).length) return setAttempt((n) => n + 1);
    const { data, fieldErrors } = await submit({ ...values, website: trap });
    if (fieldErrors) setErrors(fieldErrors);
    if (data) setDone(data);
  }

  if (done) {
    return (
      <div className="success-panel" ref={success} tabIndex={-1} role="status">
        <h2>Message {done.simulated ? "saved in test mode" : "sent"}</h2>
        <p>
          Your reference is <strong>{done.reference}</strong>.
        </p>
        {done.simulated ? (
          <p className="test-mode">Test mode: no real email was sent. The message was saved on the server for checking.</p>
        ) : (
          <p>We’ve passed it to the team, who will reply by email.</p>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setValues(empty);
            setDone(null);
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <ErrorSummary errors={errors} ref={summary} />
      <Field id="name" label="Your name" error={errors.name}>
        {(a) => <input {...a} autoComplete="name" value={values.name} onChange={(e) => set("name", e.target.value)} />}
      </Field>
      <Field id="email" label="Email address" hint="So we can reply to you." error={errors.email}>
        {(a) => <input {...a} type="email" autoComplete="email" value={values.email} onChange={(e) => set("email", e.target.value)} />}
      </Field>
      <Field id="topic" label="What is it about?" error={errors.topic}>
        {(a) => (
          <select {...a} value={values.topic} onChange={(e) => set("topic", e.target.value)}>
            <option value="">Choose a topic</option>
            {contactTopics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        )}
      </Field>
      <Field id="message" label="Your message" hint="Please don’t include medical details." error={errors.message}>
        {(a) => (
          <textarea {...a} rows={6} maxLength={MAX_MESSAGE} value={values.message} onChange={(e) => set("message", e.target.value)} />
        )}
      </Field>
      <Honeypot value={trap} onChange={setTrap} />
      {error && (
        <p className="submit-error" role="alert">
          {error}
        </p>
      )}
      <SubmitButton sending={sending} sendingText="Sending…">
        {error ? "Try again" : "Send message"}
      </SubmitButton>
    </form>
  );
}
