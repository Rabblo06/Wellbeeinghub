/**
 * Captures screenshots of the main pages.
 * Start the site first (npm run build && npm start), then:
 *   npm run screenshots
 * Options (environment variables): BASE_URL, OUT_DIR, WIDTHS (comma separated)
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL || "http://localhost:3000";
const out = process.env.OUT_DIR || "design-evidence/screenshots";
const widths = (process.env.WIDTHS || "1440,390").split(",").map(Number);

const pages = [
  ["home", "/"],
  ["services", "/services"],
  ["service-detail", "/services/listening-sessions"],
  ["events-list", "/events"],
  ["events-calendar", "/events?view=calendar"],
  ["event-detail", "/events/community-yoga-14-december"],
  ["booking-step-1", "/book"],
  ["booking-step-2", "/book?event=community-yoga-14-december"],
  ["news", "/news"],
  ["article", "/news/a-garden-that-grows-neighbours"],
  ["contact", "/contact"],
  ["about", "/about"],
  ["accessibility", "/accessibility"],
  ["privacy", "/privacy"],
  ["not-found", "/this-page-does-not-exist"],
];

const browser = await chromium.launch();
for (const width of widths) {
  const folder = path.join(out, `${width}px`);
  await mkdir(folder, { recursive: true });
  // Reduced motion means nothing is caught halfway through an animation.
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, reducedMotion: "reduce" });
  for (const [name, url] of pages) {
    // A fresh tab each time, so background requests from the last page can't stall this one.
    const page = await context.newPage();
    // "load", not "networkidle": Next.js background prefetches can stay open and never go idle.
    await page.goto(base + url, { waitUntil: "load" });
    await page.waitForTimeout(800);
    // Scroll through once so lazy-loaded images appear.
    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = "auto";
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 }).catch(() => {});
    await page.screenshot({ path: path.join(folder, `${name}.png`), fullPage: true });
    console.log(`${width}px ${name}`);
    await page.close();
  }
  await context.close();
}
await browser.close();
