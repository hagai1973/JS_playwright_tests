import { test } from "@playwright/test";
import { fillValidEmail, gotoCheckout } from "./support/testHelpers";

test("places an order", async ({ page }) => {
  await gotoCheckout(page);
  await fillValidEmail(page);
  await page.getByTestId("coupon").fill("SAVE10");
  await page.getByTestId("apply-coupon").click();
  await page.getByTestId("place-order").click();

  await page.waitForLoadState("domcontentloaded");
});
