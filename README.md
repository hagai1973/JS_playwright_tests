# Senior QA Automation Live Exercise

## Scenario
**You joined a squad. CI is red. Release is tomorrow.**
You have 60 minutes to debug failures, triage risk, and improve test quality safely.

## Stack
- Node.js
- TypeScript
- Playwright test runner
- Express (tiny mock backend API)
- Static HTML + vanilla JavaScript frontend

## Quick Start

```bash
npm install
npx playwright install
```

Start the app in one terminal:

```bash
npm run start
```

Run tests in another terminal:

```bash
npm test
```

Run Jenkins locally (optional but expected in interview):

```bash
docker compose up --build -d
```

Then open `http://localhost:8080`, create a Pipeline job, and point it to this repository `Jenkinsfile`.

## Application
Minimal checkout app at `http://127.0.0.1:3001` 

### Page 1: Checkout (`/`)
- Purpose: simulate a checkout flow using coupon + order APIs.
- Expected behavior:
  - initial total is `100.00`
  - place order is disabled until email contains `@` and `.`
  - `SAVE10` should reduce total to `90.00`
  - user can continue to confirmation without applying a coupon
  - invalid coupon should show an error message
  - successful order returns and displays an `orderId`
  - failed order shows `"Payment failed"`

### Page 2: Order Confirmation (`/confirmation.html`)
- Purpose: represent the next e2e step after checkout with delivery choices.
- Entry point:
  - user is redirected after successful checkout with `orderId` and `total` in URL params
- Inputs:
  - delivery method (`standard` or `express`)
  - package protection (`yes` or `no`)
- Outputs:
  - estimated delivery days
  - delivery risk level
  - final total after delivery options
- Output meaning:
  - base total = total from checkout
  - final total = base total + delivery fees from backend
  - risk level = backend fulfillment risk (`LOW` or `HIGH`)
- Expected behavior:
  - backend fulfillment response is source of truth
  - express + protected package can return `HIGH` risk
  - turning protection off should remove protection fee from final total

### Page 3: Final Stage (`/final-stage.html`)
- Purpose: finalization step after confirmation.
- Entry point:
  - user continues from confirmation page with `orderId`, `finalTotal`, and `riskLevel`
- Actions:
  - confirm delivery details
  - submit final completion request
- Expected behavior:
  - finalization response should reflect backend decision (`COMPLETED` or `PENDING_REVIEW`)
  - high-risk flows may require manual review

### API requirements
- `POST /api/coupon`
  - `SAVE10` => `200` `{ valid: true, discount: 0.1 }`
  - other => `400` `{ valid: false, message: "Invalid coupon" }`
- `POST /api/order`
  - `total <= 90` => `200` `{ orderId: "ORD-123" }`
  - `total > 90` => `500` `{ error: "Payment failed" }`
- `POST /api/fulfillment`
  - input: `orderId`, `shippingMethod`, `insured`
  - returns delivery estimate: `etaDays`, `shippingFee`, `insuranceFee`, `riskLevel`
- `POST /api/complete`
  - input: `orderId`, `riskLevel`, `acknowledged`
  - returns completion status (`COMPLETED` or `PENDING_REVIEW`)

## Interview Tasks

### Phase 1
- Run tests
- Categorize failures:
  - product bug
  - test bug
  - flake
- List at least 3 critical bugs/issues found (with impact and severity)
- Propose a release plan based on risk

### Phase 2
- Fix CI correctly with minimal, safe changes
- Do **not** weaken assertions
- Validate that the Jenkins pipeline also reflects the expected CI state

### Phase 3

- Improve one weak test meaningfully
- Add one high-value negative test
- Briefly report the critical bugs your improved tests now detect reliably

### Phase 4 (requirement change)
> Coupon can only be applied after email is valid.
Update tests and describe your implementation approach.

## Rules
- No `waitForTimeout`
- Stable selectors required (`data-testid`)
- Explain tradeoffs out loud while working
- Do not use AI for fixing tests or understanding and fixing of logic, you may use it for everything else.

## Notes
Focus on deterministic, risk-based fixes that improve confidence for release readiness.
