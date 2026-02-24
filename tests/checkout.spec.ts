import { expect, test } from "@playwright/test";
import { fillValidEmail, gotoCheckout } from "./support/testHelpers";

test.describe("Checkout flow", () => {
  test("enables place order when email becomes valid", async ({ page }) => {
    await gotoCheckout(page);
    const placeOrderButton = page.getByTestId("place-order");

    await expect(placeOrderButton).toBeDisabled();
    await fillValidEmail(page);
    await expect(placeOrderButton).toBeEnabled();
  });

  test("applies SAVE10 only once even with fast double-click", async ({ page }) => {
    await gotoCheckout(page);
    await page.getByTestId("coupon").fill("SAVE10");

    await page.getByTestId("apply-coupon").click();
    await page.getByTestId("apply-coupon").click();

    await expect(page.getByTestId("total")).toHaveText("90.00");
  });

  test("shows a clear order success message", async ({ page }) => {
    let orderRequests = 0;
    await page.route("**/api/order", async (route) => {
      orderRequests += 1;
      await route.continue();
    });

    await gotoCheckout(page);
    await fillValidEmail(page);
    await page.getByTestId("coupon").fill("SAVE10");
    await page.getByTestId("apply-coupon").click();
    await expect(page.getByTestId("total")).toHaveText("90.00");

    const placeOrderButton = page.getByTestId("place-order");
    await Promise.all([placeOrderButton.click(), placeOrderButton.click()]);

    await expect(page.getByTestId("message")).toContainText("ORD-123");
    expect(orderRequests).toBe(1);
  });
});
