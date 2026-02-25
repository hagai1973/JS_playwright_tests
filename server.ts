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

app.post("/api/fulfillment", (req, res) => {
  const orderId = String(req.body?.orderId ?? "").trim();
  const shippingMethod = String(req.body?.shippingMethod ?? "standard");
  const insured = Boolean(req.body?.insured);

  if (!orderId) {
    return res.status(400).json({ error: "Missing orderId" });
  }

  const shippingFee = shippingMethod === "express" ? 15 : 0;
  const insuranceFee = insured ? 5 : 0;
  const etaDays = shippingMethod === "express" ? 2 : 5;
  const riskLevel = shippingMethod === "express" && insured ? "HIGH" : "LOW";

  return res.status(200).json({
    etaDays,
    shippingFee,
    insuranceFee,
    riskLevel
  });
});

app.post("/api/complete", (req, res) => {
  const orderId = String(req.body?.orderId ?? "").trim();
  const riskLevel = String(req.body?.riskLevel ?? "LOW");

  if (!orderId) {
    return res.status(400).json({ error: "Missing orderId" });
  }

  if (riskLevel === "HIGH") {
    return res.status(202).json({ status: "PENDING_REVIEW", ticketId: "REV-401" });
  }

  return res.status(200).json({ status: "COMPLETED", receiptId: "RCPT-1001" });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(appDir, "index.html"));
});

app.listen(port, () => {
  console.log(`Checkout app listening on http://127.0.0.1:${port}`);
});
