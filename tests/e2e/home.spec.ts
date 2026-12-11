/** The moving parts of the home page, with animation switched on. */
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { fillDetails, startBooking, uniqueEmail } from "./helpers";

test.describe("with motion on", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("the scrolling activity strip can be paused and restarted", async ({ page }) => {
    await page.goto("/");
    const track = page.locator(".marquee-track");
    const state = () => track.evaluate((el) => getComputedStyle(el).animationPlayState);
    await expect.poll(state).toBe("running");
    await page.getByRole("button", { name: "Pause scrolling" }).click();
    await expect.poll(state).toBe("paused");
    await page.getByRole("button", { name: "Play scrolling" }).click();
    // Move the pointer away, because hovering the strip also pauses it.
    await page.mouse.move(0, 0);
    await expect.poll(state).toBe("running");
  });

  test("the booking steps update their picture while scrolling", async ({ page, isMobile }) => {
    test.skip(isMobile, "The picture is only shown on wider screens");
    await page.goto("/");
    const step = (name: string) => page.locator(".how-steps li", { hasText: name });
    await step("Check it, then confirm").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(step("Check it, then confirm")).toHaveClass("active");
    await expect(page.locator(".how-caption")).toHaveText("Review");
  });

  test("home page passes the automated accessibility scan once animations finish", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(2600); // the entrance animation
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
});

test("with reduced motion the activity strip stands still and needs no pause button", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".marquee-track")).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("button", { name: "Pause scrolling" })).toBeHidden();
});

test("each service card in the navy panel opens the filtered directory", async ({ page }) => {
  await page.goto("/");
  await page.locator(".panel-card").getByRole("link", { name: "Family support" }).click();
  await expect(page).toHaveURL(/\/services\?category=family/);
  await expect(page.getByRole("button", { name: "Family support", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("sending a form shows a toast notification", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Alex Tester");
  await page.getByLabel("Email address").fill(uniqueEmail());
  await page.getByLabel("What is it about?").selectOption("General question");
  await page.getByLabel("Your message").fill("Is there parking near the hub?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("[data-sileo-title]").filter({ hasText: "Saved in test mode" })).toBeVisible();
});

test("the booking reference can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await startBooking(page);
  await fillDetails(page);
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "You’re booked in" })).toBeVisible();
  const reference = await page.locator(".reference strong").innerText();
  await page.getByRole("button", { name: "Copy reference" }).click();
  await expect(page.locator("[data-sileo-title]").filter({ hasText: "Reference copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(reference);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
});
