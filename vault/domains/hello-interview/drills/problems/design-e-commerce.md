---
nodes: [q.e-commerce]
tags: [problem]
---
# Drill: Design the core purchase flow for an e-commerce platform (Amazon-style)

Users browse product pages, add items to a cart (anonymous or logged in), and check out.
Third-party sellers list their own prices and stock against a shared product catalogue.
Assume 50M DAU, ~1.2B product-page views/day, and ~850,000 orders/day.

**Constraints to state and honor**
- Product-page read latency target P99 < 150ms, served overwhelmingly from cache/CDN.
- Inventory must never oversell at the moment of checkout; the catalogue's displayed
  stock is allowed to be a few seconds stale.
- An order, once created, must never be silently lost, even if payment, fulfillment or
  notification is temporarily unavailable.
- The same order can contain items from multiple sellers, each with independent price,
  stock, and refund/settlement.

**Grading points**
- Assigns a different consistency guarantee to catalogue, cart, checkout/inventory, and
  order instead of one model for everything, and can say why each domain needs its own
  ([[hi-sdx-fu-ecom-consistency-by-domain]]).
- Computes the product-page read:write ratio and derives that it must be served from
  cache/CDN with layered freshness rather than the source of truth
  ([[hi-sdx-fu-ecom-consistency-by-domain]]).
- Computes ordinary-SKU inventory-decrement QPS and argues it fits under a relational
  primary's conditional-update ceiling — only a promoted/contended SKU needs the
  flash-sale-style atomic-decrement path ([[hi-sdx-ecom-read-heavy-numbers]]).
- Designs the cart split — anonymous in a TTL-bound store, logged-in durable, merged once
  explicitly at login — and explains why continuous sync isn't needed
  ([[hi-sdx-ecom-cart-merge]]).
- Reserves inventory at checkout-start with a short TTL rather than at add-to-cart or only
  after payment succeeds, and can state the oversell/undersell trade each alternative makes
  ([[hi-sdx-fu-ecom-reservation-timing]]).
- Orders the order saga's steps so the hardest-to-compensate action (fulfillment) comes
  last, after payment, after inventory reservation
  ([[hi-sdx-fu-ecom-saga-pivot-order]], [[hi-c-sd-multi-step-processes-b02-saga-isolation]]).
- Writes the order and the saga-kickoff event in one local transaction (transactional
  outbox) instead of writing then publishing separately
  ([[hi-x-transactional-outbox-1-common]], [[hi-x-transactional-outbox-1-common]]).
- For the marketplace variant, precomputes the buy box for read performance but refreshes
  it on a seller-side price/stock change event, not only on a batch schedule
  ([[hi-sdx-ecom-buy-box-refresh]]).
- Can reason about a Black Friday traffic spike from the computed numbers: the order-write
  path stays within normal capacity while the read path needs cache pre-warming and
  admission control for specifically promoted SKUs
  ([[hi-sdx-ecom-read-heavy-numbers]]).
- Recognizes when a scenario has degenerated into the flash-sale problem (a single SKU
  under extreme contention) and reaches for that design instead of reinventing it
  ([[hi-sdx-ecom-read-heavy-numbers]]).

**Solution**: [[solution-e-commerce]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
