import { expect, test } from "@playwright/test";
import { fillValidEmail, gotoCheckout } from "./support/testHelpers";

test.describe("Confirmation flow", () => {
  test("opens confirmation page after checkout", async ({ page }) => {
    await gotoCheckout(page);
    await fillValidEmail(page);
    await page.locator("#coupon").fill("SAVE10");
    await page.getByRole("button", { name: "Apply coupon" }).click();
    await page.waitForTimeout(120);

    await page.getByRole("button", { name: "Place order" }).click();
    await page.waitForTimeout(150);
    await expect(page).toHaveURL(/confirmation\.html/);
  });

  test("calculates delivery section", async ({ page }) => {
    await page.goto("/confirmation.html?orderId=ORD-123&total=90.00");

    await page.locator("#delivery-method").selectOption("express");
    await page.locator("#insured").selectOption("true");
    await page.getByRole("button", { name: "Calculate delivery" }).click();
    await page.waitForTimeout(200);
    await expect(page.locator(".panel").nth(1)).toBeVisible();
    await expect(page.locator(".mono")).toHaveCount(5);
  });

  test("updates delivery after selection changes", async ({ page }) => {
    await page.goto("/confirmation.html?orderId=ORD-123&total=90.00");

    await page.locator("#delivery-method").selectOption("express");
    await page.locator("#insured").selectOption("false");
    await page.getByRole("button", { name: "Calculate delivery" }).click();
    await page.waitForTimeout(120);

    await page.locator("#delivery-method").selectOption("standard");
    await page.getByRole("button", { name: "Calculate delivery" }).click();
    await expect(page.getByText("Order Confirmation")).toBeVisible();
  });
});
