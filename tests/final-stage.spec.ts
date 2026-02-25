import { expect, test } from "@playwright/test";
import { fillValidEmail, gotoCheckout } from "./support/testHelpers";

test.describe("Final stage flow", () => {
  test("reaches confirmation without applying coupon", async ({ page }) => {
    await gotoCheckout(page);
    await fillValidEmail(page);

    await page.getByRole("button", { name: "Go to confirmation" }).click();

    await expect(page).toHaveURL(/confirmation\.html/);
    await expect(page.getByText("Order Confirmation")).toBeVisible();
  });

  test("shows pending review for high risk orders", async ({ page }) => {
    await page.goto("/confirmation.html?orderId=ORD-123&total=90.00");
    await page.locator("#delivery-method").selectOption("express");
    await page.locator("#insured").selectOption("true");
    await page.getByRole("button", { name: "Calculate delivery" }).click();

    await page.getByRole("button", { name: "Proceed to final stage" }).click();
    await page.getByRole("button", { name: "Complete order" }).click();

    await expect(page.locator(".status")).toContainText("PENDING_REVIEW");
  });
});
