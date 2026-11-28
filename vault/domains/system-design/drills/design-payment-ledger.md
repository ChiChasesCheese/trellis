---
nodes: [q.payment]
tags: [fintech, flagship]
---
# Drill: Design a payment ledger service

Design the ledger at the core of a payment platform: it records every money
movement (charges, refunds, payouts, fees), serves balance queries, and feeds
settlement and reconciliation.

**Constraints to state and honor**
- 5k writes/s peak, entries immutable, zero tolerance for lost or double-counted money.
- Balance reads: merchant dashboard (stale OK) vs payout eligibility check (must be exact).
- One merchant (hot account) can be 10% of total volume.
- Daily settlement cutoff; external reconciliation against processor files.

**Grading points (what a strong answer hits)**
- Double-entry invariant enforced at write time; corrections as reversing entries ([[pay-ledger-double-entry-problem]], [[pay-ledger-double-entry-best-practice]]).
- Idempotency keys on the write API; stored-response replay ([[hi-sdx-idem-replay-stored-response]]).
- Balance = snapshot + delta replay; hot-account strategy ([[pay-ledger-balances-holds-concurrent-deduction]], [[pay-ledger-balances-holds-stored-vs-computed]]).
- Ledger as append-only log feeding derived views ([[hi-sdx-an-cache-as-derived]]).
- Cutoff semantics and three-way reconciliation ([[pay-ledger-immutability-as-of]], [[pay-ledger-double-entry-failure-missing-leg]], [[pay-reconciliation-three-way-records]]).
- Isolation level choice for concurrent entry + balance check ([[hi-c-sd-dealing-with-contention-x04-write-skew-fix]]).
- PSP-side idempotency key layered on top of the client-facing one, so losing our own state never causes a second real charge ([[hi-sdx-fu-pay-write-intent-first]]).
- A PSP call timeout is treated as unknown, never retried blindly — the pending ledger entry is written before the call so recovery can query the PSP's true state instead of guessing ([[hi-x-unknown-outcome-and-reconciliation-2-compare]], [[hi-sdx-fu-pay-write-intent-first]]).
- The platform fee account is touched by every charge, so its write rate tracks total system throughput regardless of merchant-based sharding; at 10x volume this forces batched writes rather than further sharding ([[hi-sdx-fu-pay-fee-account-hotspot]], [[hi-sdx-fu-pay-fee-account-hotspot]]).

**Solution**: [[solution-payment-system]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
