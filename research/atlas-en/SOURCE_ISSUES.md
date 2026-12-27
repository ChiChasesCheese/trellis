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
