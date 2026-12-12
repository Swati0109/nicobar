# Nicobar Promotion – Risk-Based Test Strategy

**Feature:** Buy any 2 selected products and get 20% discount

**Primary risks:** Incorrect product eligibility, incorrect discount calculation, inconsistent totals across cart and checkout, and incorrect order/payment state.

## 1. Assumptions and Questions to Confirm

The requirement does not define whether "any 2" means two units of one eligible SKU or two distinct eligible SKUs. Both interpretations are covered in the scenarios below.

Before implementation, the following business rules must be clarified:

- **Product eligibility:** Which products qualify, and where is eligibility maintained?
- **Discount allocation:** Is the 20% discount applied to the lower-priced item, the entire eligible pair, or all eligible items?
- **Multiple pairs:** Can a customer receive multiple discounts when purchasing four or more eligible products?
- **Quantity rules:** Do two units of the same product qualify, or must the products be distinct?
- **Discount calculation:** What rounding method and currency precision should be used?
- **Promotion stacking:** Can the offer be combined with coupons, sale prices or other promotions?
- **Promotion validity:** What happens when a customer adds products before expiry but checks out after the promotion expires?
- **Returns and cancellations:** How should the discount be reversed when an order or part of an eligible pair is cancelled or returned?

Product eligibility should be determined by an authoritative promotion configuration or backend service, not by product names or client-side assumptions.

Until these rules are confirmed, expected outcomes involving discount allocation and policy remain requirements questions rather than assumed business behaviour.

## 2. Prioritised Test Scenarios

| ID | Priority | Scenario / Test Intent | Expected Result | Type | Reason |
|---|---|---|---|---|---|
| PROMO-01 | P0 | Add two distinct eligible products to the cart. | Promotion is applied according to the confirmed offer rule; cart and order summary agree. | Automate | Core revenue path and primary business requirement. |
| PROMO-02 | P0 | Add two units of the same eligible product. | Eligibility follows the confirmed interpretation of "any 2"; no unintended discount is applied. | Automate | Covers a key requirement ambiguity and quantity boundary. |
| PROMO-03 | P0 | Add one eligible and one ineligible product. | Only qualifying products receive the permitted discount; the ineligible product remains at full price. | Automate | Prevents over-discounting and revenue leakage. |
| PROMO-04 | P0 | Add two ineligible products. | No promotion is applied; normal prices and totals remain unchanged. | Automate | Validates negative eligibility behaviour. |
| PROMO-05 | P0 | Validate discount arithmetic, rounding, line totals, subtotal and payable total. | All values match the agreed calculation and rounding policy across PDP, cart, checkout and order summary. | Automate | Pricing integrity is the most commercially critical assertion. |
| PROMO-06 | P0 | Complete checkout as a guest and as a logged-in customer, wherever both journeys are supported. | Promotion eligibility and totals remain consistent across supported checkout journeys. | Automate | Ensures authentication state does not unexpectedly affect pricing. |
| PROMO-07 | P1 | Add four or more eligible products or multiple eligible pairs. | Number of discounts and eligible items follow the confirmed pair-allocation rule. | Automate | Identifies under- or over-application of discounts. |
| PROMO-08 | P1 | Combine the offer with another coupon, sale price or promotion. | Stacking, exclusion or priority follows the documented promotion policy. | Automate | Prevents unintended double discounts and pricing conflicts. |
| PROMO-09 | P1 | Change quantity or remove an eligible product from the cart. | Promotion recalculates correctly and all totals remain consistent. | Automate | Detects stale discounts after cart modifications. |
| PROMO-10 | P1 | An eligible product becomes out of stock or a selected variant becomes unavailable. | Unavailable items cannot qualify for checkout; cart and discount state are recalculated correctly. | Automate | Covers inventory and product-variant dependencies. |
| PROMO-11 | P1 | Payment succeeds, fails or times out after the promotion is calculated. | Successful payment creates one correctly priced order; failure or timeout does not create an incorrectly paid or duplicate order. | Automate | Protects order and payment consistency. Use payment sandbox outcomes. |
| PROMO-12 | P1 | Cancel an order or return one item from a discounted pair. | Refund and discount reversal follow the agreed policy, and order/refund records reconcile. | Manual initially | Requires confirmed business policy and refund-system coordination; automate once stable sandbox support exists. |
| PROMO-13 | P1 | Validate promotion API responses and persisted order/line-item data. | Server-side eligibility, discount amount, currency and order totals match the UI and authoritative rules. | Automate | Detects client-side manipulation and backend/UI data inconsistencies. |
| PROMO-14 | P1 | Regression: complete a normal purchase without an eligible pair. | Existing search, PDP, cart, checkout and payment flows work without an incorrect discount. | Automate | Protects existing shopping journeys and revenue. |
| PROMO-15 | P2 | Validate responsive mobile and desktop journeys across PLP, PDP, cart and checkout. | Promotion messaging, price breakdown and controls remain readable and usable across supported screen sizes. | Manual initially | Exploratory visual and usability testing; automate key responsive smoke checks later. |
| PROMO-16 | P1 | Two customers attempt to purchase the last eligible item simultaneously. | Inventory remains consistent; the system prevents overselling and does not create an invalid promotional order. | Automate | Covers concurrency, inventory integrity and simultaneous checkout risks. |
| PROMO-17 | P1 | Add eligible products before promotion expiry but attempt checkout after expiry. | Promotion application follows the documented expiry and reservation policy. | Automate | Prevents incorrect discounts outside the promotion's validity period. |

## 3. Automation Approach

- Automate deterministic business rules at API/service level wherever possible, supported by a smaller number of end-to-end UI tests covering critical purchase journeys.
- Use controlled test fixtures for eligible and ineligible SKUs, stock availability, product variants, customer states, coupon combinations and payment outcomes.
- Calculate expected amounts independently in test code using integer minor units (cents/paise), with an explicitly defined rounding rule.
- Validate promotion decisions and discount amounts using backend responses and persisted order records, in addition to visible cart and checkout summaries.
- Include negative, boundary and regression scenarios to ensure the promotion does not affect normal purchase behaviour.
- Keep cancellation and returns exploratory initially until refund and discount-reversal policies are confirmed. Introduce API and end-to-end automation once stable sandbox support is available.
- Use controlled data and repeatable test environments to reduce dependency on changing catalogue, inventory and promotion configurations.

## 4. Scope Boundary for the Supplied Automation

The Nicobar promotion is not implemented on `https://practicesoftwaretesting.com`.

The supplied Playwright test therefore exercises the required generic e-commerce journey:

**Search → Product Listing → Product Details → Quantity Selection → Add Two Different Products → Cart Validation → Demo Checkout**

It validates normal product prices, quantities, individual line totals and cart totals, followed by a simulated checkout.

It does **not** claim to validate Nicobar product eligibility or the 20% promotional discount. The promotion-specific scenarios in this strategy describe how the feature should be tested in Nicobar's own authorised test environment.

## 5. Test Execution and Reporting

- Execute the automated purchase journey using Playwright Test.
- Capture screenshots, video and trace information on failure for debugging.
- Generate an HTML execution report to review test results and execution evidence.
- Run the critical purchase journey repeatedly against the demo environment to identify instability caused by shared test data or application changes.

**Overall testing objective:** Ensure the promotion is applied accurately, consistently and securely without affecting existing shopping, checkout, payment or refund workflows.