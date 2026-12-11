/** Tests for server-side email, security tokens and protection. Run with: npm test */
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { sendEmail } from "../../lib/server/email.ts";
import { allow, once } from "../../lib/server/protection.ts";
import { participantConfirmation, ownerContactNotice } from "../../lib/server/templates.ts";
import { createToken, readToken } from "../../lib/server/tokens.ts";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.EMAIL_MODE;
  delete process.env.RESEND_API_KEY;
});

const message = { to: "jo@example.com", subject: "Hi", html: "<p>Hi</p>", text: "Hi", idempotencyKey: "test/1" };

// fetch is replaced below, so these tests never contact Resend.
test("live mode sends the key and idempotency header to Resend", async () => {
  process.env.EMAIL_MODE = "live";
  process.env.RESEND_API_KEY = "re_test_value";
  let sent: { url: string; init: RequestInit } | undefined;
  globalThis.fetch = async (url, init) => {
    sent = { url: String(url), init: init! };
    return new Response(JSON.stringify({ id: "1" }), { status: 200 });
  };
  assert.deepEqual(await sendEmail(message), { ok: true });
  assert.equal(sent!.url, "https://api.resend.com/emails");
  const headers = sent!.init.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer re_test_value");
  assert.equal(headers["Idempotency-Key"], "test/1");
  assert.deepEqual(JSON.parse(String(sent!.init.body)).to, ["jo@example.com"]);
});

test("a provider error is reported, not thrown", async (t) => {
  t.mock.method(console, "error", () => {});
  process.env.EMAIL_MODE = "live";
  globalThis.fetch = async () => new Response("domain not verified", { status: 403 });
  assert.deepEqual(await sendEmail(message), { ok: false, reason: "provider-403" });
});

test("a network failure is reported, not thrown", async (t) => {
  t.mock.method(console, "error", () => {});
  process.env.EMAIL_MODE = "live";
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  assert.deepEqual(await sendEmail(message), { ok: false, reason: "network" });
});

test("confirmation email has every required detail in HTML and plain text", () => {
  const email = participantConfirmation({
    reference: "WN-ABC234",
    name: "Jo Bloggs",
    email: "jo@example.com",
    places: 2,
    eventName: "Community Yoga",
    eventDate: "Monday 14 December 2026",
    eventTime: "10am to 11am",
    location: "Main Hall",
    submittedAt: "now",
  });
  for (const part of ["Wellnest", "Jo Bloggs", "Community Yoga", "Monday 14 December 2026", "10am to 11am", "Main Hall", "WN-ABC234", "hello@wellnest.example"]) {
    assert.ok(email.html.includes(part), `HTML includes ${part}`);
    assert.ok(email.text.includes(part), `text includes ${part}`);
  }
});

test("visitor text cannot inject HTML into an email", () => {
  const email = ownerContactNotice({
    reference: "CT-1",
    name: "Jo",
    email: "jo@example.com",
    topic: "General question",
    message: '<script>alert(1)</script><a href="x">click</a>',
    submittedAt: "now",
  });
  assert.ok(!email.html.includes("<script>"));
  assert.ok(!email.html.includes('<a href="x">'));
  assert.ok(email.html.includes("&lt;script&gt;"));
});

test("newsletter token works once signed, and fails if changed or expired", () => {
  const token = createToken("jo@example.com", "secret", 24, 1000);
  assert.equal(readToken(token, "secret", 2000), "jo@example.com");
  assert.equal(readToken(token, "other-secret", 2000), null);
  assert.equal(readToken(token + "x", "secret", 2000), null);
  assert.equal(readToken("junk", "secret", 2000), null);
  assert.equal(readToken(token, "secret", 1000 + 25 * 3_600_000), null);
});

test("rate limit blocks after the maximum and resets after 10 minutes", () => {
  assert.ok(allow("k", 2, 0));
  assert.ok(allow("k", 2, 1));
  assert.ok(!allow("k", 2, 2));
  assert.ok(allow("k", 2, 11 * 60_000));
});

test("two identical submissions at the same moment run the work once", async () => {
  let runs = 0;
  const work = async () => {
    runs++;
    await new Promise((r) => setTimeout(r, 20));
    return { ok: true, runs };
  };
  const [a, b] = await Promise.all([once("same", work), once("same", work)]);
  const c = await once("same", work);
  assert.equal(runs, 1);
  assert.deepEqual(a, b);
  assert.deepEqual(a, c);
});

test("a failed submission can be retried", async () => {
  let runs = 0;
  const work = async () => ({ ok: ++runs > 1 });
  assert.equal((await once("retry", work)).ok, false);
  assert.equal((await once("retry", work)).ok, true);
});
