# MIGRATION：旧 `system-design`（DDIA）域 → 系统设计

2026-11-28 旧域退役。每张旧卡一行：`covered by` 今日已有卡；`migrated to` 新写的卡（`hi-sdx-*`，在 `more.*` 补充叶上）；`dropped` 原因。
`covered` 的卡对应的卡是按词向量找出的最近邻，裁决来自 `sources/local/audit/ddia-map.md`（逐卡人工复核过 partial / unique，covered 以叶级机制对照为准）。

## ai.evals
- `ai-eval-set-vs-ab` — migrated to hi-sdx-eval-offline-vs-ab
- `ai-guardrails-validation` — covered by hi-sdx-ai-guardrails
- `ai-llm-judge-biases` — covered by hi-sdx-ai-guardrails（最近邻，相似度低，以叶级对照为准）
- `ai-pipeline-tracing` — migrated to hi-sdx-eval-pipeline-tracing
- `ai-prompt-regression-testing` — covered by hi-sdx-ai-prompt-versioning

## ai.foundations
- `ai-context-window-budget` — covered by bagu-llm-basics-1-token-sampling-hallucination
- `ai-embeddings-as-coordinates` — covered by hi-sdx-ai-prompt-versioning（最近邻，相似度低，以叶级对照为准）
- `ai-generation-loop` — covered by bagu-llm-basics-1-token-sampling-hallucination
- `ai-temperature-sampling` — covered by bagu-llm-basics-1-token-sampling-hallucination
- `ai-tokens-as-units` — covered by bagu-llm-basics-1-token-sampling-hallucination

## ai.inference
- `ai-continuous-batching` — covered by hi-sdx-ai-gpu-economics（最近邻，相似度低，以叶级对照为准）
- `ai-gpu-utilization-economics` — covered by hi-sdx-ai-gpu-economics
- `ai-inference-cost-levers` — covered by hi-sdx-ai-gpu-economics
- `ai-kv-cache` — covered by hi-sdx-ai-gpu-economics
- `ai-prefill-vs-decode` — covered by hi-sdx-ai-quantization（最近邻，相似度低，以叶级对照为准）
- `ai-quantization-tradeoffs` — covered by hi-sdx-ai-quantization
- `ai-speculative-decoding` — covered by hi-sdx-ai-speculative

## ai.rag
- `ai-chunking-failure-modes` — covered by bagu-rag-pipeline-2-chunk
- `ai-grounding-citations` — migrated to hi-sdx-rag-grounding-citations
- `ai-rag-two-pipelines` — migrated to hi-sdx-rag-two-pipelines
- `ai-rag-vs-finetune-vs-longcontext` — covered by bagu-rag-pipeline-1-rag-vs-finetune
- `ai-retrieve-then-rerank` — covered by bagu-rag-pipeline-4-rerank（最近邻，相似度低，以叶级对照为准）

## ai.vector-search
- `ai-ann-tradeoff` — covered by hi-c-sd-vector-databases-b02-hnsw-params
- `ai-corpus-freshness` — covered by hi-c-sd-vector-databases-x06-model-migration（最近邻，相似度低，以叶级对照为准）
- `ai-filtered-vector-search` — covered by hi-c-sd-vector-databases-x04-filter-choice
- `ai-hnsw-vs-ivf` — covered by hi-c-sd-vector-databases-x03-nprobe
- `ai-hybrid-retrieval` — covered by hi-c-sd-vector-databases-x07-hybrid
- `ai-index-maintenance` — covered by hi-c-sd-vector-databases-n12-maintenance
- `ai-retrieval-eval` — covered by hi-c-sd-vector-databases-n16-scenarios（最近邻，相似度低，以叶级对照为准）

## analytics.batch
- `analytics-batch-vs-stream` — covered by hi-sdx-batch-rerun-safe
- `analytics-data-locality-shift` — migrated to hi-sdx-batch-data-locality-shift
- `analytics-idempotent-reruns` — covered by hi-sdx-batch-rerun-safe
- `analytics-intermediate-state-pipelining` — covered by hi-sdx-lineage-recompute
- `analytics-join-strategies` — migrated to hi-sdx-batch-join-strategies
- `analytics-shuffle-mechanics` — covered by hi-sdx-shuffle-cost
- `analytics-skew-stragglers` — covered by hi-sdx-skew-vs-straggler

## analytics.derived
- `analytics-backfill-cdc` — covered by hi-sdx-mv-maintenance（最近邻，相似度低，以叶级对照为准）
- `analytics-cache-as-derived` — migrated to hi-sdx-an-cache-as-derived
- `analytics-derived-data-framing` — covered by hi-sdx-mv-maintenance（最近邻，相似度低，以叶级对照为准）
- `analytics-derived-view-versioning` — covered by hi-sdx-derived-view-v2-swap
- `analytics-lambda-vs-kappa` — covered by hi-sdx-kappa-replay
- `analytics-materialized-view-maintenance` — covered by hi-sdx-mv-maintenance

## analytics.olap
- `analytics-column-store-writes` — covered by hi-sdx-column-store-writes
- `analytics-columnar-compression` — covered by hi-sdx-columnar-compression
- `analytics-data-cubes` — covered by hi-sdx-data-cube-tradeoff
- `analytics-replica-analytics-limits` — covered by hi-sdx-replica-vs-warehouse
- `analytics-row-vs-column-layout` — covered by hi-sdx-columnar-compression
- `analytics-star-schema` — covered by hi-sdx-star-schema
- `analytics-vectorized-execution` — migrated to hi-sdx-batch-vectorized-execution

## analytics.warehouse
- `analytics-lake-vs-warehouse-vs-lakehouse` — covered by hi-sdx-lakehouse-expire-delete（最近邻，相似度低，以叶级对照为准）
- `analytics-lakehouse-compaction` — covered by hi-sdx-lakehouse-small-files
- `analytics-lakehouse-snapshot-isolation` — covered by hi-sdx-lakehouse-commit
- `analytics-table-formats` — covered by hi-sdx-lakehouse-expire-delete
- `analytics-time-travel-retention` — covered by hi-sdx-lakehouse-expire-delete

## architecture.discovery
- `architecture-api-versioning-strategies` — covered by hi-sdx-arch-api-evolution
- `architecture-discovery-mechanisms` — covered by hi-sdx-arch-discovery-modes
- `architecture-expand-contract` — covered by hi-sdx-arch-expand-contract-api
- `architecture-registry-compat-modes` — covered by hi-sdx-arch-registry-compat-order
- `architecture-schema-compat-rules` — covered by hi-sdx-arch-registry-compat-order

## architecture.serverless
- `architecture-cold-starts` — covered by hi-sdx-arch-cold-start
- `architecture-serverless-backpressure` — covered by hi-sdx-arch-faas-db-pressure
- `architecture-serverless-constraints` — covered by hi-sdx-arch-faas-db-pressure
- `architecture-serverless-economics` — covered by hi-sdx-arch-faas-cost-crossover
- `architecture-serverless-orchestration` — covered by hi-sdx-arch-faas-db-pressure（最近邻，相似度低，以叶级对照为准）

## architecture.services
- `architecture-boundaries-data-ownership` — covered by hi-sdx-arch-shared-db-test
- `architecture-conways-law` — covered by hi-sdx-arch-inverse-conway
- `architecture-distributed-monolith` — covered by hi-sdx-arch-shared-db-test
- `architecture-microservices-tax` — migrated to hi-sdx-arch-microservices-tax
- `architecture-sync-call-chains` — covered by hi-sdx-arch-sync-chain
- `architecture-when-to-split` — covered by hi-sdx-arch-when-to-split

## async.delivery.exactly-once
- `async-eos-boundary-choice` — covered by hi-sdx-kafka-eos-boundary
- `async-eos-sink-determinism` — covered by hi-sdx-kafka-replay-deterministic
- `async-idempotent-producer` — covered by bagu-ordering-3-producer-retry
- `async-kafka-transactions-eos` — covered by hi-sdx-kafka-eos-boundary
- `async-producer-retry-reordering` — covered by bagu-ordering-3-producer-retry

## async.delivery.guarantees
- `async-delivery-semantics-cloze` — covered by bagu-rabbitmq-1-model-ack（最近邻，相似度低，以叶级对照为准）
- `async-dlq-poison-pill` — covered by hi-c-sd-kafka-x06-retry-design
- `async-exactly-once-myth` — migrated to hi-sdx-q-exactly-once-delivery-myth
- `async-loss-vs-duplicate-asymmetry` — covered by hi-sdx-kafka-why-at-least-once
- `async-redelivery-causes` — migrated to hi-sdx-q-redelivery-causes
- `async-stale-event-ordering` — covered by hi-c-sd-kafka-x06-retry-design（最近邻，相似度低，以叶级对照为准）

## async.log
- `async-consumer-groups-offsets` — covered by hi-c-sd-kafka-x04-commit-timing
- `async-consumer-lag-monitoring` — covered by bagu-backlog-1-judge-first
- `async-log-backfill-reprocessing` — migrated to hi-sdx-q-log-backfill-reprocess
- `async-log-compaction` — covered by hi-c-sd-kafka-b04-compaction-tiered（最近邻，相似度低，以叶级对照为准）
- `async-log-ordering-partitions` — covered by bagu-ordering-1-same-key
- `async-log-throughput-design` — covered by bagu-kafka-throughput-1-kafka-high-throughput
- `async-log-vs-queue` — migrated to hi-sdx-q-log-vs-broker-queue
- `async-rebalancing-protocols` — covered by hi-sdx-kafka-kip848

## async.queues
- `async-broker-selection` — covered by hi-sdx-kafka-vs-pulsar
- `async-competing-consumers-ordering` — migrated to hi-sdx-q-competing-consumers-order
- `async-queue-backpressure` — covered by bagu-backlog-1-judge-first（最近邻，相似度低，以叶级对照为准）
- `async-queue-vs-pubsub` — migrated to hi-sdx-q-work-queue-vs-pubsub
- `async-retry-delay-implementation` — covered by bagu-selection-1-kafka-rabbit-rocket
- `async-when-async-is-wrong` — migrated to hi-sdx-q-when-async-is-wrong

## async.streaming.cdc
- `async-cdc-initial-snapshot` — covered by hi-c-sd-change-data-capture-b02-snapshot
- `async-cdc-mechanism` — covered by hi-c-sd-change-data-capture-y01-debezium-outbox
- `async-command-vs-event` — covered by hi-sdx-es-command-vs-event
- `async-compacted-topic-bootstrap` — covered by hi-sdx-cdc-compacted-bootstrap
- `async-event-sourcing-vs-cdc` — covered by hi-sdx-cdc-vs-event-sourcing

## async.streaming.processing
- `async-event-time-watermarks` — covered by hi-c-sd-flink-x09-time-domain
- `async-late-event-policy` — covered by hi-c-sd-flink-x03-watermark-delay（最近邻，相似度低，以叶级对照为准）
- `async-materialized-view-refresh` — migrated to hi-sdx-flink-read-model-refresh
- `async-stream-joins` — covered by hi-sdx-flink-stream-table-skew
- `async-streaming-state-recovery` — covered by hi-c-sd-flink-n15-checkpoint
- `async-window-types` — covered by hi-c-sd-flink-n08-windows

## caching.invalidation
- `caching-cdc-invalidation` — covered by bagu-db-consistency-3-delete-fail
- `caching-delete-not-update` — covered by bagu-db-consistency-1-cache-aside
- `caching-key-version-invalidation` — covered by hi-sdx-cache-group-version-keys（最近邻，相似度低，以叶级对照为准）
- `caching-lease-cas` — covered by hi-c-sd-caching-b04-cache-aside-lease
- `caching-lru-vs-lfu` — covered by hi-sd-caching-4-eviction（最近邻，相似度低，以叶级对照为准）
- `caching-ttl-jitter` — covered by hi-c-sd-caching-x03-stampede-diagnosis

## caching.placement
- `caching-cache-shard-blast-radius` — covered by hi-sdx-cache-node-loss
- `caching-hit-rate-outage-math` — covered by hi-c-sd-caching-x02-hit-rate-math (99% 命中率下库的负载乘数) and hi-sdx-cache-node-loss (缓存故障冲击)
- `caching-hot-key-replication` — covered by hi-sd-caching-7-hot-keys（最近邻，相似度低，以叶级对照为准）
- `caching-layer-absorption` — covered by hi-sdx-cdn-shell-personalization
- `caching-local-vs-remote` — covered by bagu-multilevel-1-multi-level
- `caching-placement-cost-of-depth` — migrated to hi-sdx-cache-placement-trade-direction

## caching.strategies
- `caching-aside-vs-read-through` — covered by hi-c-sd-caching-n15-read-through
- `caching-cache-warming` — covered by hi-sdx-cache-cold-cutover
- `caching-memcached-vs-redis` — covered by hi-c-sd-caching-n02-external（最近邻，相似度低，以叶级对照为准）
- `caching-negative-caching` — covered by hi-c-sd-caching-b02-negative-cache
- `caching-refresh-ahead-fit` — covered by hi-sdx-cdn-cold-edge-shield（最近邻，相似度低，以叶级对照为准）
- `caching-write-through-vs-behind` — covered by hi-c-sd-caching-n14-write-behind

## correctness.idempotency
- `correctness-dedup-window` — covered by bagu-payment-idempotency-3-diff-body
- `correctness-idempotency-concurrent-retries` — covered by bagu-idempotency-design-1-why-natural（最近邻，相似度低，以叶级对照为准）
- `correctness-idempotency-key-design` — covered by bagu-payment-idempotency-1-key-contract
- `correctness-idempotency-partial-failure` — covered by bagu-timeout-unknown-1-not-failure（最近邻，相似度低，以叶级对照为准）
- `correctness-idempotency-payload-hash` — covered by bagu-payment-idempotency-3-diff-body（最近邻，相似度低，以叶级对照为准）
- `correctness-idempotency-response-replay` — migrated to hi-sdx-idem-replay-stored-response
- `correctness-idempotent-consumer-patterns` — covered by bagu-idempotency-design-1-why-natural

## correctness.ledger
- `correctness-balance-derivation` — covered by pay-ledger-balances-holds-stored-vs-computed
- `correctness-double-entry-invariant` — covered by pay-ledger-double-entry-problem
- `correctness-ledger-clearing-metric` — migrated to hi-sdx-ledger-clearing-metric
- `correctness-ledger-cutoff-settlement` — covered by pay-ledger-immutability-as-of
- `correctness-ledger-hot-accounts` — covered by pay-ledger-balances-holds-concurrent-deduction
- `correctness-ledger-immutability` — covered by pay-ledger-double-entry-best-practice
- `correctness-ledger-multi-currency` — covered by pay-ledger-multi-currency-ledger-fx-journal
- `correctness-ledger-three-way-recon` — covered by pay-ledger-double-entry-failure-missing-leg（最近邻，相似度低，以叶级对照为准）
- `correctness-reconciliation` — covered by hi-x-append-only-ledger-2-compare（最近邻，相似度低，以叶级对照为准）

## correctness.outbox
- `correctness-dual-write-problem` — covered by hi-x-transactional-outbox-1-common
- `correctness-outbox-cleanup` — migrated to hi-sdx-outbox-cleanup
- `correctness-outbox-event-payload` — covered by hi-sdx-outbox-fat-vs-thin
- `correctness-outbox-mechanism` — covered by hi-x-transactional-outbox-1-common
- `correctness-outbox-ordering-cloze` — covered by hi-x-transactional-outbox-1-common（最近邻，相似度低，以叶级对照为准）
- `correctness-outbox-relay-lag` — migrated to hi-sdx-outbox-relay-lag

## correctness.saga
- `correctness-saga-compensation-limits` — covered by hi-c-sd-multi-step-processes-b02-saga-isolation
- `correctness-saga-compensation-race` — covered by hi-sdx-step-2pc-cost（最近邻，相似度低，以叶级对照为准）
- `correctness-saga-isolation` — covered by hi-c-sd-multi-step-processes-b02-saga-isolation
- `correctness-saga-orchestration-choreography` — covered by hi-c-sd-multi-step-processes-x03-choose-choreo-orchestra
- `correctness-saga-orchestrator-recovery` — covered by hi-sdx-step-2pc-cost
- `correctness-saga-vs-2pc` — covered by hi-c-sd-multi-step-processes-n03-saga

## distributed.cap
- `distributed-cap-per-operation` — covered by hi-sdx-cap-quorum-not-linearizable
- `distributed-cap-proof-sketch` — migrated to hi-sdx-cons-cap-proof-sketch
- `distributed-cap-real-claim` — covered by hi-c-sd-cap-theorem-x04-cap-misuse
- `distributed-cp-partition-behavior` — covered by hi-c-sd-cap-theorem-x02-partition-behavior
- `distributed-pacelc` — covered by hi-c-sd-cap-theorem-x07-extra-latency

## distributed.consensus
- `distributed-consensus-in-practice` — covered by hi-sdx-zk-consensus-placement
- `distributed-coordination-service-primitives` — covered by hi-sdx-zk-wait-free
- `distributed-election-disruption` — covered by hi-sdx-zk-prevote
- `distributed-epoch-numbers` — covered by hi-sdx-zk-raft-guarantees
- `distributed-fencing-tokens` — covered by hi-c-sd-zookeeper-b02-fencing
- `distributed-flp-and-escape` — covered by hi-sdx-zk-flp
- `distributed-quorum-sizing` — covered by hi-sdx-zk-consensus-placement
- `distributed-raft-guarantees` — covered by hi-sdx-zk-raft-guarantees
- `distributed-raft-linearizable-reads` — covered by hi-sdx-zk-raft-guarantees
- `distributed-total-order-broadcast` — covered by hi-sdx-zk-total-order-broadcast

## distributed.consistency
- `distributed-causal-in-practice` — covered by hi-sdx-cap-causal-rare
- `distributed-causal-vs-eventual` — covered by hi-sdx-cap-causal-consistency
- `distributed-consistency-ladder` — migrated to hi-sdx-cons-ladder
- `distributed-linearizability-composability` — covered by hi-sdx-cap-lin-vs-serializable (线性一致可组合、可串行化不可组合)
- `distributed-linearizability-vs-serializability` — covered by hi-sdx-cap-lin-vs-serializable
- `distributed-linearizability-when-needed` — covered by hi-sdx-cap-linearizable-needed
- `distributed-quorum-not-linearizable` — covered by hi-sdx-cap-quorum-not-linearizable
- `distributed-read-your-writes` — covered by hi-c-sd-cap-theorem-x05-ryow

## distributed.crdt
- `distributed-crdt-convergence` — covered by hi-sdx-gd-crdt-merge-laws
- `distributed-crdt-counters` — covered by hi-sdx-gd-crdt-counter
- `distributed-crdt-state-vs-op` — covered by hi-sdx-gd-crdt-merge-laws
- `distributed-local-first-limits` — migrated to hi-sdx-repl-local-first-limits
- `distributed-or-set` — covered by hi-sdx-gd-or-set
- `distributed-sequence-crdt-positions` — covered by hi-sdx-docs-format-span-anchor

## distributed.partitioning.indexes
- `distributed-avoiding-scatter-gather` — migrated to hi-sdx-shard-avoid-scatter-gather
- `distributed-global-index-staleness` — covered by hi-sdx-shard-global-index-traps
- `distributed-index-write-amplification` — covered by hi-sdx-shard-index-write-amp
- `distributed-scatter-gather-fanout-math` — covered by hi-sdx-shard-salting-read-cost（最近邻，相似度低，以叶级对照为准）
- `distributed-secondary-index-partitioning` — covered by hi-sdx-shard-index-write-amp

## distributed.partitioning.rebalancing
- `distributed-dynamic-split-merge` — covered by hi-sdx-ch-dynamic-split
- `distributed-fixed-partition-count` — covered by hi-c-sd-sharding-b01-logical-shards
- `distributed-rebalance-throttling` — covered by hi-sdx-ch-rebalance-storm
- `distributed-rebalancing` — covered by hi-sdx-ch-rebalance-strategies
- `distributed-rebalancing-strategy-choice` — covered by hi-sdx-ch-rebalance-strategies
- `distributed-request-routing` — covered by hi-sdx-ch-rebalance-strategies（最近邻，相似度低，以叶级对照为准）

## distributed.partitioning.schemes
- `distributed-consistent-hashing` — covered by hi-sd-consistent-hashing-3-virtual-nodes
- `distributed-hash-vs-range` — covered by hi-sd-consistent-hashing-4-hot-spots（最近邻，相似度低，以叶级对照为准）
- `distributed-partition-hash-properties` — covered by hi-c-sd-consistent-hashing-b01-py-ring（最近邻，相似度低，以叶级对照为准）
- `distributed-rendezvous-hashing` — covered by hi-c-sd-consistent-hashing-b03-rendezvous
- `distributed-shard-key-one-way-door` — covered by hi-sdx-ch-rebalance-strategies（最近邻，相似度低，以叶级对照为准）
- `distributed-vnode-count` — covered by hi-c-sd-consistent-hashing-b02-bounded-load

## distributed.partitioning.skew
- `distributed-data-skew-vs-access-skew` — migrated to hi-sdx-skew-data-vs-access
- `distributed-hot-key` — covered by hi-sdx-shard-salting-read-cost
- `distributed-hot-key-detection` — covered by hi-sd-sharding-5-hot-spots（最近邻，相似度低，以叶级对照为准）
- `distributed-salting-read-cost` — covered by hi-sdx-shard-salting-read-cost
- `distributed-tenant-isolation-limits` — covered by hi-c-sd-sharding-x03-celebrity（最近邻，相似度低，以叶级对照为准）

## distributed.replication.leader
- `distributed-failover-mechanics` — covered by hi-sdx-repl-failover-hazards
- `distributed-lag-anomalies` — migrated to hi-sdx-lag-read-anomalies
- `distributed-new-follower-setup` — migrated to hi-sdx-lag-new-follower
- `distributed-replication-log-formats` — covered by hi-sdx-repl-log-formats
- `distributed-semi-sync-fallback` — covered by hi-sdx-repl-semi-sync-degrade
- `distributed-sync-vs-async-replication` — covered by hi-sdx-repl-semi-sync-degrade

## distributed.replication.leaderless
- `distributed-anti-entropy-cost` — covered by hi-sdx-repl-read-repair-antientropy
- `distributed-leaderless-failed-write` — covered by hi-sdx-repl-leaderless-failed-write
- `distributed-leaderless-monotonic-reads` — migrated to hi-sdx-lag-leaderless-monotonic-reads
- `distributed-leaderless-staleness-monitoring` — migrated to hi-sdx-lag-leaderless-staleness-monitor
- `distributed-quorum-math` — covered by hi-c-sd-cap-theorem-b01-quorum
- `distributed-read-repair-anti-entropy` — covered by hi-sdx-repl-read-repair-antientropy
- `distributed-sloppy-quorum-handoff` — covered by hi-sdx-repl-sloppy-quorum

## distributed.replication.multi-leader
- `distributed-collab-editing-replication` — migrated to hi-sdx-ml-when-fit
- `distributed-conflict-detection-siblings` — covered by hi-sdx-repl-siblings
- `distributed-multi-leader-conflict-timing` — covered by hi-sdx-repl-siblings (冲突晚发现、同步检测的取舍)
- `distributed-multi-leader-fit` — migrated to hi-sdx-ml-when-fit
- `distributed-multi-leader-retrofit-hazards` — covered by hi-sdx-repl-multi-leader-retrofit
- `distributed-multi-leader-topologies` — migrated to hi-sdx-ml-topologies
- `distributed-offline-client-writes` — covered by hi-sdx-repl-offline-multileader

## distributed.time.clocks
- `distributed-clock-error-sources` — covered by hi-sdx-clk-ntp-error
- `distributed-hybrid-logical-clocks` — covered by hi-sdx-clk-hlc
- `distributed-lamport-vs-vector` — covered by hi-sdx-clk-lamport-vector
- `distributed-lww-danger` — covered by hi-sdx-clk-truetime
- `distributed-monotonic-vs-wallclock` — migrated to hi-sdx-fd-monotonic-vs-wall-clock
- `distributed-truetime` — covered by hi-sdx-clk-truetime

## distributed.time.failure
- `distributed-failure-detection` — migrated to hi-sdx-fd-timeout-cannot-prove-death
- `distributed-network-delay-queueing` — migrated to hi-sdx-fd-network-delay-queueing
- `distributed-process-pause-causes` — migrated to hi-sdx-fd-process-pauses
- `distributed-system-models` — covered by hi-sdx-clk-fault-models

## distributed.transactions.concurrency-control
- `distributed-2pl-vs-ssi` — covered by hi-sdx-cont-2pl-ssi
- `distributed-actual-serial-execution` — covered by hi-sdx-cont-serial-execution
- `distributed-deadlock-handling` — covered by hi-c-sd-dealing-with-contention-n18-deadlock-deepdive（最近邻，相似度低，以叶级对照为准）
- `distributed-mvcc-defaults` — covered by hi-c-sd-dealing-with-contention-b04-snapshot-isolation
- `distributed-mvcc-visibility` — covered by hi-c-sd-dealing-with-contention-b04-snapshot-isolation（最近邻，相似度低，以叶级对照为准）
- `distributed-ssi-abort-behavior` — covered by hi-sdx-cont-2pl-ssi
- `distributed-ssi-detection-points` — covered by hi-sdx-cont-ssi-detection

## distributed.transactions.distributed
- `distributed-2pc-avoidance` — covered by hi-sdx-step-2pc-cost
- `distributed-2pc-blocking-window` — covered by hi-sdx-step-2pc-cost
- `distributed-2pc-mechanics` — covered by hi-sdx-step-2pc-commit-point
- `distributed-internal-vs-heterogeneous-2pc` — migrated to hi-sdx-2pc-internal-vs-xa
- `distributed-saga-tradeoffs` — covered by hi-c-sd-multi-step-processes-b02-saga-isolation
- `distributed-xa-in-practice` — covered by hi-sdx-step-xa-pitfalls

## distributed.transactions.isolation
- `distributed-dirty-write` — covered by hi-sdx-cont-write-anomalies
- `distributed-isolation-anomalies` — covered by hi-c-sd-dealing-with-contention-b04-snapshot-isolation
- `distributed-lost-update-vs-write-skew` — covered by hi-sdx-cont-write-anomalies
- `distributed-materializing-conflicts` — covered by hi-c-sd-dealing-with-contention-x04-write-skew-fix（最近邻，相似度低，以叶级对照为准）
- `distributed-phantoms-predicate-locks` — covered by hi-sdx-cont-rr-dialects
- `distributed-read-committed-anomalies` — covered by hi-c-sd-dealing-with-contention-b04-snapshot-isolation
- `distributed-repeatable-read-dialects` — covered by hi-sdx-cont-rr-dialects
- `distributed-write-skew` — covered by hi-c-sd-dealing-with-contention-x04-write-skew-fix

## foundations.estimation
- `foundations-dau-to-qps` — covered by hi-c-sd-numbers-to-know-b02-py-estimator（最近邻，相似度低，以叶级对照为准）
- `foundations-fanout-estimation` — covered by hi-sdx-tail-amplification（最近邻，相似度低，以叶级对照为准）
- `foundations-littles-law` — covered by hi-c-sd-numbers-to-know-b03-little-law
- `foundations-storage-estimate-method` — covered by hi-c-sd-numbers-to-know-x01-chat-estimate（最近邻，相似度低，以叶级对照为准）
- `foundations-when-estimates-change-design` — migrated to hi-sdx-num-estimates-flip-design

## foundations.method
- `foundations-clarifying-questions-worth-asking` — covered by hi-c-sd-delivery-n04-estimation（最近邻，相似度低，以叶级对照为准）
- `foundations-driving-the-40-minutes` — covered by hi-c-sd-delivery-x01-time-slip（最近邻，相似度低，以叶级对照为准）
- `foundations-interview-opening-moves` — covered by hi-c-sd-delivery-n04-estimation（最近邻，相似度低，以叶级对照为准）
- `foundations-latency-requirement-precision` — covered by hi-sdx-latency-requirement
- `foundations-load-parameters` — migrated to hi-sdx-nfr-load-parameters
- `foundations-maintainability-design-input` — migrated to hi-sdx-nfr-maintainability-goals

## foundations.numbers
- `foundations-coordinated-omission` — covered by hi-sdx-coordinated-omission
- `foundations-latency-memory-ssd-disk` — covered by hi-c-sd-numbers-to-know-b01-latency-ladder
- `foundations-latency-network-rtts` — covered by hi-c-sd-numbers-to-know-b01-latency-ladder
- `foundations-latency-numbers-in-arguments` — covered by hi-sdx-tail-amplification (同步多跳的 p99 放大)
- `foundations-latency-sequential-reads` — covered by hi-c-sd-numbers-to-know-b01-latency-ladder（最近邻，相似度低，以叶级对照为准）
- `foundations-p999-cost` — covered by hi-sdx-p999-cost
- `foundations-tail-latency-amplification` — covered by hi-sdx-tail-amplification

## foundations.tradeoffs
- `foundations-availability-vs-consistency-axis` — covered by hi-c-sd-core-concepts-n09-cap（最近邻，相似度低，以叶级对照为准）
- `foundations-elastic-vs-manual-scaling` — migrated to hi-sdx-nfr-elastic-vs-manual-scaling
- `foundations-latency-vs-throughput` — migrated to hi-sdx-nfr-latency-vs-throughput-batching
- `foundations-performance-vs-scalability` — migrated to hi-sdx-nfr-performance-vs-scalability
- `foundations-scale-up-vs-out` — migrated to hi-sdx-nfr-scale-up-before-out
- `foundations-three-pillars` — migrated to hi-sdx-nfr-three-pillars
- `foundations-utilization-latency-knee` — covered by hi-sdx-utilization-knee

## infra.containers
- `infra-containers-vs-vms` — covered by hi-sdx-infra-requests-limits（最近邻，相似度低，以叶级对照为准）
- `infra-k8s-overkill` — covered by hi-sdx-infra-k8s-overkill
- `infra-k8s-primitives` — covered by hi-sdx-infra-k8s-primitives
- `infra-requests-limits-noisy-neighbor` — covered by hi-sdx-infra-requests-limits

## infra.delivery
- `infra-canary-automation` — covered by hi-sdx-infra-canary-baseline
- `infra-flags-deploy-release` — covered by hi-sdx-infra-flag-deploy-release
- `infra-pipeline-quality-gates` — migrated to hi-sdx-infra-pipeline-quality-gates
- `infra-rollback-safety` — covered by hi-sdx-infra-rollback-safe
- `infra-schema-migration-deploys` — covered by hi-sdx-infra-rollback-safe（最近邻，相似度低，以叶级对照为准）
- `infra-two-phase-format-rollout` — covered by hi-sdx-infra-two-phase-format

## infra.mesh
- `infra-mesh-sidecar-intercept` — covered by hi-sdx-infra-mesh-sidecar
- `infra-mesh-tax-ambient` — covered by hi-sdx-infra-mesh-cost-ambient
- `infra-mesh-vs-code` — covered by hi-sdx-infra-mesh-vs-code
- `infra-mesh-when-not` — covered by hi-sdx-infra-mesh-when-not

## networking.api-styles
- `networking-cursor-vs-offset-pagination` — covered by hi-c-sd-api-design-b01-keyset
- `networking-graphql-when-and-cost` — covered by hi-c-sd-api-design-x04-graphql-choose
- `networking-grpc-over-rest` — covered by hi-c-sd-api-design-b04-grpc-deadline
- `networking-grpc-streaming-modes` — migrated to hi-sdx-api-grpc-streaming-modes
- `networking-rest-as-default` — covered by hi-c-sd-api-design-b04-grpc-deadline
- `networking-webhooks-vs-polling` — migrated to hi-sdx-api-webhook-vs-polling

## networking.cdn
- `networking-cdn-cache-key` — covered by hi-sdx-cdn-cache-key
- `networking-cdn-dynamic-acceleration` — covered by hi-sdx-cdn-dynamic-accel
- `networking-cdn-purge-vs-versioning` — covered by bagu-http-basics-cache-1-get-post-cache
- `networking-cdn-stale-while-revalidate` — covered by hi-sdx-cdn-stale-while-revalidate
- `networking-cdn-what-belongs-at-edge` — migrated to hi-sdx-cdn-edge-beyond-static
- `networking-push-vs-pull-cdn` — covered by hi-sdx-cdn-cold-edge-shield

## networking.dns
- `networking-anycast-vs-geodns` — covered by hi-sdx-anycast-geodns
- `networking-dns-lb-failover-layers` — covered by hi-c-sd-networking-essentials-b05-dns-failover
- `networking-dns-negative-caching` — migrated to hi-sdx-dns-negative-caching
- `networking-dns-record-types` — migrated to hi-sdx-dns-apex-alias
- `networking-dns-resolution-path` — covered by bagu-url-flow-2-dns
- `networking-dns-ttl-failover` — covered by hi-c-sd-networking-essentials-b05-dns-failover

## networking.protocols
- `networking-connection-pooling` — migrated to hi-sdx-net-connection-pool-exhaustion
- `networking-connection-setup-cost` — covered by bagu-url-flow-3-tcp-tls
- `networking-http1-hol-workarounds` — covered by bagu-http-versions-1-1-2-3
- `networking-http2-vs-http3` — covered by bagu-tcp-udp-quic-1-tcp-udp-quic
- `networking-tcp-vs-udp` — covered by bagu-tcp-udp-quic-1-tcp-udp-quic
- `networking-tls-resumption` — migrated to hi-sdx-net-tls13-resumption-0rtt

## networking.realtime
- `networking-heartbeats-idle-timeouts` — covered by bagu-websocket-push-2-ws-handshake（最近邻，相似度低，以叶级对照为准）
- `networking-long-polling-costs` — covered by bagu-websocket-push-1-options
- `networking-realtime-backpressure` — covered by hi-c-sd-realtime-updates-x04-sse-resume（最近邻，相似度低，以叶级对照为准）
- `networking-realtime-transport-choice` — covered by hi-c-sd-realtime-updates-n10-protocol-choice
- `networking-sse-mechanics` — covered by hi-c-sd-realtime-updates-b02-sse-wire and hi-c-sd-realtime-updates-x04-sse-resume (Last-Event-ID 重连续传、普通 HTTP)
- `networking-websocket-scaling-cost` — covered by hi-c-sd-realtime-updates-x05-ws-deploy

## problems.commerce.auction
- `problems-auction-10x-fanout-sharding-not-actor-throughput` — migrated to hi-sdx-fu-auction-fanout-sharding
- `problems-auction-actor-crash-rebuild-from-store-not-replay` — migrated to hi-sdx-fu-auction-actor-crash-rebuild
- `problems-auction-close-exactly-once-idempotent-token` — migrated to hi-sdx-fu-auction-close-exactly-once
- `problems-auction-collision-rate-drives-serialized-actor` — covered by hi-pt-tt-realtime-auction-bidding-1-core-problem
- `problems-auction-contention-differs-from-ticket-booking` — migrated to hi-sdx-fu-auction-contention-vs-ticket
- `problems-auction-proxy-bid-increment-table-worked-example` — covered by hi-c-sd-online-auction-b02-proxy-bidding
- `problems-auction-soft-close-expected-extension-needs-cap` — migrated to hi-sdx-fu-auction-soft-close-cap
- `problems-auction-watcher-fanout-decoupled-eventual-consistency` — migrated to hi-sdx-fu-auction-watcher-fanout-decoupled

## problems.commerce.digital-wallet
- `problems-digital-wallet-2pc-vs-tcc-by-participant` — covered by hi-sdx-wallet-2pc-vs-tcc-participants
- `problems-digital-wallet-cross-shard-probability` — covered by hi-sdx-wallet-cross-shard-default
- `problems-digital-wallet-deterministic-reducer` — migrated to hi-sdx-fu-wallet-deterministic-reducer
- `problems-digital-wallet-heavy-account-snapshot-cadence` — migrated to hi-sdx-fu-wallet-snapshot-cadence
- `problems-digital-wallet-more-shards-worsen-coordination` — covered by hi-sdx-wallet-cross-shard-default
- `problems-digital-wallet-shard-migration-freeze-drain-replay` — covered by hi-sdx-wallet-shard-migration
- `problems-digital-wallet-tcc-dangling-fence` — covered by bagu-tcc-4-hanging (TCC 悬挂与防悬挂日志表)
- `problems-digital-wallet-why-not-saga-for-core-transfer` — migrated to hi-sdx-fu-wallet-why-not-saga

## problems.commerce.e-commerce
- `problems-e-commerce-black-friday-order-vs-read-scaling` — covered by hi-sdx-ecom-read-heavy-numbers
- `problems-e-commerce-cart-anonymous-vs-logged-in` — covered by hi-sdx-ecom-cart-merge
- `problems-e-commerce-five-consistency-domains` — migrated to hi-sdx-fu-ecom-consistency-by-domain
- `problems-e-commerce-inventory-decrement-below-relational-ceiling` — covered by hi-sdx-ecom-read-heavy-numbers
- `problems-e-commerce-marketplace-buy-box-refresh` — covered by hi-sdx-ecom-buy-box-refresh
- `problems-e-commerce-order-saga-pivot-ordering` — migrated to hi-sdx-fu-ecom-saga-pivot-order
- `problems-e-commerce-outbox-for-checkout` — covered by hi-x-transactional-outbox-1-common (同一事务写订单行与 outbox 事件、至少一次中继、消费者按事件 id 去重)
- `problems-e-commerce-read-write-ratio-drives-caching` — migrated to hi-sdx-fu-ecom-consistency-by-domain
- `problems-e-commerce-reservation-timing-tradeoff` — migrated to hi-sdx-fu-ecom-reservation-timing

## problems.commerce.flash-sale
- `problems-flash-sale-10x-100x-evolution` — covered by hi-sdx-flash-scale-10x-100x
- `problems-flash-sale-bottleneck-order` — migrated to hi-sdx-fu-flash-bottleneck-margins
- `problems-flash-sale-hot-key-safety-margin` — migrated to hi-sdx-fu-flash-bottleneck-margins
- `problems-flash-sale-lottery-vs-first-come-first-served` — covered by hi-pt-tt-flash-sale-ticketing-3-admission-lottery
- `problems-flash-sale-lua-atomic-check-and-decrement` — migrated to hi-sdx-fu-flash-lua-atomic-check
- `problems-flash-sale-redis-vs-db-division-of-labor` — migrated to hi-sdx-fu-flash-redis-vs-db-roles
- `problems-flash-sale-reservation-ttl-vs-ticket-booking` — covered by hi-sdx-flash-reservation-ttl
- `problems-flash-sale-undersell-vs-oversell` — migrated to hi-sdx-fu-flash-undersell

## problems.commerce.hotel-reservation
- `problems-hotel-reservation-10x-inventory-sharding` — covered by hi-sdx-hotel-inventory-10x
- `problems-hotel-reservation-check-then-write-double-books` — covered by hi-pt-hotel-booking-system-4-oversell
- `problems-hotel-reservation-cross-channel-conflict` — covered by hi-sdx-hotel-cross-channel
- `problems-hotel-reservation-multirow-conditional-update-rollback` — covered by hi-pt-hotel-booking-system-4-oversell
- `problems-hotel-reservation-overbooking-risk-budget` — covered by hi-sdx-hotel-overbook-risk
- `problems-hotel-reservation-peak-booking-vs-search-qps` — covered by hi-pt-hotel-booking-system-1-scale
- `problems-hotel-reservation-per-night-inventory-model` — covered by hi-pt-hotel-booking-system-11-idempotent-room
- `problems-hotel-reservation-search-index-vs-booking-path` — migrated to hi-sdx-fu-hotel-search-index-vs-booking

## problems.commerce.payment-system
- `problems-payment-system-10x-batching-vs-sharding` — migrated to hi-sdx-fu-pay-fee-account-hotspot
- `problems-payment-system-append-only-reversing-entries` — covered by pay-ledger-immutability-problem
- `problems-payment-system-dual-idempotency-keys` — covered by pay-correctness-idempotency-cross-service
- `problems-payment-system-hot-fee-account-decouple-balance` — migrated to hi-sdx-fu-pay-fee-account-hotspot
- `problems-payment-system-ledger-entries-per-charge` — migrated to hi-sdx-fu-pay-ledger-entries-per-charge
- `problems-payment-system-three-way-vs-two-way-recon` — covered by pay-reconciliation-three-way-records and pay-reconciliation-three-way-tradeoffs (账本、PSP、银行入账三方对账)
- `problems-payment-system-timeout-as-unknown` — covered by hi-x-unknown-outcome-and-reconciliation-2-compare and hi-x-idempotency-keys-4-pitfalls (超时当作未知、先查询再决定)
- `problems-payment-system-write-intent-before-call` — migrated to hi-sdx-fu-pay-write-intent-first

## problems.commerce.stock-exchange
- `problems-stock-exchange-10x-symbol-count-not-throughput` — covered by hi-sdx-exchange-partition-assignment
- `problems-stock-exchange-buying-power-conditional-update` — covered by hi-pt-stock-trading-platform-5-conditional-update
- `problems-stock-exchange-headroom-vs-lmax-benchmark` — covered by hi-sdx-exchange-single-thread-headroom
- `problems-stock-exchange-journal-before-match-replay-recovery` — covered by hi-sdx-exchange-sequencer-journal
- `problems-stock-exchange-market-data-conflation-375x` — covered by hi-c-sd-robinhood-x09-conflation (行情合并推送、丢中间 tick)
- `problems-stock-exchange-order-book-price-bucket-linked-list` — migrated to hi-sdx-fu-exchange-order-book-price-buckets
- `problems-stock-exchange-sequencer-down-halt-not-degrade` — covered by hi-sdx-exchange-sequencer-journal
- `problems-stock-exchange-single-thread-vs-multithread-locking` — covered by hi-sdx-exchange-sequencer-journal

## problems.commerce.ticket-booking
- `problems-ticket-booking-hold-vs-decrement-model` — migrated to hi-sdx-fu-ticket-hold-vs-decrement
- `problems-ticket-booking-hold-vs-lock-contention` — migrated to hi-sdx-fu-ticket-hold-vs-decrement
- `problems-ticket-booking-hot-seats-candidate-set` — migrated to hi-sdx-fu-ticket-hot-seat-candidate-set
- `problems-ticket-booking-isolation-write-skew-risk` — covered by hi-c-sd-dealing-with-contention-n10-isolation-levels
- `problems-ticket-booking-payment-hold-extension-saga` — migrated to hi-sdx-fu-ticket-payment-hold-saga
- `problems-ticket-booking-seat-state-conditional-update` — migrated to hi-sdx-fu-ticket-seat-lazy-expiry-update
- `problems-ticket-booking-virtual-queue-admission` — covered by hi-c-sd-flash-sale-n13-admission-rate and hi-pt-tt-flash-sale-ticketing-3-admission-lottery (放行速率按下游库容量定)

## problems.foundations.auth-service
- `problems-auth-service-hashing-cost-cores` — covered by hi-sdx-sec-password-hashing
- `problems-auth-service-jwks-overlap-window` — covered by hi-sdx-sec-secrets-rotation
- `problems-auth-service-lazy-rehash-avoids-batch-spike` — covered by hi-sdx-auth-lazy-rehash
- `problems-auth-service-oidc-vs-saml-by-client-type` — covered by hi-sdx-auth-oidc-saml
- `problems-auth-service-recovery-shares-rate-limiting` — covered by hi-sdx-sec-account-recovery
- `problems-auth-service-refresh-rotation-reuse-detection` — covered by hi-sdx-sec-refresh-rotation
- `problems-auth-service-stuffing-fleet-signals-not-lockout` — covered by hi-sdx-sec-credential-stuffing
- `problems-auth-service-token-verification-qps-forces-stateless` — covered by hi-sdx-auth-load-profiles
- `problems-auth-service-two-stores-two-consistency-levels` — covered by hi-sdx-auth-load-profiles

## problems.foundations.cdn
- `problems-cdn-10x-needs-second-shield-tier` — covered by hi-sdx-cdn-shield-arithmetic
- `problems-cdn-anycast-vs-geodns-failover-granularity` — covered by hi-sdx-cdn-pop-failure-headroom（最近邻，相似度低，以叶级对照为准）
- `problems-cdn-bdp-limits-parallel-segments-fix` — covered by hi-sdx-cdn-single-conn-ceiling
- `problems-cdn-cache-key-scope-and-vary` — covered by hi-sdx-cdn-cache-key
- `problems-cdn-pop-failure-5pct-neighbor-overload` — covered by hi-sdx-cdn-pop-failure-headroom
- `problems-cdn-purge-not-atomic-versioned-urls` — migrated to hi-sdx-cdn-purge-not-atomic
- `problems-cdn-shield-reduces-origin-qps-5x` — covered by hi-sdx-cdn-shield-arithmetic
- `problems-cdn-viral-object-shield-20x` — covered by hi-sdx-cdn-shield-arithmetic

## problems.foundations.distributed-cache
- `problems-distributed-cache-10x-hash-slot-granularity` — migrated to hi-sdx-fu-dcache-slot-granularity
- `problems-distributed-cache-cold-start-peer-warm` — migrated to hi-sdx-fu-dcache-peer-warm
- `problems-distributed-cache-durability-tradeoff-memcached-vs-redis` — migrated to hi-sdx-fu-dcache-replication-tradeoff
- `problems-distributed-cache-eviction-slab-vs-approx-lru` — covered by hi-sdx-dcache-eviction-no-global-lru
- `problems-distributed-cache-fanout-multiplier-qps` — covered by hi-sdx-dcache-fanout-qps
- `problems-distributed-cache-hot-key-mitigation` — covered by bagu-hot-key-3-replicas and hi-x-hot-key-contention-2-compare (热键副本打散、分片不稀释单键)
- `problems-distributed-cache-lease-thundering-herd` — migrated to hi-sdx-fu-dcache-lease-token
- `problems-distributed-cache-sharding-tradeoffs` — covered by hi-sdx-dcache-shard-router

## problems.foundations.job-scheduler
- `problems-job-scheduler-at-least-once-vs-no-double-execution` — covered by hi-pt-job-scheduler-cron-history-7-lease-fencing
- `problems-job-scheduler-cron-clustering-peak-multiplier` — migrated to hi-sdx-fu-job-scheduler-peak-and-fairness
- `problems-job-scheduler-cron-reuses-oneoff-discovery` — covered by hi-pt-job-scheduler-cron-history-4-materialize-next
- `problems-job-scheduler-dag-event-driven-trigger` — migrated to hi-sdx-fu-job-scheduler-dag-event-due
- `problems-job-scheduler-fencing-token-lease` — covered by hi-c-sd-job-scheduler-b02-fencing
- `problems-job-scheduler-full-scan-vs-timing-wheel` — covered by hi-pt-job-scheduler-cron-history-5-coarse-fine
- `problems-job-scheduler-multi-tenant-weighted-fairness` — migrated to hi-sdx-fu-job-scheduler-peak-and-fairness
- `problems-job-scheduler-retry-backoff-dead-letter` — covered by hi-c-sd-job-scheduler-n11-visible-failure

## problems.foundations.key-value-store
- `problems-key-value-store-10x-node-growth` — covered by hi-sdx-kv-gossip-rounds
- `problems-key-value-store-consistent-hashing-vnode-choice` — covered by hi-pt-key-value-store-5-fixed-partitions
- `problems-key-value-store-gossip-convergence-log-n` — covered by hi-sdx-kv-gossip-rounds
- `problems-key-value-store-merkle-tree-anti-entropy` — covered by hi-sdx-kv-merkle-repair
- `problems-key-value-store-qps-bound-not-storage-bound` — covered by hi-sdx-kv-qps-sizing
- `problems-key-value-store-quorum-availability-math` — covered by hi-sdx-kv-quorum-availability
- `problems-key-value-store-sloppy-quorum-hinted-handoff` — covered by hi-sdx-repl-sloppy-quorum (宽松法定人数与暗示移交)
- `problems-key-value-store-vector-clock-vs-lww` — covered by hi-sdx-kv-vector-clock

## problems.foundations.lock-service
- `problems-lock-service-fencing-token-is-free` — migrated to hi-sdx-fu-lock-fencing-token-free
- `problems-lock-service-multi-region-latency-tax` — covered by hi-sdx-zk-multi-region
- `problems-lock-service-read-scalability-choice` — covered by hi-sdx-zk-read-choice
- `problems-lock-service-server-primitives-vs-client-recipes` — covered by hi-sdx-zk-wait-free
- `problems-lock-service-vs-redlock` — migrated to hi-sdx-fu-lock-fencing-token-free
- `problems-lock-service-watch-herd-effect-context` — migrated to hi-sdx-fu-lock-watch-herd
- `problems-lock-service-write-throughput-falls-with-nodes` — covered by hi-sdx-zk-write-throughput
- `problems-lock-service-write-throughput-headroom` — covered by hi-sdx-zk-write-throughput

## problems.foundations.message-queue
- `problems-message-queue-cooperative-rebalancing-stabilization` — covered by hi-sdx-kafka-kip848
- `problems-message-queue-hot-partition-key-skew` — migrated to hi-sdx-fu-mq-hot-key-partition
- `problems-message-queue-isr-quorum-f-plus-1-tradeoff` — covered by bagu-kafka-architecture-3-isr
- `problems-message-queue-log-compaction-vs-time-retention` — covered by hi-c-sd-kafka-b04-compaction-tiered and hi-c-sd-kafka-n13-retention (日志压缩与按时间保留的区别)
- `problems-message-queue-page-cache-consumer-lag-cliff` — covered by hi-sdx-kafka-page-cache-lag
- `problems-message-queue-partition-count-two-lower-bounds` — covered by bagu-kafka-architecture-1-structure
- `problems-message-queue-pull-based-consumer-model` — covered by hi-c-sd-kafka-n05-replication-pull
- `problems-message-queue-tiered-storage-10x-evolution` — covered by hi-sdx-kafka-vs-pulsar

## problems.foundations.object-storage
- `problems-object-storage-10x-metadata-shards-4096` — covered by hi-sdx-s3-metadata-shards
- `problems-object-storage-crush-no-central-lookup-table` — covered by hi-sdx-s3-crush
- `problems-object-storage-metadata-shard-count-from-prefix-throughput` — covered by hi-sdx-s3-metadata-shards
- `problems-object-storage-multipart-atomic-completion` — migrated to hi-sdx-fu-obj-multipart-atomic-complete
- `problems-object-storage-put-replaces-whole-object` — covered by hi-sdx-obj-vs-filesystem (PUT 整体替换、不能追加)
- `problems-object-storage-sequential-key-prefix-hotspot` — migrated to hi-sdx-fu-obj-sequential-key-hotspot
- `problems-object-storage-tombstone-then-compaction-gc` — migrated to hi-sdx-fu-obj-tombstone-compaction-gc
- `problems-object-storage-wide-ec-more-durable-than-triple-replication` — covered by hi-sdx-s3-wide-ec

## problems.foundations.pastebin
- `problems-pastebin-burn-after-reading-atomicity` — covered by hi-sdx-pb-burn-after-reading
- `problems-pastebin-byte-vs-count-weighted-storage` — covered by hi-sdx-pb-size-tiers
- `problems-pastebin-dedup-privacy-tradeoff` — covered by hi-sdx-pb-private-id
- `problems-pastebin-highlighting-tail-latency` — migrated to hi-sdx-fu-paste-highlight-tail-latency
- `problems-pastebin-inline-vs-object-routing` — covered by hi-sdx-pb-size-tiers
- `problems-pastebin-private-id-entropy` — covered by hi-sdx-pb-private-id
- `problems-pastebin-read-write-ratio` — migrated to hi-sdx-fu-paste-read-write-ratio
- `problems-pastebin-ttl-sweeper-defense-in-depth` — migrated to hi-sdx-fu-paste-ttl-sweeper-defense

## problems.foundations.rate-limiter
- `problems-rate-limiter-10x-shard-count-growth` — covered by hi-sdx-rl-check-volume
- `problems-rate-limiter-asymmetric-fail-open-closed` — covered by hi-sdx-rl-layer-failure
- `problems-rate-limiter-check-volume-forces-shard-count` — covered by hi-sdx-rl-check-volume
- `problems-rate-limiter-local-first-hybrid-enforcement` — covered by hi-sdx-rl-local-first
- `problems-rate-limiter-single-key-shard-hotspot` — migrated to hi-sdx-fu-rl-single-key-local-cap
- `problems-rate-limiter-sliding-log-vs-counter-memory` — covered by hi-pt-distributed-rate-limiter-3-algorithms
- `problems-rate-limiter-three-layer-quota-model` — migrated to hi-sdx-fu-rl-three-layers-and-algorithms
- `problems-rate-limiter-token-bucket-vs-counter-split` — migrated to hi-sdx-fu-rl-three-layers-and-algorithms

## problems.foundations.unique-id-generator
- `problems-unique-id-generator-clock-rollback-refuse` — covered by hi-sdx-uid-uuidv7（最近邻，相似度低，以叶级对照为准）
- `problems-unique-id-generator-embedded-vs-service-placement` — covered by hi-sdx-uid-embedded-lease
- `problems-unique-id-generator-lease-coordinator-outage` — covered by hi-sdx-uid-embedded-lease
- `problems-unique-id-generator-sequence-bits-not-bottleneck` — covered by hi-sdx-uid-bit-budget
- `problems-unique-id-generator-sign-bit-boundary` — covered by hi-sdx-uid-sign-bit
- `problems-unique-id-generator-two-exhaustion-scales` — covered by hi-sdx-uid-two-exhaustion
- `problems-unique-id-generator-uuidv7-collision-math` — covered by hi-sdx-uid-uuidv7
- `problems-unique-id-generator-worker-id-bits-from-deployment-count` — covered by hi-sdx-uid-bit-budget

## problems.foundations.url-shortener
- `problems-url-shortener-10x-100x-evolution` — covered by hi-sdx-url-scale-evolution
- `problems-url-shortener-302-vs-301` — covered by hi-pt-url-shortener-design-10-301-302
- `problems-url-shortener-async-analytics` — covered by hi-sdx-url-async-clicks
- `problems-url-shortener-capacity-arithmetic` — covered by hi-pt-url-shortener-design-10-301-302
- `problems-url-shortener-counter-vs-hash` — covered by hi-pt-url-shortener-design-5-hash-collision
- `problems-url-shortener-hot-key-mitigation` — covered by hi-c-sd-bitly-b03-hot-key-stampede
- `problems-url-shortener-kgs-outage` — covered by hi-sdx-url-kgs-outage
- `problems-url-shortener-nosql-vs-relational` — migrated to hi-sdx-fu-bitly-nosql-by-access-pattern

## problems.geo.food-delivery
- `problems-food-delivery-10x-mip-degrades-heuristic` — covered by hi-sdx-delivery-solver-scale
- `problems-food-delivery-batch-window-order-count` — covered by hi-sdx-delivery-solver-scale
- `problems-food-delivery-batched-mip-vs-greedy-dispatch` — covered by hi-sdx-delivery-batch-bundling
- `problems-food-delivery-hot-sku-sharded-counters` — covered by hi-x-hot-key-contention-1-common and hi-x-hot-key-contention-2-compare (热点行拆分成分段子计数器)
- `problems-food-delivery-read-write-ratio-cache-vs-strong-consistency` — migrated to hi-sdx-fu-food-read-write-split
- `problems-food-delivery-saga-compensation-capture-timing` — migrated to hi-sdx-fu-food-capture-timing
- `problems-food-delivery-two-consistency-granularities` — migrated to hi-sdx-fu-food-two-variants-oversell
- `problems-food-delivery-uber-eats-crf-dispatch-timing` — covered by hi-sdx-delivery-dispatch-timing

## problems.geo.google-maps
- `problems-google-maps-10x-graph-partition-finer` — covered by hi-sdx-maps-ch-vs-mld-live-traffic
- `problems-google-maps-ch-vs-mld-tradeoff` — covered by hi-sdx-maps-ch-vs-mld-live-traffic
- `problems-google-maps-contraction-hierarchies-mechanism` — covered by hi-sdx-maps-contraction-hierarchies
- `problems-google-maps-eta-outage-fallback` — covered by hi-sdx-maps-eta-degrade
- `problems-google-maps-eta-refresh-endpoint-decision` — covered by hi-sdx-maps-eta-refresh-endpoint
- `problems-google-maps-eta-refresh-vs-route-qps` — covered by hi-sdx-maps-eta-refresh-endpoint
- `problems-google-maps-gnn-eta-supersegment` — migrated to hi-sdx-maps-gnn-eta-supersegment
- `problems-google-maps-offline-needs-road-subgraph` — covered by hi-sdx-maps-offline-subgraph

## problems.geo.proximity
- `problems-proximity-10x-geo-sharding-boundary` — covered by hi-sdx-prox-shard-boundary
- `problems-proximity-double-buffer-index-outage` — covered by hi-sdx-prox-index-swap-fallback
- `problems-proximity-geohash-vs-quadtree-density` — covered by hi-sd-proximity-search-2-quadtree and hi-sd-proximity-search-7-which-one (定长网格与自适应四叉树)
- `problems-proximity-h3-uniform-neighbor-distance` — covered by hi-sd-proximity-search-6-s2-h3 (六边形 6 个邻居距离几乎相同)
- `problems-proximity-index-fits-in-memory` — covered by hi-sdx-prox-index-size-shard
- `problems-proximity-nearby-friends-pull-vs-push` — covered by hi-sdx-nearby-friends-pull-push
- `problems-proximity-s2-hilbert-vs-geohash-zorder` — covered by hi-sdx-prox-shard-boundary（最近邻，相似度低，以叶级对照为准）
- `problems-proximity-two-stage-ranking-composite-cursor` — migrated to hi-sdx-fu-prox-two-stage-composite-cursor

## problems.geo.ride-hailing
- `problems-ride-hailing-10x-shared-shard-key` — migrated to hi-sdx-fu-uber-shared-shard-key
- `problems-ride-hailing-exclusive-lock-not-optimistic` — covered by hi-sdx-ride-lock-not-optimistic
- `problems-ride-hailing-hexagon-supply-demand-gradient` — covered by hi-sd-proximity-search-6-s2-h3 (六边形 6 个邻居距离几乎相同，网格偏差)
- `problems-ride-hailing-ingestion-vs-matching-order-of-magnitude` — migrated to hi-sdx-fu-uber-ingest-vs-matching-scale
- `problems-ride-hailing-lock-outage-no-safe-fallback` — covered by hi-sdx-ride-lock-outage-queue
- `problems-ride-hailing-surge-streaming-precompute` — covered by hi-sdx-ride-surge-precompute
- `problems-ride-hailing-websocket-bidirectional` — covered by bagu-websocket-push-3-sse-vs-ws (双向通道选 WebSocket、单向选 SSE)

## problems.media.email-service
- `problems-email-service-attachment-dominates-storage` — covered by hi-sdx-email-attachment-dedup
- `problems-email-service-immutable-message-mutable-mailboxentry` — covered by hi-sdx-email-message-mailboxentry
- `problems-email-service-per-destination-retry-queue-depth` — covered by hi-sdx-email-retry-per-domain
- `problems-email-service-per-user-search-sharding-changes-problem` — covered by hi-sdx-email-search-shard-hot-mailbox
- `problems-email-service-quota-protects-tail-not-median` — covered by hi-sdx-email-quota-tail
- `problems-email-service-spam-classifier-fail-open` — covered by hi-sdx-email-spam-fail-open
- `problems-email-service-spf-dkim-dmarc-distinct-proofs` — covered by hi-sdx-email-spf-dkim-dmarc

## problems.media.file-sync
- `problems-file-sync-block-content-addressed-model` — covered by hi-c-sd-large-blobs-b04-content-hash
- `problems-file-sync-cdc-vs-fixed-chunking` — covered by hi-sd-dropbox-9-speed
- `problems-file-sync-cross-user-dedup-savings` — migrated to hi-sdx-fu-sync-dedup-and-delta
- `problems-file-sync-cursor-log-vs-merkle-tree` — covered by hi-sdx-sync-cursor-vs-merkle
- `problems-file-sync-dedup-confirmation-side-channel` — covered by hi-sdx-sync-dedup-scope-cost
- `problems-file-sync-delta-sync-bandwidth-reduction` — migrated to hi-sdx-fu-sync-dedup-and-delta
- `problems-file-sync-e2e-encryption-dedup-tradeoff` — covered by hi-sdx-sync-convergent-encryption
- `problems-file-sync-optimistic-concurrency-conflict` — covered by hi-c-sd-dropbox-b03-sync-cursor

## problems.media.google-docs
- `problems-google-docs-cross-region-multimaster-pivot` — covered by hi-sdx-docs-cross-region-authority
- `problems-google-docs-hot-document-cap` — covered by hi-c-sd-google-docs-x11-colocation-vs-pubsub
- `problems-google-docs-interleaving-anomaly-stable-anchor` — migrated to hi-sdx-fu-docs-interleaving-stable-anchor
- `problems-google-docs-oplog-vs-content-storage-ratio` — migrated to hi-sdx-fu-docs-oplog-retention
- `problems-google-docs-ot-vs-crdt-tradeoff` — covered by hi-c-sd-google-docs-n07-crdt
- `problems-google-docs-presence-separate-channel` — covered by hi-c-sd-google-docs-x09-cursor-transform
- `problems-google-docs-server-authoritative-ack-flow` — covered by hi-c-sd-google-docs-b01-client-server-ot
- `problems-google-docs-single-writer-per-document` — covered by hi-c-sd-google-docs-x11-colocation-vs-pubsub

## problems.media.video-conferencing
- `problems-video-conferencing-cascaded-sfu-decouples-backbone-from-audience` — covered by hi-sdx-vc-cascaded-sfu
- `problems-video-conferencing-degradation-order-audio-last` — covered by hi-sdx-vc-degradation-order
- `problems-video-conferencing-mesh-bandwidth-n-squared` — covered by hi-sdx-vc-mesh-n2
- `problems-video-conferencing-sfu-node-failure-isolated-blast-radius` — covered by hi-sdx-vc-sfu-failure
- `problems-video-conferencing-sfu-vs-mcu-compute-cost` — covered by hi-sdx-vc-sfu-vs-mcu
- `problems-video-conferencing-signalling-media-plane-split` — covered by hi-sdx-vc-signalling-media-split
- `problems-video-conferencing-simulcast-tile-cap-bounds-downlink` — covered by hi-sdx-vc-simulcast
- `problems-video-conferencing-turn-relay-mandatory-fallback` — covered by hi-sdx-vc-turn-relay

## problems.media.video-streaming
- `problems-video-streaming-abr-two-phase` — covered by hi-sdx-yt-abr-startup
- `problems-video-streaming-cdn-build-vs-buy` — covered by hi-sdx-yt-cdn-build-vs-buy
- `problems-video-streaming-dag-failure-isolation` — migrated to hi-sdx-fu-video-transcode-dag
- `problems-video-streaming-ladder-storage-amplification` — covered by hi-sdx-yt-tiered-transcode
- `problems-video-streaming-long-tail-lazy-transcode` — covered by hi-sdx-yt-tiered-transcode
- `problems-video-streaming-peak-egress-cdn` — covered by hi-c-sd-youtube-b01-bandwidth-estimate (峰值出口带宽只能靠 CDN)
- `problems-video-streaming-per-title-vs-per-shot` — migrated to hi-sdx-fu-video-per-title-vs-per-shot
- `problems-video-streaming-video-asset-model` — covered by hi-sdx-yt-video-asset-model

## problems.realtime.calendar
- `problems-calendar-10x-attendee-sharding` — migrated to hi-sdx-fu-calendar-10x-rsvp-sharding
- `problems-calendar-event-attendee-split` — covered by hi-sdx-cal-event-attendee-split
- `problems-calendar-freebusy-permission-boundary` — covered by hi-sdx-cal-freebusy-boundary
- `problems-calendar-itip-external-interop` — covered by hi-sdx-cal-itip-interop
- `problems-calendar-recurring-storage-blowup` — migrated to hi-sdx-fu-calendar-recurring-storage-math
- `problems-calendar-rsvp-write-margin` — covered by hi-sdx-cal-rsvp-shard-key
- `problems-calendar-sync-token-invalidation` — migrated to hi-sdx-fu-calendar-sync-token-invalid
- `problems-calendar-tzid-not-utc` — covered by hi-sdx-cal-recurring-rule

## problems.realtime.leaderboard
- `problems-leaderboard-composite-score-tiebreak` — covered by hi-pt-realtime-game-leaderboard-9-tie-break
- `problems-leaderboard-exact-top-approx-long-tail` — migrated to hi-sdx-fu-leaderboard-exact-top-approx-tail
- `problems-leaderboard-friends-board-read-time-vs-dedicated-set` — covered by hi-pt-realtime-game-leaderboard-6-friends-board
- `problems-leaderboard-memory-vs-single-thread-ceiling` — migrated to hi-sdx-fu-leaderboard-memory-vs-throughput
- `problems-leaderboard-score-range-sharding-rank-sum` — covered by hi-pt-realtime-game-leaderboard-5-shard-by-score
- `problems-leaderboard-server-authoritative-score-submission` — covered by hi-pt-realtime-game-leaderboard-10-anti-cheat
- `problems-leaderboard-sorted-set-rebuildable-cache` — covered by hi-sdx-lb-rebuildable-from-events
- `problems-leaderboard-time-windowed-keys-not-in-place-reset` — covered by hi-pt-realtime-game-leaderboard-8-time-windows

## problems.realtime.llm-chat-service
- `problems-llm-chat-service-10x-model-routing-lever` — migrated to hi-sdx-fu-chatgpt-model-routing
- `problems-llm-chat-service-disconnect-decoupled-from-generation` — covered by hi-pt-chatbot-design-7-cancel-stream
- `problems-llm-chat-service-gpu-node-failure-unresumable` — covered by hi-sdx-llm-gpu-failure-resume
- `problems-llm-chat-service-kv-cache-bytes-per-token` — covered by hi-sdx-llm-kv-cache-bytes
- `problems-llm-chat-service-messages-vs-prompt-source-of-truth` — migrated to hi-sdx-fu-chatgpt-messages-as-source-of-truth
- `problems-llm-chat-service-paged-kv-vs-contiguous` — covered by hi-sdx-llm-kv-cache-bytes
- `problems-llm-chat-service-per-tier-reserved-capacity` — migrated to hi-sdx-fu-chatgpt-tier-reserved-capacity
- `problems-llm-chat-service-prefill-decode-disaggregation-tradeoff` — covered by hi-sdx-llm-prefill-decode-split

## problems.realtime.multiplayer-game
- `problems-multiplayer-game-clock-lag-compensation` — covered by hi-c-sd-online-chess-n10-clock-problem
- `problems-multiplayer-game-disconnect-grace-pool` — covered by hi-sdx-chess-disconnect-grace
- `problems-multiplayer-game-never-trust-client-state` — migrated to hi-sdx-fu-chess-never-trust-client
- `problems-multiplayer-game-per-game-actor-serializes-moves` — covered by hi-pt-online-chess-platform-1-single-writer
- `problems-multiplayer-game-spectator-fanout-reuse-live-comments` — migrated to hi-sdx-fu-chess-spectator-fanout
- `problems-multiplayer-game-statistical-anticheat-review-queue` — covered by hi-sdx-chess-anticheat-stats
- `problems-multiplayer-game-turnbased-vs-realtime-tick-rate` — covered by hi-pt-online-chess-platform-1-single-writer
- `problems-multiplayer-game-widening-rating-window` — covered by hi-c-sd-online-chess-x10-matching-policy

## problems.realtime.online-judge
- `problems-online-judge-burst-littles-law-prewarm` — migrated to hi-sdx-fu-judge-burst-prewarm
- `problems-online-judge-cpu-time-vs-wallclock-fairness` — covered by hi-sdx-judge-cpu-time-limit
- `problems-online-judge-firecracker-vs-container-vs-gvisor` — covered by hi-c-sd-leetcode-b01-sandbox-beyond-containers
- `problems-online-judge-pids-limit-fork-bomb` — covered by hi-c-sd-leetcode-b01-sandbox-beyond-containers (限制进程数防 fork 炸弹)
- `problems-online-judge-plagiarism-review-not-autoban` — migrated to hi-sdx-fu-judge-plagiarism-human-review
- `problems-online-judge-queue-partition-by-contest-tenant-isolation` — migrated to hi-sdx-fu-judge-queue-by-contest
- `problems-online-judge-single-use-sandbox-leakage` — covered by hi-pt-coding-contest-platform-4-sandbox and hi-c-sd-leetcode-b01-sandbox-beyond-containers (沙箱隔离与用后销毁)
- `problems-online-judge-sse-not-websocket-verdict-stream` — covered by bagu-websocket-push-3-sse-vs-ws (单向推送选 SSE)

## problems.search.ad-click-aggregation
- `problems-ad-click-aggregation-deterministic-upsert-key` — covered by hi-fix-apply-once-05-ad-click (聚合结果按 (ad_id, 窗口) 主键覆盖写)
- `problems-ad-click-aggregation-dollar-error-budget` — covered by hi-sdx-ad-exact-dedup-billing
- `problems-ad-click-aggregation-dual-partition-key` — covered by hi-sd-ad-click-aggregator-7-hot-shard
- `problems-ad-click-aggregation-exact-dedup-vs-sketch` — covered by hi-sdx-ad-exact-dedup-billing
- `problems-ad-click-aggregation-hot-ad-id-salting` — covered by hi-sd-ad-click-aggregator-7-hot-shard
- `problems-ad-click-aggregation-late-data-three-tiers` — covered by hi-sdx-ad-watermark-heuristic-retraction
- `problems-ad-click-aggregation-reconciliation-source-of-truth` — covered by hi-sdx-ad-watermark-heuristic-retraction
- `problems-ad-click-aggregation-watermark-heuristic-retraction` — covered by hi-sdx-ad-watermark-heuristic-retraction

## problems.search.metrics-monitoring
- `problems-metrics-monitoring-alert-eval-independent-region` — covered by hi-sdx-metrics-recording-rule-eval
- `problems-metrics-monitoring-cardinality-admission-quota` — covered by hi-pt-metrics-monitoring-alerts-7-cardinality
- `problems-metrics-monitoring-cardinality-not-sample-rate` — covered by hi-c-sd-time-series-databases-n13-cardinality
- `problems-metrics-monitoring-downsampling-keep-min-max` — covered by hi-sdx-metrics-downsample-storage
- `problems-metrics-monitoring-field-index-fanout-pruning` — covered by hi-sdx-metrics-field-index-pruning
- `problems-metrics-monitoring-noisy-tenant-isolation` — covered by hi-c-sd-metrics-monitoring-b04-multi-tenancy
- `problems-metrics-monitoring-pull-signal-ambiguity` — migrated to hi-sdx-fu-metrics-pull-up-signal
- `problems-metrics-monitoring-write-path-compression-data-dependent` — covered by hi-sdx-metrics-compression-by-shape

## problems.search.news-aggregator
- `problems-news-aggregator-adaptive-polling-reduction` — migrated to hi-sdx-fu-news-adaptive-polling
- `problems-news-aggregator-edition-cache-decouples-read-cost` — covered by hi-sdx-news-edition-rank-cache
- `problems-news-aggregator-freshness-corroboration-score` — covered by hi-sdx-news-freshness-corroboration
- `problems-news-aggregator-hamming-multitable-scale` — covered by hi-sdx-news-simhash-multitable
- `problems-news-aggregator-incremental-cluster-assignment` — covered by hi-sdx-news-incremental-cluster
- `problems-news-aggregator-lsh-banding-collision-curve` — covered by hi-sdx-news-lsh-s-curve
- `problems-news-aggregator-per-language-clustering-cross-link` — covered by hi-sdx-news-language-scoped-clusters
- `problems-news-aggregator-simhash-vs-minhash-memory` — covered by hi-sdx-news-simhash-memory

## problems.search.search-engine
- `problems-search-engine-10x-shard-growth-vs-web-scale` — migrated to hi-sdx-fu-psearch-shard-count-fanout
- `problems-search-engine-5yr-shard-count-drives-fanout` — migrated to hi-sdx-fu-psearch-shard-count-fanout
- `problems-search-engine-derived-index-not-writable-directly` — covered by hi-x-facts-vs-derived-views-1-mechanism and hi-sdx-es-not-system-of-record (索引是派生视图，只经变更管道更新)
- `problems-search-engine-doc-vs-term-partitioning-zipf-skew` — covered by hi-c-sd-fb-post-search-b02-shard-strategy
- `problems-search-engine-hedged-requests-tail-latency` — covered by hi-sdx-search-partial-results
- `problems-search-engine-like-milestone-batching` — covered by hi-c-sd-fb-post-search-x01-milestone-writes
- `problems-search-engine-multipass-candidate-funnel` — covered by hi-sdx-search-candidate-funnel
- `problems-search-engine-partial-results-on-shard-failure` — covered by hi-sdx-search-partial-results

## problems.search.top-k
- `problems-top-k-10x-tree-merge` — covered by hi-sdx-topk-cms-linear-merge
- `problems-top-k-cms-error-bound` — covered by hi-c-sd-top-k-x02-cms-bound
- `problems-top-k-cms-vs-space-saving-tradeoff` — covered by hi-sdx-topk-ss-cms-merge
- `problems-top-k-dimension-sharding-merge-correctness` — covered by hi-sdx-topk-ss-cms-merge
- `problems-top-k-hierarchical-window-rollup` — covered by hi-sdx-topk-cms-linear-merge
- `problems-top-k-hot-item-salting` — covered by hi-x-hot-key-contention-2-compare and hi-sd-consistent-hashing-4-hot-spots (热键加盐打散再合并)
- `problems-top-k-partition-by-item-id-exact-merge` — covered by hi-pt-top-k-counts-4-merge-correct
- `problems-top-k-space-saving-guarantee` — covered by hi-c-sd-top-k-b03-space-saving

## problems.search.typeahead
- `problems-typeahead-10x-hot-cold-split-fst` — covered by hi-sdx-typeahead-trie-vs-fst
- `problems-typeahead-6x-suggest-ratio-drives-precompute` — covered by hi-pt-typeahead-search-system-1-estimate
- `problems-typeahead-hot-prefix-replication` — covered by bagu-hot-key-3-replicas (热点复制成多副本、随机路由)
- `problems-typeahead-personalization-overlay-not-duplicated-structure` — migrated to hi-sdx-fu-typeahead-personalization-overlay
- `problems-typeahead-precomputed-topk-vs-onthefly-dfs` — covered by hi-pt-typeahead-search-system-2-kv-table
- `problems-typeahead-trending-booster-patch-layer` — covered by hi-sdx-typeahead-trie-vs-fst
- `problems-typeahead-trie-cache-vs-fst-tradeoff` — covered by hi-sdx-typeahead-trie-vs-fst
- `problems-typeahead-uniform-sampling-loses-long-tail` — covered by hi-sdx-typeahead-uniform-sampling-tail

## problems.search.web-crawler
- `problems-web-crawler-bloom-filter-asymmetric-tolerance` — covered by hi-c-sd-web-crawler-n13-dedup
- `problems-web-crawler-crawl-delay-not-standardized` — covered by hi-c-sd-web-crawler-n09-robots
- `problems-web-crawler-dns-not-the-bottleneck` — migrated to hi-sdx-fu-crawler-dns-not-bottleneck
- `problems-web-crawler-host-concurrency-sets-machine-floor` — migrated to hi-sdx-fu-crawler-politeness-bounds-scale
- `problems-web-crawler-mercator-front-back-queues` — migrated to hi-sdx-fu-crawler-mercator-queues
- `problems-web-crawler-politeness-caps-scale-out-not-up` — migrated to hi-sdx-fu-crawler-politeness-bounds-scale
- `problems-web-crawler-spider-trap-pattern-plus-similarity` — covered by hi-pt-web-crawler-design-10-crawler-trap
- `problems-web-crawler-url-vs-content-dedup-two-problems` — covered by hi-pt-web-crawler-design-9-content-dedup

## problems.social.chat-messaging
- `problems-chat-messaging-gateway-connection-capacity` — covered by hi-pt-messenger-chat-system-1-capacity
- `problems-chat-messaging-group-fanout-storage-model` — migrated to hi-sdx-fu-chat-group-storage-model
- `problems-chat-messaging-hot-partition-time-bucketing` — covered by hi-sd-cassandra-7-discord-case and hi-c-sd-discord-messages-scylladb-n01-tldr (热分区、时间分桶)
- `problems-chat-messaging-idempotent-send` — covered by hi-c-sd-whatsapp-b01-send-idempotency (客户端消息 id 去重、重试返回原确认)
- `problems-chat-messaging-per-conversation-ordering` — covered by hi-pt-messenger-chat-system-6-ordering
- `problems-chat-messaging-session-directory-routing` — covered by hi-pt-messenger-chat-system-5-routing
- `problems-chat-messaging-sync-vs-async-fanout-threshold` — migrated to hi-sdx-fu-chat-sync-vs-async-fanout
- `problems-chat-messaging-ten-x-evolution` — covered by hi-sdx-chat-10x-evolution

## problems.social.instagram
- `problems-instagram-100x-storage-tiering` — covered by hi-c-sd-instagram-n12-scale-math and hi-c-sd-large-blobs-y08-storage-classes (热温冷存储分层)
- `problems-instagram-media-status-gates-fanout` — covered by hi-sdx-ig-publish-after-processing
- `problems-instagram-origin-shield-request-coalescing` — covered by hi-c-sd-instagram-x08-origin-load
- `problems-instagram-presigned-url-direct-upload` — covered by hi-c-sd-instagram-n10-large-upload
- `problems-instagram-read-write-ratio-forces-cdn` — migrated to hi-sdx-fu-instagram-read-write-ratio-cdn
- `problems-instagram-repackage-vs-retranscode` — covered by hi-sdx-ig-repackage-abr
- `problems-instagram-small-file-metadata-problem` — covered by hi-sdx-ig-small-files-haystack
- `problems-instagram-transcode-worker-failure-isolation` — covered by hi-sdx-ig-publish-after-processing

## problems.social.live-comments
- `problems-live-comments-10x-sampling-tightens` — covered by hi-sdx-lc-sampling-reading-speed
- `problems-live-comments-catchup-recent-n` — migrated to hi-sdx-fu-live-comments-catchup-window
- `problems-live-comments-dispatcher-subscription-registry` — covered by hi-sd-fb-live-comments-7-dispatcher
- `problems-live-comments-fanout-amplification` — covered by hi-sdx-lc-sampling-reading-speed
- `problems-live-comments-per-video-ordering` — covered by hi-sdx-lc-per-video-order
- `problems-live-comments-sampling-ratio` — covered by hi-sdx-lc-sampling-reading-speed
- `problems-live-comments-single-video-hotspot` — covered by hi-sdx-lc-per-video-order
- `problems-live-comments-sse-vs-websocket` — covered by hi-sd-fb-live-comments-4-push

## problems.social.news-feed
- `problems-news-feed-10x-physical-shard-inbox` — covered by hi-sdx-feed-inbox-physical-shards
- `problems-news-feed-capped-inbox-vs-unbounded` — migrated to hi-sdx-fu-feed-capped-inbox
- `problems-news-feed-composite-pagination-cursor` — migrated to hi-sdx-fu-feed-composite-cursor
- `problems-news-feed-hybrid-fanout-threshold` — covered by hi-news-feed-mockfix-261123-01-fanout-is-the-number
- `problems-news-feed-inbox-cache-outage-degradation` — covered by hi-news-feed-mockfix-261123-08-availability-first
- `problems-news-feed-multipass-ranking-funnel` — migrated to hi-sdx-fu-feed-multipass-ranking
- `problems-news-feed-read-write-ratio-drives-precompute` — covered by hi-c-sd-delivery-b01-fanout
- `problems-news-feed-redundant-cache-hot-key` — covered by bagu-hot-key-3-replicas and hi-x-hot-key-contention-2-compare (热帖复制成多份缓存、读请求随机路由)

## problems.social.notification-system
- `problems-notification-system-dedup-window-sizing` — covered by hi-sdx-notif-dedup-window
- `problems-notification-system-digest-reduction` — migrated to hi-sdx-fu-notif-digest-reduction
- `problems-notification-system-preference-matrix-model` — covered by hi-sdx-notif-pref-matrix
- `problems-notification-system-preference-service-outage-degradation` — covered by hi-c-sd-notification-system-n08-hld-preferences
- `problems-notification-system-priority-lane-drain-time` — covered by hi-c-sd-notification-system-x01-burst-math
- `problems-notification-system-provider-failover-circuit-breaker` — migrated to hi-sdx-fu-notif-provider-adapter-breaker
- `problems-notification-system-sms-quota-bottleneck-10x` — covered by hi-sdx-notif-sms-quota-10x
- `problems-notification-system-sourceeventid-dedup` — covered by hi-x-idempotency-keys-1-mechanism and hi-x-idempotency-keys-4-pitfalls (以业务事件 id 作幂等键)

## problems.social.reddit
- `problems-reddit-10x-cache-decoupled-from-dau` — covered by hi-sdx-reddit-hot-cache-by-community
- `problems-reddit-adjacency-list-vs-closure-table` — covered by hi-sdx-reddit-comment-tree-storage
- `problems-reddit-hot-score-pure-function` — covered by hi-sdx-reddit-hot-score
- `problems-reddit-per-community-vs-per-user-cache` — covered by hi-sdx-reddit-hot-cache-by-community
- `problems-reddit-viral-post-write-hotkey-sharding` — covered by hi-x-hot-key-contention-1-common and hi-x-hot-key-contention-2-compare (热点计数器拆成子计数器、读时求和)
- `problems-reddit-vote-fuzzing-display-vs-ranking` — migrated to hi-sdx-fu-reddit-vote-fuzzing
- `problems-reddit-vote-idempotency-natural-key` — migrated to hi-sdx-fu-reddit-vote-natural-key
- `problems-reddit-wilson-score-vs-average` — covered by hi-pt-food-item-reviews-8-wilson-sort (小样本满分比例不如 Wilson 下界)

## problems.social.social-graph-search
- `problems-social-graph-search-bidirectional-bfs-exponent-halving` — covered by hi-sdx-sg-no-all-pairs
- `problems-social-graph-search-graph-partitioning-decay` — covered by hi-sdx-sg-partition-decay
- `problems-social-graph-search-high-degree-node-hotspot` — covered by hi-sdx-sg-mutual-friends
- `problems-social-graph-search-mutual-friends-two-shard-cost` — covered by hi-sdx-sg-mutual-friends
- `problems-social-graph-search-raw-edge-cache-vs-feed-inbox` — covered by hi-sdx-sg-cache-raw-edges
- `problems-social-graph-search-strong-consistency-tradeoff-by-write-volume` — covered by hi-sdx-sg-dual-edge-consistency
- `problems-social-graph-search-typed-edge-inverted-index` — covered by hi-sdx-sg-edge-model
- `problems-social-graph-search-why-not-precompute-all-pairs-shortest-path` — covered by hi-sdx-sg-no-all-pairs

## problems.social.tinder
- `problems-tinder-10x-match-gate-sharding` — covered by hi-sdx-tinder-gate-margin
- `problems-tinder-bidirectional-preference-filter` — covered by hi-sdx-tinder-bidirectional-filter
- `problems-tinder-bloom-filter-storage-reduction` — migrated to hi-sdx-fu-tinder-bloom-seen-set
- `problems-tinder-geoshard-timezone-imbalance` — covered by hi-sdx-tinder-geoshard-replicas
- `problems-tinder-index-side-filter-terms-cap` — covered by hi-sdx-tinder-seen-terms-cap
- `problems-tinder-match-detection-canonical-pair-key` — covered by hi-sdx-tinder-gate-margin
- `problems-tinder-match-gate-safety-margin` — covered by hi-sdx-tinder-gate-margin
- `problems-tinder-swipe-write-forces-wide-column` — migrated to hi-sdx-fu-tinder-swipe-write-wide-column

## reliability.availability
- `reliability-correlated-failures` — covered by hi-sdx-rel-parallel-correlated
- `reliability-failover-modes-tradeoff` — migrated to hi-sdx-slo-standby-modes
- `reliability-fault-vs-failure` — covered by hi-sdx-rel-chaos-fault
- `reliability-gray-failure` — covered by hi-sdx-rel-gray-failure
- `reliability-nines-downtime-budgets` — covered by hi-sdx-rel-error-budget
- `reliability-serial-parallel-composition` — covered by hi-sdx-rel-parallel-correlated

## reliability.multi-region
- `reliability-active-active-vs-passive` — migrated to hi-sdx-mr-active-passive-when
- `reliability-async-rpo-math` — covered by hi-sdx-mr-async-rpo
- `reliability-data-residency-conflict` — covered by bagu-multi-region-1-home-region
- `reliability-rpo-vs-rto` — covered by hi-sdx-mr-async-rpo
- `reliability-three-region-quorum` — covered by hi-sdx-mr-three-region
- `reliability-untested-failover` — covered by hi-sdx-mr-untested-failover

## reliability.observability
- `reliability-canonical-log-lines` — covered by hi-sdx-ob-canonical-log
- `reliability-exemplars` — covered by hi-sdx-ob-exemplars
- `reliability-logs-metrics-traces` — migrated to hi-sdx-ob-logs-metrics-traces
- `reliability-metric-cardinality` — covered by hi-sdx-ob-canonical-log
- `reliability-percentile-aggregation` — covered by bagu-observability-loadtest-1-metrics-p99-loadtest（最近邻，相似度低，以叶级对照为准）
- `reliability-red-vs-use` — covered by hi-sdx-ob-red-use
- `reliability-trace-sampling` — covered by hi-sdx-ob-trace-sampling

## reliability.resilience.containment
- `reliability-avoid-fallback` — covered by hi-sdx-rel-avoid-fallback
- `reliability-bulkhead-vs-shedding` — migrated to hi-sdx-slo-bulkhead-vs-shedding
- `reliability-chaos-hypothesis` — covered by hi-sdx-rel-chaos-fault
- `reliability-circuit-breaker-states` — covered by bagu-breaker-1-three-states
- `reliability-config-deploy-risk` — covered by hi-sdx-rel-config-risk
- `reliability-constant-work` — covered by hi-sdx-rel-constant-work
- `reliability-deploy-strategies` — covered by hi-sdx-rel-deploy-strategies
- `reliability-shuffle-sharding-blast-radius` — covered by hi-sdx-rel-shuffle-sharding
- `reliability-shuffle-sharding-mechanism` — covered by hi-sdx-rel-shuffle-sharding

## reliability.resilience.retries
- `reliability-deadline-propagation` — covered by bagu-timeout-1-layered-deadline（最近邻，相似度低，以叶级对照为准）
- `reliability-retry-storm` — covered by bagu-retry-3-why-not-unlimited（最近邻，相似度低，以叶级对照为准）
- `reliability-retryable-errors` — covered by bagu-retry-1-what-to-retry
- `reliability-server-driven-backoff` — covered by hi-sdx-rel-server-backoff
- `reliability-timeout-budget-arithmetic` — covered by bagu-retry-4-layered-retry-budget（最近邻，相似度低，以叶级对照为准）

## reliability.slo
- `reliability-burn-rate-alerting` — covered by hi-sdx-rel-burn-rate
- `reliability-error-budget-throttle` — covered by hi-sdx-rel-error-budget
- `reliability-latency-sli-form` — migrated to hi-sdx-slo-ratio-sli
- `reliability-percentiles-over-averages` — covered by hi-sdx-rel-gray-failure（最近邻，相似度低，以叶级对照为准）
- `reliability-slo-dependency-ceiling` — covered by hi-sdx-rel-slo-dependency-ceiling
- `reliability-symptom-vs-cause-alerts` — migrated to hi-sdx-slo-symptom-vs-cause-alerts

## security.authn.credentials
- `security-account-recovery` — covered by hi-sdx-sec-account-recovery
- `security-credential-stuffing` — covered by hi-sdx-sec-credential-stuffing
- `security-passkeys-phishing` — covered by hi-sdx-sec-passkeys-phishing
- `security-password-hashing-params` — covered by hi-sdx-sec-password-hashing
- `security-webauthn-ceremony` — covered by hi-sdx-sec-webauthn

## security.authn.oauth
- `security-oauth-browser-token-storage` — covered by hi-sdx-sec-browser-tokens
- `security-oauth-code-pkce` — covered by hi-sdx-sec-oauth-code-pkce
- `security-oauth-grant-selection` — covered by hi-sdx-sec-oauth-grants
- `security-oauth-scopes-vs-audience` — covered by hi-sdx-sec-scope-audience
- `security-oauth-vs-oidc` — covered by hi-sdx-sec-oauth-oidc

## security.authn.tokens
- `security-access-refresh-tokens` — covered by hi-sdx-sec-refresh-rotation（最近邻，相似度低，以叶级对照为准）
- `security-refresh-rotation-reuse` — covered by hi-sdx-sec-refresh-rotation
- `security-sender-constrained-tokens` — covered by hi-sdx-sec-sender-constrained
- `security-sessions-vs-jwt` — covered by bagu-api-security-1-jwt-password（最近邻，相似度低，以叶级对照为准）

## security.authz
- `security-api-keys-vs-user-tokens` — covered by hi-sdx-sec-confused-deputy
- `security-confused-deputy` — covered by hi-sdx-sec-confused-deputy
- `security-mtls-vs-tokens-s2s` — covered by hi-sdx-sec-mtls-tokens
- `security-rbac-vs-abac` — covered by hi-sdx-sec-rbac-abac
- `security-secrets-handling` — covered by hi-sdx-sec-secrets-handling
- `security-secrets-rotation-live` — covered by hi-sdx-sec-secrets-rotation

## storage.encoding
- `storage-avro-evolution-defaults` — covered by hi-sdx-avro-default-rule
- `storage-avro-schema-resolution` — covered by hi-sdx-avro-default-rule
- `storage-dataflow-modes` — covered by hi-sdx-dataflow-who-reads
- `storage-encoding-compat-directions` — covered by hi-sdx-compat-both-directions
- `storage-json-contract-pitfalls` — covered by hi-sdx-json-contract-pitfalls
- `storage-language-serialization-trap` — migrated to hi-sdx-enc-language-serialization-trap
- `storage-protobuf-tag-rules` — covered by hi-sdx-protobuf-tag-rules
- `storage-rolling-upgrade-compat` — covered by hi-sdx-compat-both-directions
- `storage-unknown-field-roundtrip` — covered by hi-sdx-unknown-field-loss

## storage.internals.btree
- `storage-btree-branching-depth` — covered by hi-c-sd-db-indexing-b02-btree-height
- `storage-btree-clustered-vs-heap` — covered by hi-sdx-clustered-vs-heap
- `storage-btree-latches` — covered by hi-sdx-latch-vs-immutable
- `storage-btree-page-split` — covered by hi-c-sd-db-indexing-b02-btree-height
- `storage-btree-wal-recovery` — migrated to hi-sdx-eng-btree-wal-torn-page

## storage.internals.lsm
- `storage-bloom-filter-properties` — covered by hi-c-sd-db-indexing-n08-lsm-read（最近邻，相似度低，以叶级对照为准）
- `storage-compaction-strategies` — covered by hi-sdx-compaction-strategies
- `storage-lsm-range-scan` — covered by hi-sdx-lsm-range-scan
- `storage-lsm-read-path` — covered by hi-c-sd-db-indexing-n08-lsm-read
- `storage-lsm-write-path` — covered by hi-c-sd-db-indexing-n07-lsm-how
- `storage-sstable-structure` — migrated to hi-sdx-eng-sstable-sorted-value

## storage.internals.tradeoffs
- `storage-amplification-triangle` — migrated to hi-sdx-eng-amplification-triangle
- `storage-btree-single-copy-locking` — covered by hi-sdx-latch-vs-immutable
- `storage-btree-vs-lsm` — covered by bagu-lsm-vs-btree-1-write-read-tradeoff
- `storage-compaction-interference` — covered by hi-sdx-compaction-debt-stall
- `storage-inmemory-advantage` — migrated to hi-sdx-eng-inmemory-advantage

## storage.nosql
- `storage-document-locality-cost` — migrated to hi-sdx-nosql-document-locality-cost
- `storage-document-to-graph-signal` — covered by hi-sdx-graph-fit
- `storage-document-vs-relational` — covered by hi-c-sd-data-modeling-x05-document-mismatch（最近邻，相似度低，以叶级对照为准）
- `storage-graph-db-fit` — covered by hi-sdx-graph-fit
- `storage-keyvalue-fit` — migrated to hi-sdx-nosql-key-value-fit
- `storage-schema-on-read` — covered by hi-sdx-schema-on-read
- `storage-secondary-index-partitioning` — covered by hi-sd-data-modeling-4-start-requirements（最近邻，相似度低，以叶级对照为准）
- `storage-tombstone-deletes` — covered by hi-sd-data-modeling-8-sharding-key（最近邻，相似度低，以叶级对照为准）
- `storage-wide-column-modeling` — covered by hi-sd-data-modeling-3-other-models（最近邻，相似度低，以叶级对照为准）

## storage.object
- `storage-compute-separation` — migrated to hi-sdx-obj-compute-storage-separation
- `storage-multipart-ranged-io` — covered by hi-c-sd-large-blobs-n05-resumable-uploads
- `storage-object-vs-filesystem` — migrated to hi-sdx-obj-vs-filesystem
- `storage-s3-conditional-writes` — covered by hi-sdx-s3-conditional-write
- `storage-s3-numbers` — covered by hi-c-sd-large-blobs-n01-problem（最近邻，相似度低，以叶级对照为准）
- `storage-small-objects-cost` — covered by hi-sdx-small-objects-cost

## storage.record-modeling
- `storage-record-discriminator-column` — covered by hi-sdx-single-vs-per-kind-table
- `storage-sparse-attributes` — covered by hi-sdx-sparse-attributes
- `storage-vocabulary-collision` — migrated to hi-sdx-nosql-vocabulary-collision

## storage.relational.indexing
- `storage-covering-index` — covered by hi-c-sd-db-indexing-n16-covering
- `storage-hash-index-limits` — covered by hi-c-sd-db-indexing-n09-hash
- `storage-index-leftmost-prefix` — covered by hi-c-sd-db-indexing-x02-composite-order
- `storage-index-selectivity` — covered by hi-c-sd-db-indexing-b03-py-index-miss
- `storage-index-write-cost` — covered by hi-c-sd-db-indexing-x04-too-many-indexes
- `storage-multicolumn-vs-bitmap-and` — covered by hi-sdx-bitmap-and-vs-composite
- `storage-partial-expression-index` — covered by hi-c-sd-db-indexing-b03-py-index-miss

## storage.relational.operations
- `storage-connection-pooling` — covered by hi-c-sd-postgres-b02-pooling
- `storage-mvcc-vacuum` — covered by hi-c-sd-postgres-b01-mvcc-vacuum
- `storage-normalization-tradeoff` — covered by hi-c-sd-postgres-n25-relational（最近邻，相似度低，以叶级对照为准）
- `storage-online-migration-four-phase` — migrated to hi-sdx-mig-four-phase-vs-one-shot
- `storage-online-migration-vs-one-shot` — migrated to hi-sdx-mig-four-phase-vs-one-shot
- `storage-replica-lag-ops` — covered by hi-sdx-pg-replica-lag-measure
- `storage-scaling-ladder` — migrated to hi-sdx-mig-single-db-scaling-ladder

## storage.search
- `storage-inverted-index` — covered by hi-c-sd-elasticsearch-n09-sort
- `storage-search-deep-pagination` — covered by hi-c-sd-elasticsearch-b02-distributed-search
- `storage-search-not-sot` — migrated to hi-sdx-es-not-system-of-record
- `storage-search-nrt-refresh` — covered by hi-c-sd-elasticsearch-b01-nrt-refresh
- `storage-search-segments` — covered by hi-c-sd-elasticsearch-n14-segments
- `storage-search-sync` — covered by hi-c-sd-elasticsearch-x02-sync-design（最近邻，相似度低，以叶级对照为准）

## traffic.gateways
- `traffic-bff-pattern` — covered by hi-c-sd-api-gateway-b03-gateway-vs-mesh-bff
- `traffic-gateway-buffering` — covered by hi-sdx-proxy-buffering
- `traffic-gateway-centralizes` — covered by hi-ov-api-gateway-1-map（最近邻，相似度低，以叶级对照为准）
- `traffic-gateway-risks` — migrated to hi-sdx-gw-single-point-risks
- `traffic-reverse-proxy-vs-gateway` — migrated to hi-sdx-gw-vs-reverse-proxy
- `traffic-timeout-budget-propagation` — covered by hi-c-sd-api-gateway-b01-timeouts-retries（最近邻，相似度低，以叶级对照为准）

## traffic.load-balancing
- `traffic-bounded-load-consistent-hashing` — covered by hi-c-sd-networking-essentials-n18-dedicated-l4（最近邻，相似度低，以叶级对照为准）
- `traffic-http2-connection-pinning` — covered by hi-c-sd-networking-essentials-n18-dedicated-l4
- `traffic-l4-vs-l7` — covered by hi-c-sd-networking-essentials-n19-l7
- `traffic-lb-algorithm-choice` — covered by hi-c-sd-networking-essentials-n20-lb-algorithms（最近邻，相似度低，以叶级对照为准）
- `traffic-lb-health-and-ha` — covered by hi-sdx-lb-health-panic
- `traffic-request-hedging` — covered by hi-sdx-request-hedging

## traffic.rate-limiting
- `traffic-critical-capacity-reservation` — covered by hi-sdx-reserved-capacity
- `traffic-distributed-rate-limiting` — covered by bagu-distributed-limit-1-redis-lua-quota（最近邻，相似度低，以叶级对照为准）
- `traffic-rate-limit-key-choice` — covered by hi-c-sd-distributed-rate-limiter-n05-client-identity (限流键、CGNAT 误伤)
- `traffic-rate-limiting-vs-load-shedding` — covered by hi-sdx-rate-limit-vs-shed
- `traffic-rate-vs-concurrency-limiter` — covered by hi-c-sd-distributed-rate-limiter-n07-token-bucket（最近邻，相似度低，以叶级对照为准）
- `traffic-shedding-response` — covered by hi-pt-distributed-rate-limiter-10-multi-rule（最近邻，相似度低，以叶级对照为准）
- `traffic-sliding-window-counter` — covered by hi-c-sd-distributed-rate-limiter-n06-window-algorithms
- `traffic-token-bucket-vs-sliding-window` — covered by bagu-rate-limit-algorithms-1-four-algorithms
