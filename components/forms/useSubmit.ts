"use client";

import { useRef, useState } from "react";
import { sileo } from "sileo";

type ServerError = { ok: false; error: string; fieldErrors?: Record<string, string> };

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Sends a form to one of our API routes.
 *  - ignores extra clicks while a request is already running
 *  - reuses the same id when you retry the same details, so nothing is sent twice
 *  - shows a toast notification when it succeeds or fails
 */
export function useSubmit<T>(url: string, successTitle: (data: T) => string) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const last = useRef<{ details: string; id: string }>(null);

  async function submit(payload: object): Promise<{ data?: T; fieldErrors?: Record<string, string> }> {
    if (busy.current) return {};
    busy.current = true;
    setSending(true);
    setError("");

    const details = JSON.stringify(payload);
    if (last.current?.details !== details) last.current = { details, id: newId() };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, submissionId: last.current.id }),
        signal: AbortSignal.timeout(25_000),
      });
      const result = (await response.json()) as ({ ok: true } & T) | ServerError;
      if (result.ok) {
        sileo.success({ title: successTitle(result) });
        return { data: result };
      }
      // The full explanation stays on the page; the toast just draws attention to it.
      sileo.error({ title: "That didn’t work" });
      setError(result.error);
      return { fieldErrors: result.fieldErrors };
    } catch {
      sileo.error({ title: "No connection" });
      setError("We couldn't reach the server. Check your connection and try again.");
      return {};
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  return { submit, sending, error, clearError: () => setError("") };
}
