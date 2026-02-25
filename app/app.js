const BASE_TOTAL = 100.0;

const state = {
  total: BASE_TOTAL
};

const emailInput = document.querySelector('[data-testid="email"]');
const couponInput = document.querySelector('[data-testid="coupon"]');
const applyCouponButton = document.querySelector('[data-testid="apply-coupon"]');
const totalLabel = document.querySelector('[data-testid="total"]');
const placeOrderButton = document.querySelector('[data-testid="place-order"]');
const goConfirmationButton = document.querySelector('[data-testid="go-confirmation"]');
const messageArea = document.querySelector('[data-testid="message"]');

function isValidEmail(email) {
  return email.includes("@") && email.includes(".");
}

function setMessage(text, variant) {
  messageArea.textContent = text;
  messageArea.className = variant ? `message ${variant}` : "message";
}

function renderTotal() {
  totalLabel.textContent = state.total.toFixed(2);
}

emailInput.addEventListener("input", () => {
  const validEmail = isValidEmail(emailInput.value.trim());
  placeOrderButton.disabled = !validEmail;
  goConfirmationButton.disabled = !validEmail;
});

applyCouponButton.addEventListener("click", async () => {
  const code = couponInput.value.trim();
  setMessage("Applying coupon...", "");

  try {
    const response = await fetch("/api/coupon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });
    const payload = await response.json();

    if (!response.ok) {
      setMessage(payload.message || "Invalid coupon", "error");
      return;
    }

    const randomLagMs = Math.floor(Math.random() * 220) + 40;
    setTimeout(() => {
      state.total = state.total - BASE_TOTAL * payload.discount;
      renderTotal();
      setMessage("Coupon applied", "success");
    }, randomLagMs);
  } catch (_err) {
    setMessage("Coupon service unavailable", "error");
  }
});

placeOrderButton.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  setMessage("Placing order...", "");

  try {
    const response = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, total: state.total })
    });
    const payload = await response.json();

    if (response.ok) {
      setMessage(`Order placed: ${payload.orderId}`, "success");
      setTimeout(() => {
        const params = new URLSearchParams({
          orderId: String(payload.orderId),
          total: state.total.toFixed(2)
        });
        window.location.href = `/confirmation.html?${params.toString()}`;
      }, 150);
      return;
    }

    setMessage(payload.error || "Payment failed", "error");
  } catch (_err) {
    setMessage("Checkout service unavailable", "error");
  }
});

goConfirmationButton.addEventListener("click", () => {
  const params = new URLSearchParams({
    orderId: "ORD-DRAFT",
    total: state.total.toFixed(2)
  });
  window.location.href = `/confirmation.html?${params.toString()}`;
});

renderTotal();
