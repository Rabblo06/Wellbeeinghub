/** Every page: links, images, console errors, accessibility scan and layout width. */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const pages = [
  "/",
  "/services",
  "/services/listening-sessions",
  "/events",
  "/events?view=calendar",
  "/events/community-yoga-14-december",
  "/book",
  "/news",
  "/news/a-garden-that-grows-neighbours",
  "/contact",
  "/about",
  "/accessibility",
  "/privacy",
  "/newsletter/confirm",
  "/book/confirmation",
];

const scan = (page: Page) => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();

const describe = (violations: Awaited<ReturnType<typeof scan>>["violations"]) =>
  violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.slice(0, 4).map((n) => n.target.join(" ")).join("\n  ")}`).join("\n");

for (const url of pages) {
  test(`page ${url}: loads cleanly and passes the automated accessibility scan`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

    const response = await page.goto(url, { waitUntil: "networkidle" });
    expect(response!.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);

    // Load lazy images by scrolling, then check none are broken.
    for (const image of await page.locator("img").all()) {
      if (await image.isVisible()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
      }
    }

    const { violations } = await scan(page);
    expect(violations, describe(violations)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("accessibility scan with form errors showing", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".error-summary")).toBeVisible();
  const { violations } = await scan(page);
  expect(violations, describe(violations)).toEqual([]);
});

test("accessibility scan with the mobile menu open", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  const { violations } = await scan(page);
  expect(violations, describe(violations)).toEqual([]);
});

test("every internal link leads to a real page", async ({ page, request, isMobile }) => {
  test.skip(isMobile, "Links are the same on every screen size");
  test.setTimeout(120_000);
  const queue = ["/"];
  const seen = new Set(queue);
  const broken: string[] = [];
  while (queue.length) {
    const url = queue.shift()!;
    const res = await request.get(url);
    if (!res.ok()) {
      broken.push(`${res.status()} ${url}`);
      continue;
    }
    await page.goto(url);
    const links = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const link of links) {
      const clean = link.split("#")[0] || "/";
      // Filter variations of a page are the same page, so visit each path once.
      const key = clean.split("?")[0];
      if (!seen.has(key)) {
        seen.add(key);
        queue.push(clean);
      }
    }
  }
  console.log(`Checked ${seen.size} pages`);
  expect(broken).toEqual([]);
});

test("unknown address shows the custom 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "We can’t find that page" })).toBeVisible();
});

for (const width of [320, 390, 768, 1280, 1440]) {
  test(`no sideways scrolling at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Widths are set explicitly here");
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 800 });
    const tooWide: string[] = [];
    for (const url of pages) {
      await page.goto(url);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (extra > 0) tooWide.push(`${url} is ${extra}px too wide`);
    }
    expect(tooWide).toEqual([]);
  });
}
