import { expect, test } from "@playwright/test";
import { gotoCheckout } from "./support/testHelpers";

test("applies coupon and updates total", async ({ page }) => {
  await gotoCheckout(page);
  await page.locator("#coupon").fill("SAVE10");
  await page.getByRole("button", { name: "Apply coupon" }).click();

  await page.waitForTimeout(80);

  await expect(page.locator(".total-value span")).toHaveText("90.00");
});
