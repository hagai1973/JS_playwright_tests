import { expect, Page } from "@playwright/test";

export async function gotoCheckout(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator(".total-value span")).toHaveText("100.00");
}

export async function fillValidEmail(page: Page): Promise<void> {
  await page.getByLabel("Email").fill("qa@example.com");
}
