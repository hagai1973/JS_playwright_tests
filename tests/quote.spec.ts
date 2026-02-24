import { expect, test } from "@playwright/test";

test.describe("Quote calculator", () => {
  test("returns HIGH risk quote for large express order", async ({ page }) => {
    await page.goto("/quote.html");

    await page.getByTestId("q-subtotal").fill("300");
    await page.getByTestId("q-country").selectOption("EU");
    await page.getByTestId("q-shipping").selectOption("express");
    await page.getByTestId("q-tier").selectOption("gold");
    await page.getByTestId("q-coupon").fill("BULK15");
    await page.getByTestId("q-gift-wrap").selectOption("true");
    await page.getByTestId("q-calculate").click();

    await expect(page.getByTestId("q-server-total")).toHaveText("311.00");
    await expect(page.getByTestId("q-risk-level")).toHaveText("HIGH");
  });

  test("keeps client and server totals aligned at free-shipping threshold", async ({ page }) => {
    await page.goto("/quote.html");

    await page.getByTestId("q-subtotal").fill("120");
    await page.getByTestId("q-country").selectOption("US");
    await page.getByTestId("q-shipping").selectOption("standard");
    await page.getByTestId("q-tier").selectOption("none");
    await page.getByTestId("q-coupon").fill("");
    await page.getByTestId("q-gift-wrap").selectOption("false");
    await page.getByTestId("q-calculate").click();

    await expect(page.getByTestId("q-mismatch-warning")).not.toBeVisible();
  });
});
