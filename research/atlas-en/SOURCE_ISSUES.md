# Slips in the Chinese that translators noticed

Reported from the translator's own knowledge and **not checked**. Check, mend the card, then redo its English (the hash asks for it).

## kafka (2026-12-27)

| card | what looks wrong |
|---|---|
| kafka-streams-groupbykey-noop-when-key-unchanged | `map` sets a new key, yet it says no repartition |
| kafka-admin-force-move-controller | `/admin/controller` should be `/controller` (as in kafka-internals-controller-election) |
| kafka-internals-delete-and-compact-combo | the value is `compact,delete`, not `delete.and.compact` |
| kafka-connect-smt-error-tolerance-dlq | the key is `errors.tolerance` |
| kafka-eos-transactions-atomic-multipartition-write | the topic is `__consumer_offsets` |
| kafka-eos-transactions-isolation-level-tradeoff | 15 min is the broker's maximum; the producer's default is 1 min |
| kafka-core-offset-not-strictly-sequential | says "not strictly increasing", means "not consecutive" |
| kafka-monitoring-outbound-vs-inbound-bytes | N-1 or N times: muddled |
| kafka-internals-active-segment-retention | deletion comes about a day after the segment closes, not at closing |
| kafka-producer-callback-ordering-and-blocking | callbacks run on the producer's I/O thread, not a "main" thread |
| kafka-mirrormaker-deploy-near-target-remote-consume | "lost" is too strong when offsets were not committed |
| kafka-admin-offset-export-import-dry-run | leaves out `--export` |
| kafka-producer-linger-ms-latency-throughput | the default is 5 since 4.0 |
| kafka-consumer-session-timeout-heartbeat-interval-ratio | the default is 45 s since 3.0 |
| kafka-reliability-follower-isr-three-conditions | 6 s / 10 s, while kafka-reliability-lag-timeouts-tuning says 18 s / 30 s |
| kafka-streams-exactly-once-config | now `exactly_once_v2` |
| the ZooKeeper cards | 4.0 removed ZooKeeper |

## names and summaries (2026-12-27)

| node | what looks wrong or unclear |
|---|---|
| under-the-hood `compose.go-sync-map` | contradicts itself: the old version the default up to 1.25, yet HashTrieMap the default since 1.24 |
| python `memory.cyclic-gc` | says incremental GC arrived in 3.12; probably later |
| python `concurrency`, `concurrency.free-threading`, pl `concurrency.gil` | "experimental in 3.13" may be out of date |
| pl `types.inference` | calls Rust's inference global; it is local to a function |
| psych `judge.prospect.hyperbolic-risk` | the id does not match the content (ambiguity aversion) |
| ai-industry `t05.compute-constraints` | unclear what a "steeper" cost curve means |
| sysdesign `sd.in-a-hurry.problem-breakdowns` | the title covers all breakdowns, the summary only Bitly |
| sysdesign `a.mysql.redo-undo-binlog` | names three logs, then says "the two" agree |
| sysdesign `sd.in-the-wild.meta-zgateway-zippydb` | 百万客户端, while the source's title says "Millions" |
| k8s `p5.t02.recreate-rollout-strategies` | "only the first two", without listing them |

## llm-inference and ml-system-design cards (2026-12-27; only the rows marked "checked" are)

| card | what looks wrong or unclear |
|---|---|
| `li-basics-language-model-logits-softmax` | **checked, wrong**: e⁸⁰ ≈ 5.5×10³⁴ fits in FP32; overflow starts near e⁸⁹ |
| `li-ml-classification-metrics-roc-auc` | 真阳性 / 真阴性 used where actual positives / negatives is meant |
| `li-metrics-perf-gates-noise-and-thresholds` | "warn" and "block" have the same threshold |
| `li-serving-parallelism-spoken-parallelism, li-accelerators-why-fast-spoken-why-fast` | "tens of KB" a token between stages; the pipeline card computes 16 KB |
| `li-accelerators-roofline-gemm-intensity` | **checked, wrong**: 8,192² is 67.1M weights, 134 MB at 2 bytes, not 134M and 268 MB |
| `li-accelerators-gpu-gpu-hierarchy` | SRAM "80 MB", while its own table adds up to about 117 |
| `li-numerics-accuracy-validation-kl-top1-code` | "0.849 对 0.835" does not say which one is FP8 |
| `msd-agents-code-review-interview` | dedup by delivery id; the intake card says (PR, head sha) |
| `msd-agents-investigation-loop` | text: "first and last time"; the code returns only the first |
| `msd-agents-investigation-scale` | 600 tokens a step, about 15,000 elsewhere |
| `msd-agents-multi-surface-adapters` | 「除 --yes 外不弹交互提问」 is ambiguous |
| `msd-framework-levels-staff-cost` | "average load is half the peak" is never used; 24 GPUs is 17 ÷ 0.7 |
| `msd-data-sampling-imbalance-calibration` | says each dropped negative stands for 10; it is each kept one |
| `msd-training-fine-tuning-spoken` | LoRA "a few thousandths" of the parameters; the LoRA card computes 0.06% |
| `msd-evaluation-online-ab-spoken` | minimum effect 1%, but the 760,000 is for 2%; reads "not significant" as "below 1%" |
| `msd-serving-compression-three-methods, -pruning` | cutting 25% of the width saves about 25% of the weights; about 44% if both sides of the matrix shrink |
| `msd-serving-compression-spoken` | half the weights doubles concurrency: leaves out the KV cache |
| `msd-mlops-monitoring-spoken` | early-warning layers differ from -four-layers |
| `msd-llm-platform-inference-service-admission` | 429 in the summary, 503 in the body |
| `msd-llm-platform-model-release-gates` | regression when the lower bound is under the threshold; -eval-platform-scoring-compare wants the whole interval under it |
| `msd-llm-platform-eval-platform-agent-interview` | the gate "stops −10 points"; by the rule in agent-ci-gate it takes about −19 |
| `msd-llm-platform-multi-region-capacity-cross-region-release` | sessions stick to a region; -global-routing rejects that |
| `msd-llm-platform-observability-testing` | a 20× burn cannot trip the 1 h window in 5 minutes after normal traffic (about 43 needed) |
| `msd-classic-ad-click-features-models` | **checked, wrong**: 100M × 16–64 dimensions at 4 bytes is 6–26 GB, not tens to hundreds |
| `msd-classic-expert-matching-overview` | **checked, wrong**: "below 1%" shown with 10,000 of 500,000, which is 2% |
