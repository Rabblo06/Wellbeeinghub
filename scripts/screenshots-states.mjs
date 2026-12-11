/**
 * Captures interactive states (errors, review, confirmation, menu and so on).
 * Start the site in test mode first (npm run build && npm start).
 * Options (environment variables): BASE_URL, OUT_DIR
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL || "http://localhost:3000";
const out = process.env.OUT_DIR || "design-evidence/states";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();

async function open(width, url) {
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(base + url, { waitUntil: "networkidle" });
  return page;
}
const save = async (page, name, fullPage = true) => {
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage });
  console.log(name);
};

for (const width of [1440, 390]) {
  // Booking journey
  let page = await open(width, "/book");
  await page.getByRole("radio").first().check();
  await save(page, `booking-1-selected-${width}`);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await save(page, `booking-2-errors-${width}`);
  await page.getByLabel("Your name").fill("Demo Visitor");
  await page.getByLabel("Email address").fill(`demo-${width}-${Date.now()}@example.com`);
  await page.getByRole("button", { name: "Next" }).click();
  await save(page, `booking-3-review-${width}`);
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await page.getByRole("heading", { name: "You’re booked in" }).waitFor();
  await save(page, `booking-4-confirmation-${width}`);
  await page.context().close();

  page = await open(width, "/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await save(page, `contact-errors-${width}`);
  await page.context().close();

  page = await open(width, "/services?q=zzzz");
  await save(page, `services-empty-${width}`, false);
  await page.context().close();

  page = await open(width, "/events?view=calendar");
  await page.locator(".calendar .has-events").first().click();
  await save(page, `calendar-day-selected-${width}`);
  await page.context().close();

  page = await open(width, "/services?category=mental");
  await page.getByText("Who it’s for and when").first().click();
  await save(page, `service-accordion-open-${width}`, false);
  await page.context().close();
}

const page = await open(390, "/");
await page.getByRole("button", { name: "Menu" }).click();
await save(page, "mobile-menu-open-390", false);
await browser.close();
