"use client";

import Link from "next/link";
import { SubmitButton } from "./Field";
import { useSubmit } from "./useSubmit";
import { useState } from "react";

export function ConfirmSubscription({ token }: { token: string }) {
  const [done, setDone] = useState<{ simulated: boolean } | null>(null);
  const { submit, sending, error } = useSubmit<{ simulated: boolean }>("/api/newsletter/confirm", () => "Subscription confirmed");

  if (!token) {
    return (
      <p>
        This page needs the link from your confirmation email. You can <Link href="/#newsletter">sign up again</Link>.
      </p>
    );
  }

  if (done) {
    return (
      <div className="success-panel" role="status">
        <h2>You’re subscribed</h2>
        <p>Thank you. We’ll send community updates to your inbox.</p>
        {done.simulated && <p className="test-mode">Test mode: no real email was sent.</p>}
        <Link href="/events" className="btn btn-primary">
          See what’s on
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const { data } = await submit({ token });
        if (data) setDone(data);
      }}
    >
      <p>Select the button to start receiving community updates.</p>
      {error && (
        <p className="submit-error" role="alert">
          {error} <Link href="/#newsletter">Sign up again</Link>
        </p>
      )}
      <SubmitButton sending={sending} sendingText="Confirming…">
        Confirm my subscription
      </SubmitButton>
    </form>
  );
}
