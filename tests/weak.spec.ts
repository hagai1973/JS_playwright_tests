import { test } from "@playwright/test";
import { fillValidEmail, gotoCheckout } from "./support/testHelpers";

test("places an order", async ({ page }) => {
  await gotoCheckout(page);
  await fillValidEmail(page);
  await page.locator("#coupon").fill("SAVE10");
  await page.getByRole("button", { name: "Apply coupon" }).click();
  await page.getByRole("button", { name: "Place order" }).click();

  await page.waitForLoadState("domcontentloaded");
});
