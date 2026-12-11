/**
 * Protection against spam and double submissions.
 * This information is kept in the server's memory: simple, but it resets when
 * the server restarts and is not shared between several servers.
 */
const TEN_MINUTES = 10 * 60 * 1000;

// ---- Rate limiting ----
const hits = new Map<string, number[]>();

/** Returns false once `key` has been used `max` times in the last 10 minutes. */
export function allow(key: string, max: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < TEN_MINUTES);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear(); // stop the list growing forever
  return true;
}

// ---- Duplicate protection ----
const finished = new Map<string, { at: number; value: unknown }>();
const running = new Map<string, Promise<unknown>>();

/**
 * Runs `work` only once for each id.
 * A second request with the same id gets the first answer, even if it arrives
 * while the first one is still being processed. Failures are not remembered,
 * so the visitor can retry.
 */
export async function once<T extends { ok: boolean }>(id: string, work: () => Promise<T>): Promise<T> {
  const done = finished.get(id);
  if (done && Date.now() - done.at < TEN_MINUTES) return done.value as T;

  const inProgress = running.get(id);
  if (inProgress) return inProgress as Promise<T>;

  const promise = work()
    .then((value) => {
      if (value.ok) finished.set(id, { at: Date.now(), value });
      if (finished.size > 2000) finished.clear();
      return value;
    })
    .finally(() => running.delete(id));
  running.set(id, promise);
  return promise;
}

// ---- Submission time ----
const seen = new Map<string, Date>();

/**
 * When we first received this submission. A retry must produce exactly the same
 * email as the first attempt, or the email provider rejects the repeated key.
 */
export function firstSeen(id: string): Date {
  const existing = seen.get(id);
  if (existing) return existing;
  if (seen.size > 2000) seen.clear();
  const now = new Date();
  seen.set(id, now);
  return now;
}

// ---- Same person, same event ----
const recentBookings = new Map<string, { at: number; submissionId: string }>();

export function isRepeatBooking(email: string, eventSlug: string, submissionId: string): boolean {
  const previous = recentBookings.get(`${email.toLowerCase()}|${eventSlug}`);
  return !!previous && previous.submissionId !== submissionId && Date.now() - previous.at < TEN_MINUTES;
}

export function rememberBooking(email: string, eventSlug: string, submissionId: string): void {
  recentBookings.set(`${email.toLowerCase()}|${eventSlug}`, { at: Date.now(), submissionId });
  if (recentBookings.size > 2000) recentBookings.clear();
}
