import { expect, test } from "@playwright/test";
import { gotoCheckout } from "./support/testHelpers";

test("applies coupon and updates total", async ({ page }) => {
  await gotoCheckout(page);
  await page.getByTestId("coupon").fill("SAVE10");
  await page.getByTestId("apply-coupon").click();

  await page.waitForTimeout(80);

  await expect(page.getByTestId("total")).toHaveText("90.00");
});
