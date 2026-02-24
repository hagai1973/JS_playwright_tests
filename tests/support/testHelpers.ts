import { expect, Page } from "@playwright/test";

export async function gotoCheckout(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.getByTestId("total")).toHaveText("100.00");
}

export async function fillValidEmail(page: Page): Promise<void> {
  await page.getByTestId("email").fill("qa@example.com");
}
