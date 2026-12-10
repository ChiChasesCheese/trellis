---
nodes: [tt.sd.tt-wallet-ledger-service]
tags: [problem]
---
# Drill: Design a digital wallet that transfers balances between accounts on different shards

A P2P wallet product: users hold a balance and can transfer to any other user's wallet.
Accounts are sharded by account id across many shards, and most transfers land on two
different shards. Balances must never go negative and must never be lost or duplicated,
even under concurrent transfers and shard failures.

**Constraints to state and honor**
- 256 account shards, peak ~1,450 transfers/sec, P99 transfer latency < 1s.
- Balance reads must be linearizable relative to a completed transfer — no stale "money
  missing" window.
- One leg of some transfers is external (bank top-up / withdrawal via a PSP), not another
  wallet shard.
- Accounts must be migratable to a different shard without losing in-flight transfers.

**Grading points**
- Compute the fraction of transfers that are cross-shard given the shard count, and use it
  to justify treating cross-shard coordination as the default path, not an edge case
  ([[hi-sdx-wallet-cross-shard-default]]).
- Choose the coordination protocol by whether each participant is internal or external:
  2PC for wallet-to-wallet, TCC for the external PSP/bank leg
  ([[hi-sdx-wallet-2pc-vs-tcc-participants]], [[hi-sdx-2pc-internal-vs-xa]]).
- Explain a concrete TCC failure mode (dangling/suspension) and the fencing-log fix
  ([[bagu-tcc-4-hanging]]).
- Explain why a saga is wrong for the core money movement but fine for side effects
  ([[hi-sdx-fu-wallet-why-not-saga]], [[hi-c-sd-multi-step-processes-b02-saga-isolation]]).
- Require the event-log replay function to be a deterministic pure reducer, and justify why
  ([[hi-sdx-fu-wallet-deterministic-reducer]]).
- Design a shard migration procedure that never lets an in-flight transfer diverge between
  source and target ([[hi-sdx-wallet-shard-migration]]).
- State a snapshot cadence for balance derivation and justify it with the growth of a heavy
  account's event count ([[hi-sdx-fu-wallet-snapshot-cadence]], [[pay-ledger-balances-holds-stored-vs-computed]]).

**Solution**: [[solution-digital-wallet]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
