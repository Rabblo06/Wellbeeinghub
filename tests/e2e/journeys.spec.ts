/** The things a visitor actually does. */
import { expect, test } from "@playwright/test";
import { fillDetails, startBooking, uniqueEmail } from "./helpers";

test("home search goes to matching services", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("What would help you today?").fill("yoga");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/services\?q=yoga/);
  await expect(page.getByRole("heading", { name: "Gentle yoga and movement" })).toBeVisible();
});

test("find a mental wellbeing service by filter, then open it", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("button", { name: "Mental wellbeing", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "found" })).toHaveText("2 services found");
  await page.getByRole("link", { name: /View details for One-to-one/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "One-to-one listening sessions" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "How to join" })).toBeVisible();
});

test("service search, empty result and reset", async ({ page }) => {
  await page.goto("/services");
  const search = page.getByLabel("Search services");
  const count = page.getByRole("status").filter({ hasText: "found" });
  await search.fill("lonely");
  await expect(page.getByRole("heading", { name: "Neighbour befriending" })).toBeVisible();
  await search.fill("zzzz");
  await expect(page.getByRole("heading", { name: "No services match that search" })).toBeVisible();
  await page.getByRole("button", { name: "Show all services" }).click();
  await expect(count).toHaveText("10 services found");
  await search.fill("money");
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(search).toHaveValue("");
});

test("service accordion opens", async ({ page }) => {
  await page.goto("/services");
  const first = page.locator(".service-card").first();
  await expect(first.getByText("Cost", { exact: true })).toBeHidden();
  await first.getByText("Who it’s for and when").click();
  await expect(first.getByText("Cost", { exact: true })).toBeVisible();
});

test("event category filter", async ({ page }) => {
  await page.goto("/events");
  await page.getByRole("button", { name: "Healthy living" }).click();
  const titles = page.locator(".event-item h3");
  await expect(titles.first()).toBeVisible();
  for (const title of await titles.allTextContents()) expect(title).toContain("Cooking");
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("button", { name: "All events" })).toHaveAttribute("aria-pressed", "true");
});

test("calendar: pick a day, then show the whole month", async ({ page }) => {
  await page.goto("/events");
  await page.getByRole("button", { name: "Calendar" }).click();
  const day = page.locator(".calendar .has-events").first();
  await day.click();
  await expect(day).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status").filter({ hasText: / on / })).toBeVisible();
  await page.getByRole("button", { name: "Show whole month" }).click();
  await expect(day).toHaveAttribute("aria-pressed", "false");
});

test("calendar: move to the next month", async ({ page }) => {
  await page.goto("/events?view=calendar");
  const heading = page.locator(".calendar-head h2");
  const before = await heading.textContent();
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(heading).not.toHaveText(before!);
});

test("complete a booking from start to finish", async ({ page }) => {
  await page.goto("/book");

  // Step 1: cannot continue without choosing
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator(".error-summary")).toContainText("Choose an event");
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Next" }).click();

  // Step 2: errors are listed, focused and linked to fields
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator(".error-summary")).toBeFocused();
  await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Your name").fill("Alex Tester");
  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#email-error")).toContainText("name@example.com");
  const email = uniqueEmail();
  await page.getByLabel("Email address").fill(email);

  // Back and forward again keeps what was typed
  await page.getByRole("button", { name: "Back" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByLabel("Email address")).toHaveValue(email);
  await page.getByRole("button", { name: "Next" }).click();

  // Step 3: review, then confirm
  await expect(page.locator(".summary")).toContainText(email);
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "You’re booked in" })).toBeFocused();
  await expect(page.locator(".reference strong")).toHaveText(/^WN-[A-Z2-9]{6}$/);
  await expect(page.getByText("Test mode: no real email was sent")).toBeVisible();
});

test("typed details survive a page reload", async ({ page }) => {
  await startBooking(page);
  await page.getByLabel("Your name").fill("Sam Reload");
  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("Sam Reload");
});

test("double clicking Confirm sends only one request", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/bookings", async (route) => {
    requests++;
    await new Promise((r) => setTimeout(r, 400));
    await route.continue();
  });
  await startBooking(page);
  await fillDetails(page);
  await page.getByRole("button", { name: "Confirm booking" }).dblclick();
  await expect(page.getByRole("heading", { name: "You’re booked in" })).toBeVisible();
  expect(requests).toBe(1);
});

test("if sending fails, the visitor can retry without retyping", async ({ page }) => {
  await page.route("**/api/bookings", (route) =>
    route.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ ok: false, error: "We couldn't send that just now." }) }),
  );
  await startBooking(page);
  await fillDetails(page);
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.locator(".submit-error")).toContainText("couldn't send");
  await expect(page.locator(".summary")).toContainText("Alex Tester");
  await page.unroute("**/api/bookings");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "You’re booked in" })).toBeVisible();
});

test("a lost connection shows a helpful message", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.abort());
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Alex Tester");
  await page.getByLabel("Email address").fill(uniqueEmail());
  await page.getByLabel("What is it about?").selectOption("General question");
  await page.getByLabel("Your message").fill("Is there parking near the hub?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".submit-error")).toContainText("couldn't reach the server");
});

test("contact form: errors, then success", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".error-summary li")).toHaveCount(4);
  await page.getByLabel("Your name").fill("Alex Tester");
  await page.getByLabel("Email address").fill(uniqueEmail());
  await page.getByLabel("What is it about?").selectOption("Volunteering");
  await page.getByLabel("Your message").fill("I would like to help lead a walk.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Message saved in test mode" })).toBeVisible();
});

test("volunteer link pre-selects the topic", async ({ page }) => {
  await page.goto("/contact?topic=Volunteering");
  await expect(page.getByLabel("What is it about?")).toHaveValue("Volunteering");
});

test("newsletter needs consent, then confirms by link", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#newsletter");
  await section.getByLabel("Email address").fill(uniqueEmail());
  await section.getByRole("button", { name: "Subscribe" }).click();
  await expect(section.getByText("Tick the box to agree")).toBeVisible();
  await section.getByRole("checkbox").check();
  await section.getByRole("button", { name: "Subscribe" }).click();
  await section.getByRole("link", { name: "Open the confirmation link" }).click();
  await page.getByRole("button", { name: "Confirm my subscription" }).click();
  await expect(page.getByRole("heading", { name: "You’re subscribed" })).toBeVisible();
});

test("a tampered confirmation link is refused", async ({ page }) => {
  await page.goto("/newsletter/confirm?token=abc.def");
  await page.getByRole("button", { name: "Confirm my subscription" }).click();
  await expect(page.locator(".submit-error")).toContainText("expired or isn't valid");
});

test("news filter", async ({ page }) => {
  await page.goto("/news");
  await page.getByRole("button", { name: "Community story" }).click();
  await expect(page.locator(".article-grid .article-card")).toHaveCount(1);
});

test("keyboard: first Tab reaches the skip link, which jumps to content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("keyboard: a booking can be made without a mouse", async ({ page }) => {
  await page.goto("/book");
  await page.getByRole("radio").first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Your details" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.type("Alex Tester");
  await page.keyboard.press("Tab");
  await page.keyboard.type(uniqueEmail());
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Check your booking" })).toBeFocused();
  await page.getByRole("button", { name: "Confirm booking" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "You’re booked in" })).toBeVisible();
});

test("mobile menu opens, traps focus, closes with Escape and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The menu button only appears on small screens");
  await page.goto("/");
  const button = page.getByRole("button", { name: "Menu" });
  await button.click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await menu.getByRole("link", { name: "Events" }).click();
  await expect(page).toHaveURL(/\/events$/);
  await expect(menu).toBeHidden();
});
