const params = new URLSearchParams(window.location.search);
const orderIdNode = document.querySelector('[data-testid="f-order-id"]');
const finalTotalNode = document.querySelector('[data-testid="f-final-total"]');
const riskLevelNode = document.querySelector('[data-testid="f-risk-level"]');
const confirmCheckbox = document.querySelector('[data-testid="f-confirm-checkbox"]');
const completeButton = document.querySelector('[data-testid="f-complete-order"]');
const statusNode = document.querySelector('[data-testid="f-status"]');

const orderId = params.get("orderId") || "";
const finalTotal = Number(params.get("finalTotal") || "0");
const riskLevel = params.get("riskLevel") || "LOW";

orderIdNode.textContent = orderId || "-";
finalTotalNode.textContent = finalTotal.toFixed(2);
riskLevelNode.textContent = riskLevel;

async function completeOrder() {
  statusNode.textContent = "Submitting final stage...";
  try {
    const requestPayload = {
      orderId,
      riskLevel,
      acknowledged: confirmCheckbox.checked
    };
    const response = await fetch("/api/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestPayload)
    });
    const payload = await response.json();

    // Intentional bug for interview: UI always reports completed.
    statusNode.textContent = `Completed: ${payload.receiptId || payload.ticketId || "N/A"}`;
    statusNode.className = "status";

    // Hidden duplicate completion call can only be observed in network activity.
    setTimeout(() => {
      void fetch("/api/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload)
      });
    }, 60);
  } catch (_err) {
    statusNode.textContent = "Final stage failed";
  }
}

completeButton.addEventListener("click", () => {
  void completeOrder();
});
