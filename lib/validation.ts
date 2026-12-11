/**
 * Form rules, used TWICE:
 *  1. in the browser, to show helpful messages straight away
 *  2. on the server, because browser checks can be bypassed
 * Each function returns an object of errors. An empty object means the data is valid.
 */
export type Errors = Record<string, string>;

export const MAX_PLACES = 4;
export const MAX_MESSAGE = 1500;

export const contactTopics = [
  "General question",
  "Finding support",
  "Volunteering",
  "Accessibility",
  "Share an idea or story",
] as const;

export function checkName(value: string): string {
  const name = value.trim();
  if (!name) return "Enter your name.";
  if (name.length < 2) return "Your name needs at least 2 letters.";
  if (name.length > 80) return "Your name must be 80 characters or fewer.";
  // Letters (any language), spaces, apostrophes, hyphens and full stops only.
  // The second test blocks web addresses being smuggled into our emails.
  if (!/^[\p{L}\p{M}' .’-]+$/u.test(name) || /\p{L}{3,}\.\p{L}{2,}/u.test(name)) {
    return "Use letters only. Spaces, hyphens and apostrophes are fine.";
  }
  return "";
}

export function checkEmail(value: string): string {
  const email = value.trim();
  if (!email) return "Enter your email address.";
  if (email.length > 254 || !/^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\.]{2,}$/.test(email)) {
    return "Enter an email address like name@example.com.";
  }
  return "";
}

function collect(checks: Record<string, string>): Errors {
  return Object.fromEntries(Object.entries(checks).filter(([, message]) => message));
}

export type BookingInput = { eventSlug: string; name: string; email: string; places: number };

export function validateBooking(input: BookingInput, spacesLeft: number): Errors {
  const most = Math.min(MAX_PLACES, spacesLeft);
  let places = "";
  if (!Number.isInteger(input.places) || input.places < 1) places = "Choose how many places you need.";
  else if (input.places > most) places = most === 1 ? "Only 1 place is available." : `You can book up to ${most} places.`;
  return collect({ name: checkName(input.name), email: checkEmail(input.email), places });
}

export type ContactInput = { name: string; email: string; topic: string; message: string };

export function validateContact(input: ContactInput): Errors {
  const message = input.message.trim();
  let messageError = "";
  if (!message) messageError = "Enter your message.";
  else if (message.length < 10) messageError = "Tell us a little more (at least 10 characters).";
  else if (message.length > MAX_MESSAGE) messageError = `Keep your message to ${MAX_MESSAGE} characters or fewer.`;
  return collect({
    name: checkName(input.name),
    email: checkEmail(input.email),
    topic: (contactTopics as readonly string[]).includes(input.topic) ? "" : "Choose a topic.",
    message: messageError,
  });
}

export type NewsletterInput = { email: string; consent: boolean };

export function validateNewsletter(input: NewsletterInput): Errors {
  return collect({
    email: checkEmail(input.email),
    consent: input.consent ? "" : "Tick the box to agree to receive our emails.",
  });
}
