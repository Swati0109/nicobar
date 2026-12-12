# Nicobar – Senior QA Automation Assignment

## What is included

- `TEST_STRATEGY.md` – risk-prioritised scenarios for the proposed 20% promotion.
- `tests/purchase-journey.spec.js` – the required end-to-end shopping journey.
- `pages/shop.page.js` – search, product listing and product-detail actions.
- `pages/checkout.page.js` – cart checks and checkout actions.
- `test-data/customer.js` – demo login credentials and shipping details.
- `playwright.config.js` – browser settings, HTML report and failure evidence.

The code is intentionally kept small: two page objects and one test. Comments explain the purpose of each step and method without unnecessarily repeating the JavaScript syntax.

## Important scope note

The Practice Software Testing demo does not implement Nicobar's "Buy any 2 selected products and get 20% discount" promotion.

The UI test therefore checks the demo store's displayed product prices, quantities, line totals, cart total and dummy checkout. The promotion-specific scenarios are covered in `TEST_STRATEGY.md`; this test does not claim to validate a discount that is not present on the demo site.

## Run locally (Windows)

Use Node.js 20 or newer. Open a terminal in the project folder and run:

```bash
npm install
npx playwright install chromium
npm test
```

Useful commands:

```bash
npm run test:headed   # Show the browser while the test runs
npm run test:debug    # Open Playwright Inspector for debugging
npm run report        # Open the HTML report after a test run
```

The HTML report is saved in `playwright-report/`. Screenshots, video and trace files from failures are saved in `test-results/`.

## Demo account configuration

The test uses a dedicated account registered on the Practice Software Testing demo website.

Update the email and password in `test-data/customer.js` with valid demo account credentials before running the test.

Use a dedicated test account only. Do not use personal or Nicobar account credentials, and do not include passwords in a public repository or final submission ZIP.

## How the test works

1. Opens the demo store.
2. Searches for pliers and waits for a result whose name matches that search.
3. Opens the matching product, reads its displayed price, sets quantity to two and adds it to the cart.
4. Returns to the home page, searches for a hammer and waits for a matching result before selecting it.
5. Adds one hammer and checks that the two selected product names differ.
6. Checks each cart quantity and line total, then compares the cart total with a total calculated independently by the test.
7. Continues through login (if requested), shipping address and a simulated payment option.
8. Checks for an order confirmation message.

The search-result check prevents the test from treating an old product card as the result of a new search. If the public catalogue no longer has a matching item, the test should fail with a clear search-result assertion rather than silently buying the wrong product.

## Required reflection questions

### 1. What did you choose not to do, and why?

I did not automate all the scenarios in the test strategy or test the Nicobar promotion on the demo store. The demo site does not implement that promotion, and the assignment asks for one critical purchase journey. I focused on making that journey readable and checking the displayed prices and totals.

### 2. What is the weakest part of your submission?

The UI test depends on a shared public demo site. Its catalogue, test IDs and checkout flow can change, so I would strengthen the test with a controlled test environment and stable product fixtures. I would also run it repeatedly before treating it as stable.

### 3. Where was AI wrong, and how did you catch it?

The first version of the search flow waited only for a product card to be visible. During execution, the second search returned the same product as the first search. The distinct-product assertion caught this.

I changed the search step to wait for a result whose name matches the requested search term. The test now selects that matching result instead of blindly clicking the first card.

## Before submitting

Run `npm test` on the candidate's machine and inspect the HTML report.

A source-code or syntax check is not the same as a successful browser run. If the shared demo site changes, use the screenshot and trace in `test-results/` to identify the failing step and update the relevant page object.

The candidate should be able to explain and modify every part of this project.