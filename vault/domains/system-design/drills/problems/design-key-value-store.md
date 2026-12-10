---
nodes: [q.kv]
tags: [problem]
---
# Drill: Design a highly-available distributed key-value store

Design a Dynamo-style key-value store: `get(key)` / `put(key, value)` / `delete(key)`
only, backing session, shopping-cart and preference data for a platform with 300M monthly
active users. Writes must keep succeeding even when a minority of nodes are unreachable.

**Constraints to state and honor**
- ~555,556 peak client QPS (read:write ≈ 9:1), ~3.6 TB of data at N=3 replication.
- 99.9% of reads and writes complete within 300ms at peak load (align with Dynamo's
  published SLA).
- Eventual consistency: concurrent writes must never be silently dropped.
- The cluster must add/remove physical nodes online without a full remap of the key space.

**Grading points**
- Sizes the cluster by per-node operation throughput under N-way replication fan-out
  (QPS × N), not by raw byte count, and explains why storage capacity is not the binding
  constraint here ([[hi-sdx-kv-qps-sizing]]).
- Chooses consistent hashing with virtual nodes over range partitioning or a fixed
  `hash(key) % P` scheme, and explains why the alternatives make online rebalancing
  expensive ([[hi-pt-key-value-store-5-fixed-partitions]], [[hi-sd-consistent-hashing-3-virtual-nodes]]).
- Picks an N/R/W quorum configuration (e.g. N=3, R=2, W=2) satisfying W+R>N, and can
  compute how quorum reads/writes improve availability over a single node
  ([[hi-sdx-kv-quorum-availability]], [[hi-c-sd-cap-theorem-b01-quorum]]).
- Handles a preferred node's unavailability with sloppy quorum and hinted handoff instead
  of rejecting the write, and explains why a strict quorum would violate the availability
  requirement ([[hi-sdx-repl-sloppy-quorum]], [[hi-sdx-repl-sloppy-quorum]]).
- Resolves concurrent writes with vector clocks (returning sibling versions to the client)
  rather than last-write-wins by timestamp, and can state why LWW silently loses data
  ([[hi-sdx-kv-vector-clock]], [[hi-sdx-clk-truetime]]).
- Uses Merkle trees for background anti-entropy repair between replicas and explains why
  this beats a full data comparison when divergence is small
  ([[hi-sdx-kv-merkle-repair]], [[hi-sdx-repl-read-repair-antientropy]]).
- Manages cluster membership with a gossip protocol rather than a centralized coordination
  service, and can reason about why convergence time scales well with cluster size
  ([[hi-sdx-kv-gossip-rounds]]).
- Describes what changes mechanically at 10x scale (node count, virtual node count) and
  what stays architecturally the same (ring routing, gossip)
  ([[hi-sdx-kv-gossip-rounds]]).

**Solution**: [[solution-key-value-store]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
