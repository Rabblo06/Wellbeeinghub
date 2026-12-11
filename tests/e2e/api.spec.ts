/** Checks the server directly, as someone bypassing the browser would. */
import { expect, test } from "@playwright/test";
import { events } from "../../content/events";
import { uniqueEmail } from "./helpers";

test.skip(({ isMobile }) => isMobile, "Server tests only need to run once");

const today = new Date().toISOString().slice(0, 10);
const open = events.find((e) => e.date >= today && e.spacesLeft >= 4)!;
const full = events.find((e) => e.date >= today && e.spacesLeft === 0);
const id = () => `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const booking = (extra: object = {}) => ({ submissionId: id(), eventSlug: open.slug, name: "Alex Tester", email: uniqueEmail(), places: 1, ...extra });

test("valid booking returns a reference", async ({ request }) => {
  const res = await request.post("/api/bookings", { data: booking() });
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ ok: true, simulated: true, confirmationSent: true });
});

test("sending the same submission twice gives the same reference", async ({ request }) => {
  const data = booking();
  const [a, b] = await Promise.all([request.post("/api/bookings", { data }), request.post("/api/bookings", { data })]);
  expect((await a.json()).reference).toBe((await b.json()).reference);
});

test("booking the same event again straight away is refused", async ({ request }) => {
  const data = booking();
  expect((await request.post("/api/bookings", { data })).status()).toBe(200);
  const again = await request.post("/api/bookings", { data: { ...data, submissionId: id() } });
  expect(again.status()).toBe(409);
});

test("server validates even if the browser is bypassed", async ({ request }) => {
  const res = await request.post("/api/bookings", { data: booking({ email: "bad", places: 99, name: "" }) });
  expect(res.status()).toBe(422);
  expect(Object.keys((await res.json()).fieldErrors).sort()).toEqual(["email", "name", "places"]);
});

test("unknown and fully booked events are refused", async ({ request }) => {
  expect((await request.post("/api/bookings", { data: booking({ eventSlug: "nope" }) })).status()).toBe(404);
  if (full) expect((await request.post("/api/bookings", { data: booking({ eventSlug: full.slug }) })).status()).toBe(409);
});

test("spam trap, other websites and wrong formats are refused", async ({ request }) => {
  expect((await request.post("/api/bookings", { data: booking({ website: "http://spam" }) })).status()).toBe(400);
  expect((await request.post("/api/bookings", { data: booking(), headers: { origin: "https://evil.example" } })).status()).toBe(403);
  expect((await request.post("/api/contact", { data: "plain", headers: { "content-type": "text/plain" } })).status()).toBe(415);
  expect((await request.post("/api/contact", { data: "{broken", headers: { "content-type": "application/json" } })).status()).toBe(400);
  expect((await request.post("/api/contact", { data: { message: "x".repeat(20_000) } })).status()).toBe(413);
});

test("newsletter without consent is refused", async ({ request }) => {
  const res = await request.post("/api/newsletter", { data: { submissionId: id(), email: uniqueEmail(), consent: false } });
  expect(res.status()).toBe(422);
});

test("when the email provider fails, the server says so safely", async ({ request }) => {
  const res = await request.post("http://localhost:3202/api/bookings", { data: booking(), headers: { "x-forwarded-for": "10.0.0.1" } });
  expect(res.status()).toBe(502);
  const body = await res.json();
  expect(body.ok).toBe(false);
  expect(JSON.stringify(body)).not.toMatch(/simulated-failure|resend|stack/i);
});

test("too many submissions are rate limited", async ({ request }) => {
  const statuses: number[] = [];
  for (let i = 0; i < 5; i++) {
    const res = await request.post("http://localhost:3202/api/contact", { data: {}, headers: { "x-forwarded-for": "10.0.0.2" } });
    statuses.push(res.status());
  }
  expect(statuses.at(-1)).toBe(429);
});
