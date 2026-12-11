import { expect, type Page } from "@playwright/test";

/** A new address each time, so the per-address email limit never trips. */
export const uniqueEmail = () => `tester-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;

/** Opens the booking page with the first event that still has places. */
export async function startBooking(page: Page) {
  await page.goto("/events");
  await page.getByRole("link", { name: /^Book / }).and(page.locator(".event-action a")).first().click();
  await expect(page.getByRole("heading", { name: "Your details" })).toBeVisible();
}

export async function fillDetails(page: Page, email = uniqueEmail()) {
  await page.getByLabel("Your name").fill("Alex Tester");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "Check your booking" })).toBeVisible();
}
