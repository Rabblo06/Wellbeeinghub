/** Tests for the rules that do not need a browser. Run with: npm test */
import assert from "node:assert/strict";
import { test } from "node:test";
import { services } from "../../content/services.ts";
import { events } from "../../content/events.ts";
import { clock, longDate, monthGrid, shiftMonth } from "../../lib/dates.ts";
import { searchServices } from "../../lib/search.ts";
import { checkEmail, checkName, validateBooking, validateContact, validateNewsletter } from "../../lib/validation.ts";

test("email check accepts normal addresses and rejects broken ones", () => {
  for (const good of ["a@example.com", "first.last+tag@sub.example.co.uk"]) assert.equal(checkEmail(good), "", good);
  for (const bad of ["", "abc", "a@b", "a b@example.com", "a@example.com\nbcc:x@y.com", "a@@example.com"]) {
    assert.notEqual(checkEmail(bad), "", JSON.stringify(bad));
  }
});

test("name check allows real names and blocks links or markup", () => {
  for (const good of ["Jo", "Mary-Jane O'Neil", "J.K. Smith", "Zoë", "राज"]) assert.equal(checkName(good), "", good);
  for (const bad of ["", "A", "<b>x</b>", "Visit evil.com", "http://x.io", "x".repeat(81)]) assert.notEqual(checkName(bad), "", bad);
});

test("booking limits places to what is available, at most 4", () => {
  const base = { eventSlug: "x", name: "Jo Bloggs", email: "jo@example.com" };
  assert.deepEqual(validateBooking({ ...base, places: 4 }, 10), {});
  assert.ok(validateBooking({ ...base, places: 5 }, 10).places);
  assert.ok(validateBooking({ ...base, places: 3 }, 2).places);
  assert.ok(validateBooking({ ...base, places: 0 }, 10).places);
  assert.ok(validateBooking({ ...base, places: 1.5 }, 10).places);
});

test("contact and newsletter forms require every field", () => {
  assert.deepEqual(Object.keys(validateContact({ name: "", email: "", topic: "", message: "" })).sort(), ["email", "message", "name", "topic"]);
  assert.ok(validateNewsletter({ email: "jo@example.com", consent: false }).consent);
  assert.deepEqual(validateNewsletter({ email: "jo@example.com", consent: true }), {});
});

test("search understands everyday words", () => {
  const find = (q: string) => searchServices(services, q, "all").map((s) => s.slug);
  assert.ok(find("lonely").includes("befriending"));
  assert.ok(find("help with money").includes("advice-desk"));
  assert.equal(find("yoga")[0], "gentle-movement");
  assert.deepEqual(find("zzzz"), []);
  assert.equal(find("").length, services.length);
  assert.doesNotThrow(() => find("(.*["));
});

test("search can be limited to a category", () => {
  const results = searchServices(services, "", "mental");
  assert.ok(results.length > 0);
  assert.ok(results.every((s) => s.category === "mental"));
});

test("dates are formatted the British way", () => {
  assert.equal(longDate("2026-12-14"), "Monday 14 December 2026");
  assert.equal(clock("10:00"), "10am");
  assert.equal(clock("13:30"), "1.30pm");
  assert.equal(clock("12:00"), "12pm");
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
});

test("calendar grid starts on Monday and has whole weeks", () => {
  const grid = monthGrid("2026-12"); // 1 December 2026 is a Tuesday
  assert.equal(grid.length % 7, 0);
  assert.equal(grid[0], "");
  assert.equal(grid[1], "2026-12-01");
  assert.equal(grid.filter(Boolean).length, 31);
});

test("demo data is consistent", () => {
  assert.equal(new Set(events.map((e) => e.slug)).size, events.length, "event slugs are unique");
  for (const e of events) {
    assert.ok(services.some((s) => s.slug === e.serviceSlug), `${e.slug} points to a real service`);
    assert.ok(e.spacesLeft <= e.capacity, `${e.slug} availability`);
  }
});
