const params = new URLSearchParams(window.location.search);
const state = {
  orderId: params.get("orderId") || "",
  baseTotal: Number(params.get("total") || "0"),
  insuranceFee: 0,
  shippingFee: 0
};

const orderIdNode = document.querySelector('[data-testid="c-order-id"]');
const baseTotalNode = document.querySelector('[data-testid="c-base-total"]');
const deliveryMethodSelect = document.querySelector('[data-testid="c-delivery-method"]');
const insuredSelect = document.querySelector('[data-testid="c-insured"]');
const calculateButton = document.querySelector('[data-testid="c-calculate-delivery"]');
const etaNode = document.querySelector('[data-testid="c-eta-days"]');
const riskNode = document.querySelector('[data-testid="c-risk-level"]');
const finalTotalNode = document.querySelector('[data-testid="c-final-total"]');
const warningNode = document.querySelector('[data-testid="c-warning"]');
const goFinalButton = document.querySelector('[data-testid="c-go-final"]');

function readInsuredValue() {
  return insuredSelect.value === "true";
}

async function fetchFulfillmentEstimate() {
  const payload = {
    orderId: state.orderId,
    shippingMethod: deliveryMethodSelect.value,
    insured: readInsuredValue()
  };

  const response = await fetch("/api/fulfillment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to get fulfillment estimate");
  }

  return response.json();
}

async function calculateDelivery() {
  warningNode.className = "warning";
  try {
    const estimate = await fetchFulfillmentEstimate();
    etaNode.textContent = `${estimate.etaDays} days`;
    riskNode.textContent = estimate.riskLevel;

    // Intentional app bug for interview: turning insurance off keeps stale insurance fee.
    if (readInsuredValue()) {
      state.insuranceFee = Number(estimate.insuranceFee);
    }

    // Intentional app bug for interview: switching express -> standard can keep stale shipping fee.
    if (deliveryMethodSelect.value === "express") {
      state.shippingFee = Number(estimate.shippingFee);
    }

    const finalTotal = state.baseTotal + state.shippingFee + state.insuranceFee;
    finalTotalNode.textContent = finalTotal.toFixed(2);
  } catch (_err) {
    warningNode.className = "warning show";
  }
}

orderIdNode.textContent = state.orderId || "-";
baseTotalNode.textContent = state.baseTotal.toFixed(2);
finalTotalNode.textContent = state.baseTotal.toFixed(2);

calculateButton.addEventListener("click", () => {
  void calculateDelivery();
});

goFinalButton.addEventListener("click", () => {
  const params = new URLSearchParams({
    orderId: state.orderId,
    finalTotal: finalTotalNode.textContent || state.baseTotal.toFixed(2),
    riskLevel: riskNode.textContent || "LOW"
  });
  window.location.href = `/final-stage.html?${params.toString()}`;
});
