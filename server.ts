import express from "express";
import path from "path";

const app = express();
const port = Number(process.env.PORT ?? 3001);
const appDir = path.join(__dirname, "app");

app.use(express.json());
app.use(express.static(appDir));

app.post("/api/coupon", (req, res) => {
  const code = String(req.body?.code ?? "");

  if (code === "SAVE10") {
    return res.status(200).json({ valid: true, discount: 0.1 });
  }

  return res.status(400).json({ valid: false, message: "Invalid coupon" });
});

app.post("/api/order", (req, res) => {
  const total = Number(req.body?.total ?? NaN);

  if (Number.isNaN(total)) {
    return res.status(400).json({ error: "Invalid total" });
  }

  if (total <= 90) {
    return res.status(200).json({ orderId: "ORD-123" });
  }

  return res.status(500).json({ error: "Payment failed" });
});

app.post("/api/quote", (req, res) => {
  const subtotal = Number(req.body?.subtotal ?? NaN);
  const shippingMethod = String(req.body?.shippingMethod ?? "standard");
  const country = String(req.body?.country ?? "US");
  const loyaltyTier = String(req.body?.loyaltyTier ?? "none");
  const couponCode = String(req.body?.couponCode ?? "").trim();
  const giftWrap = Boolean(req.body?.giftWrap);

  if (Number.isNaN(subtotal) || subtotal < 0) {
    return res.status(400).json({ error: "Invalid subtotal" });
  }

  const loyaltyDiscountRateByTier: Record<string, number> = {
    none: 0,
    silver: 0.05,
    gold: 0.1
  };
  const loyaltyDiscountRate = loyaltyDiscountRateByTier[loyaltyTier] ?? 0;
  const couponDiscountRate = couponCode === "BULK15" && subtotal >= 200 ? 0.15 : 0;
  const discountRate = Math.min(0.2, loyaltyDiscountRate + couponDiscountRate);

  const discountedSubtotal = subtotal * (1 - discountRate);
  const taxRate = country === "EU" ? 0.2 : 0.08;
  const shippingFee = shippingMethod === "express" ? 18 : discountedSubtotal >= 120 ? 0 : 8;
  const giftWrapFee = giftWrap ? 5 : 0;
  const taxAmount = discountedSubtotal * taxRate;
  const total = Number((discountedSubtotal + taxAmount + shippingFee + giftWrapFee).toFixed(2));

  const riskLevel = shippingMethod === "express" && discountedSubtotal > 250 ? "HIGH" : "LOW";

  return res.status(200).json({
    total,
    riskLevel,
    breakdown: {
      subtotal,
      discountRate,
      discountedSubtotal: Number(discountedSubtotal.toFixed(2)),
      taxRate,
      taxAmount: Number(taxAmount.toFixed(2)),
      shippingFee,
      giftWrapFee
    }
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(appDir, "index.html"));
});

app.listen(port, () => {
  console.log(`Checkout app listening on http://127.0.0.1:${port}`);
});
