import { expect, test } from "@playwright/test";

test.describe("Coupon API", () => {
  test("returns 200 for SAVE10", async ({ request }) => {
    const response = await request.post("/api/coupon", {
      data: { code: "SAVE10" }
    });

    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toEqual({ valid: true, discount: 0.1 });

  });
});
