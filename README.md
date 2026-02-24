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
  - invalid coupon should show an error message
  - successful order returns and displays an `orderId`
  - failed order shows `"Payment failed"`

### Page 2: Quote Calculator (`/quote.html`)
- Purpose: validate multi-factor pricing and risk logic.
- Inputs: subtotal, country, shipping method, loyalty tier, coupon code, gift wrap.
- Outputs:
  - client total
  - server total (`POST /api/quote`)
  - risk level
  - client/server mismatch warning
- Output meaning:
  - client total = browser-side estimate from current form inputs
  - server total = backend-computed quote (authoritative value)
  - risk level = backend risk classification for the quote scenario (`LOW` or `HIGH`)
  - mismatch warning = shown when client and server totals do not match
- Expected behavior:
  - backend quote response is source of truth
  - high-value express orders can return `HIGH` risk
  - mismatches should be clearly visible in UI

### API requirements
- `POST /api/coupon`
  - `SAVE10` => `200` `{ valid: true, discount: 0.1 }`
  - other => `400` `{ valid: false, message: "Invalid coupon" }`
- `POST /api/order`
  - `total <= 90` => `200` `{ orderId: "ORD-123" }`
  - `total > 90` => `500` `{ error: "Payment failed" }`
- `POST /api/quote`
  - returns computed `total`, `riskLevel`, and `breakdown`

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
