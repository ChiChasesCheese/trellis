---
nodes: [q.object-storage]
tags: [problem]
---
# Drill: Design an object storage system (S3-class)

Design the object storage service itself — buckets and immutable blobs at exabyte
scale — not an application that merely calls one. Target: 1 exabyte of logical data,
about 3.8 trillion objects, peak 2,314,815 GET requests/second, with buckets that can
hold billions of keys.

**Constraints to state and honor**
- Whole-object PUT semantics only: no in-place partial writes.
- Durability target on the order of a millionth-of-a-percent-per-year loss probability
  per stripe or better, under an explicitly stated failure model (state the AFR
  assumption and whether failures are treated as independent).
- DELETE must return immediately; physical space reclamation is asynchronous.
- A single-bucket List operation must not be assumed to complete in one call at
  billions of keys.

**Grading points**
- Computes the metadata service's minimum shard count from a real per-key-prefix
  throughput ceiling and peak QPS, rather than asserting "the metadata service needs
  sharding" without a number
  ([[hi-sdx-s3-metadata-shards]]).
- States that PUT replaces the whole object atomically and traces the consequence for
  both in-place appends and large-object upload design
  ([[hi-sdx-obj-vs-filesystem]], [[hi-sdx-obj-vs-filesystem]]).
- Chooses a placement scheme (CRUSH-style deterministic hashing over a cluster map)
  that avoids storing an explicit node list per object, and explains why this matters
  when capacity is added ([[hi-sdx-s3-crush]]).
- Computes annual stripe-loss probability for at least two schemes (e.g. triple
  replication vs. a wide erasure code) under a stated independent-failure model, and
  correctly attributes the durability difference to the absolute failure-tolerance
  count rather than the raw storage multiplier
  ([[hi-sdx-s3-wide-ec]]).
- Designs multipart upload so that concurrent GETs never observe a partially-uploaded
  object, and explains what CompleteMultipartUpload's atomicity actually buys
  ([[hi-sdx-fu-obj-multipart-atomic-complete]], [[hi-c-sd-large-blobs-n05-resumable-uploads]]).
- Explains why DELETE only writes a tombstone and what reclaims physical space, sizing
  the reclamation workload at scale rather than treating it as free
  ([[hi-sdx-fu-obj-tombstone-compaction-gc]]).
- Identifies that a sequential/monotonic key prefix creates a write hot spot regardless
  of total shard count, and states the fix
  ([[hi-sdx-fu-obj-sequential-key-hotspot]]).
- States what changes structurally (not just "add more machines") at 10x traffic,
  including the shard-routing layer itself
  ([[hi-sdx-s3-metadata-shards]]).

**Solution**: [[solution-object-storage]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
