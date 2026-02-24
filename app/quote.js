const subtotalInput = document.querySelector('[data-testid="q-subtotal"]');
const countrySelect = document.querySelector('[data-testid="q-country"]');
const shippingSelect = document.querySelector('[data-testid="q-shipping"]');
const tierSelect = document.querySelector('[data-testid="q-tier"]');
const couponInput = document.querySelector('[data-testid="q-coupon"]');
const giftWrapSelect = document.querySelector('[data-testid="q-gift-wrap"]');
const calculateButton = document.querySelector('[data-testid="q-calculate"]');
const clientTotalNode = document.querySelector('[data-testid="q-client-total"]');
const serverTotalNode = document.querySelector('[data-testid="q-server-total"]');
const riskLevelNode = document.querySelector('[data-testid="q-risk-level"]');
const mismatchWarningNode = document.querySelector('[data-testid="q-mismatch-warning"]');

function round2(value) {
  return Number(value.toFixed(2));
}

function toBoolean(value) {
  return value === "true";
}

function clientCalculate(payload) {
  const loyaltyRateByTier = {
    none: 0,
    silver: 0.05,
    gold: 0.1
  };
  const loyaltyRate = loyaltyRateByTier[payload.loyaltyTier] || 0;
  const couponRate = payload.couponCode === "BULK15" && payload.subtotal >= 200 ? 0.15 : 0;
  const discountRate = Math.min(0.2, loyaltyRate + couponRate);

  // Intentional logic flaw: client tax/shipping diverges from backend at edge values.
  const preDiscountTaxable = payload.subtotal;
  const discountedSubtotal = payload.subtotal * (1 - discountRate);
  const taxRate = payload.country === "EU" ? 0.2 : 0.08;
  const shippingFee = payload.shippingMethod === "express" ? 18 : discountedSubtotal > 120 ? 0 : 8;
  const giftWrapFee = payload.giftWrap ? 5 : 0;
  const taxAmount = preDiscountTaxable * taxRate;

  return round2(discountedSubtotal + taxAmount + shippingFee + giftWrapFee);
}

async function requestServerQuote(payload) {
  const response = await fetch("/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    throw new Error("Failed to fetch quote");
  }
  return response.json();
}

async function calculateQuote() {
  const payload = {
    subtotal: Number(subtotalInput.value || "0"),
    country: countrySelect.value,
    shippingMethod: shippingSelect.value,
    loyaltyTier: tierSelect.value,
    couponCode: couponInput.value.trim(),
    giftWrap: toBoolean(giftWrapSelect.value)
  };

  const clientTotal = clientCalculate(payload);
  clientTotalNode.textContent = clientTotal.toFixed(2);

  try {
    const quote = await requestServerQuote(payload);
    const serverTotal = Number(quote.total);
    serverTotalNode.textContent = serverTotal.toFixed(2);
    riskLevelNode.textContent = quote.riskLevel;

    const mismatch = Math.abs(clientTotal - serverTotal) > 0.001;
    mismatchWarningNode.className = mismatch ? "warning show" : "warning";
  } catch (_err) {
    serverTotalNode.textContent = "ERR";
    riskLevelNode.textContent = "UNKNOWN";
    mismatchWarningNode.className = "warning show";
  }
}

calculateButton.addEventListener("click", () => {
  void calculateQuote();
});

void calculateQuote();
