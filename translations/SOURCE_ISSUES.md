# Slips in the Chinese that translators noticed

A translator reads every card closely and reports what looks wrong; the report is only a suspicion. Add rows here, check them
against primary sources, mend the card, then redo its English (the hash asks for it).

| card or node | what looks wrong | reported |
|---|---|---|
| `lct-analyze-user-website-visit-pattern` | visits a,b,a,b give four different triples, nothing is counted twice; a,b,b,b would show the repeat | 2026-12-27 |
| `lct-minimum-absolute-difference-between-elements-with-constraint` | the example [5,3,2,10,15], x=1 doesn't show the pitfall: 3 is the successor of 2, so checking successors alone gives 1 too | 2026-12-27 |
| `lct-find-pivot-index` | says O(1) space but the code builds a prefix list, O(n) | 2026-12-27 |
| `lct-make-sum-divisible-by-p` | the "empty segment" pitfall is false: need == 0 returns early, else storing first is harmless | 2026-12-27 |
| `lct-learn-data-structures-1-5` | without a reset after add(0) getProduct meets 0 // 0, not a non-zero value | 2026-12-27 |
| `lct-my-calendar-iii` | ends before starts at the same moment is right for [start, end); the card calls it the error | 2026-12-27 |
| `lct-find-the-highest-altitude` | wording of gain[i]: it is the change from point i to i+1 | 2026-12-27 |
| `aid-pr-open-by-agent` | the line "一个 PR 混多件事…" has lost its label (probably 常见错法): mistakes read as advice | 2026-12-27 |
| `aid-sdd-urgent-bug` | "30-60-30 的一小时" does not fit the drawing (10 / 30–40 / 10–20 minutes) nor add up to an hour | 2026-12-27 |
| `aid-skills-activation` | says a wrongly injected skill only costs tokens and changes no behaviour; aid-skills-routing says the body is instructions the agent follows | 2026-12-27 |
| `aid-ctxfile-prune` | "六行剩两行", but line 6 is marked 改, not deleted | 2026-12-27 |
| `aid-sdd-vibe-five-traps` | scores 12 questions, shows 7 | 2026-12-27 |
| `aid-sdd-task-skeleton` | task 3 returns an empty list on failure, the defect that aid-sdd-adr-collect-result mends; not marked as superseded | 2026-12-27 |
| `hi-c-sd-core-concepts-n02-networking` | gives about 80 ms as the one-way fiber lower bound New York–London; about 28 ms one way, 56 ms round trip, as hi-c-sd-networking-essentials-n21-latency says | 2026-12-27 |
| `bagu-tcp-handshake-3-handshake-loss` | SYN retransmission "doubling each time, gives up after about two minutes": since Linux 6.5 tcp_syn_linear_timeouts (4) makes the first retries 1 s apart, about 67 s in all | 2026-12-27 |
| `bagu-tcp-handshake-4-four-way` | the note says the passive side can still send "between ① FIN and ② ACK"; it is after ② | 2026-12-27 |
| `lct-design-circular-deque` | pitfall: without % k, front - 1 "writes to a wrong position beyond the end"; in Python a[-1] is the right cell, the fault is an IndexError once front goes below -k | 2026-12-27 |
| `lct-valid-number` | the state diagram has no path for `.5` (start or sign to point) or `4.e5` (point to e), though text and regex accept both | 2026-12-27 |
| `bagu-db-consistency-4-double-delete` | the basic answer puts the first delete after the database update; diagram, 讲明白 and example put it before | 2026-12-27 |
| `hi-sd-data-modeling-8-sharding-key` | "近期数据读多，但写入分散" as the reason time ranges suit archiving conflicts with the sentence before: all writes land in the newest range | 2026-12-27 |
| `hi-c-sd-data-modeling-b01-mvcc-isolation` | calls it a lost update yet stock becomes -1; a lost update leaves 0 with two sold, -1 comes from two relative decrements | 2026-12-27 |
| `lct-learn-data-structures-our-hashing` | the pitfall "字母异位词不比长度" uses s="a", t="ab", which returns false correctly; should be s="ab", t="a" | 2026-12-27 |
| `lct-redundant-connection` | the picture shows fa[2]=3, root 3; the code attaches the smaller set to the larger: fa[3]=2, root 2 | 2026-12-27 |
| `lct-learn-data-structures-6-2` | LC 440 pitfall says cut off with min(n, hi); lct-k-th-smallest-in-lexicographical-order calls that the bug and uses min(n + 1, hi) | 2026-12-27 |
| `lct-range-sum-query-mutable` | picture says 改下标 3（树状数组里是 3）; with the 0-based update index 3 is tree position 4, the path 3→4→8 belongs to index 2 | 2026-12-27 |
| `lct-redundant-connection-ii` | last follow-up says O(n) 次检查 with two candidates; it is at most two checks of O(n) each | 2026-12-27 |
| `hi-sd-sharding-6-cross-shard-ops` | says calls and latency are both 64 times; the queries fan out in parallel, latency is that of the slowest shard (hi-c-sd-sharding-x04-cross-shard-decide) | 2026-12-27 |
| `hi-sdx-repl-siblings` | merging sibling counters by maximum loses concurrent increments; maximum is per replica, then summed (G-counter) | 2026-12-27 |
| `hi-sdx-sec-passkeys-phishing` | "the private key never leaves the device" is not so for synced passkeys, which hi-sdx-sec-webauthn mentions | 2026-12-27 |
| `hi-c-sd-cap-theorem-x03-ap-conflict` | 版本向量 and vector clock are treated as one thing (minor) | 2026-12-27 |
| `lct-count-good-nodes-in-binary-tree` | with the card's code (mx = root.val) `>` on [3,3,null,4,2] gives 1, not 2; 2 only if mx starts at -inf | 2026-12-27 |
| `lct-learn-list-tree-backtracking-1-10` | says remove(x) and push_front(x) each change four pointers; remove changes two | 2026-12-27 |
| `lct-learn-list-tree-backtracking-1-8` | says CPython's x_add allocates an extra digit only when the highest may carry; probably always size_a + 1, then normalizes (check the source) | 2026-12-27 |
| `lct-learn-list-tree-backtracking-1-6` | c is two things in one card: meeting point to entry in the drawing, cycle length in the key points | 2026-12-27 |
| `bagu-timeout-1-layered-deadline` | the drawing has text-anchor="acc" and "dim", which are not valid values | 2026-12-27 |
| `bagu-websocket-push-4-million-conn` | one restarted gateway drops 200,000 viewers, but each gateway holds about 50,000 connections | 2026-12-27 |
| `bagu-degrade-1-tiers-switch` | the drawing says degrade from the bottom tier (最下面一级), the caption from the top down, with ordering and payment at the bottom | 2026-12-27 |
| `bagu-spike-10x-4-scale-limits` | 2600 connections against a limit of 1000 is 2.6 times the limit, not 超了 2.6 倍 | 2026-12-27 |
| `hi-c-sd-dealing-with-contention-x10-isolation-misconception` | lost updates under repeatable read: true of MySQL, but PostgreSQL detects them and returns 40001, as -b04-snapshot-isolation and hi-sdx-cont-rr-dialects say | 2026-12-27 |
| `hi-c-sd-multi-step-processes-b05-airflow-rerunnable-task` | "logical date = data_interval_start" holds only for data-interval timetables; Airflow 3's plain cron defaults to a trigger timetable (check the docs) | 2026-12-27 |
| `lct-two-sum-iv-input-is-a-bst` | pitfall 1 says a node matches itself when 2k = val; should be k = 2·val | 2026-12-27 |
| `lct-largest-bst-subtree` | pitfall 2 says without (-inf, inf) an ancestor is judged valid; the code also checks lok and rok, so it is not | 2026-12-27 |
| `lct-smallest-subtree-with-all-the-deepest-nodes` | pitfall 3 says an empty depth of -1 or 1 breaks the comparison; any constant used consistently works | 2026-12-27 |
| `lct-find-bottom-left-tree-value` | pitfall 2 is headed "the deepest leaf", its reason is about left children | 2026-12-27 |
| `lct-learn-list-tree-backtracking-2-15` | says names may hold any character without delimiter, but the code splits on spaces and parses ints | 2026-12-27 |
| `lct-serialize-and-deserialize-n-ary-tree` | pitfall 2 says next(tokens); the variable is `it` | 2026-12-27 |
| `hi-c-sd-long-running-tasks-y06-process-vs-task` | the answer ends with a bare 数字 heading and nothing under it | 2026-12-27 |
| `hi-ov-large-blobs-2-options` | 签名不能限制 HTTP 动词和头 reads as a fact; it is a precondition (the signed URL must not restrict the verbs and headers needed), as n13 and x10 say | 2026-12-27 |
| `hi-sdx-obj-compute-storage-separation, hi-sdx-obj-vs-filesystem` | object storage's first byte as 十几毫秒; y06-throughput and hi-sdx-small-objects-cost say 100–200 ms | 2026-12-27 |
| `hi-c-sd-long-running-tasks-x03-queue-pick` | says Kafka has no per-message retry; share groups (4.2) have it, so "ordinary consumer groups" | 2026-12-27 |
| `hi-c-sd-scaling-reads-b03-xfetch` | "only one or two requests trigger first" does not hold for a hot key at thousands of requests a second with the card's own 14% | 2026-12-27 |
| `lct-longest-substring-with-at-most-two-distinct-characters` | without deleting the key "eceba" is said to give 2; the card's code raises IndexError | 2026-12-27 |
| `lct-count-complete-subarrays-in-an-array` | without deleting the key [1,3,1,2,2] is said to give 10; the code raises IndexError | 2026-12-27 |
| `lct-expression-add-operators` | the follow-up says drop `expr`; the variable is `path` | 2026-12-27 |
| `lct-count-the-number-of-good-subarrays` | the second pitfall's heading (先减计数再减对数) states the correct order, not the mistake | 2026-12-27 |
| `bagu-encodings-1-object-encoding` | says List is always a quicklist; since Redis 7.2 a small list is a plain listpack (check the docs) | 2026-12-27 |
| `bagu-expire-eviction-3-evict-policy` | says 7 policies besides noeviction; Redis 8.6 may have added allkeys-lrm and volatile-lrm (check the docs) | 2026-12-27 |
| `bagu-ha-overview-3-sentinel, bagu-sentinel-failover-1-sentinel-split-brain` | say the leader needs a majority, "not the quorum"; it needs the larger of the two | 2026-12-27 |
| `bagu-ordering-3-producer-retry` | idempotence on with max.in.flight above 5: with idempotence set explicitly the Java client refuses the configuration | 2026-12-27 |
| `bagu-kafka-architecture-4-hw` | high watermark is the minimum LEO of the ISR replicas, not of "the replicas" | 2026-12-27 |
| `bagu-kafka-architecture-3-isr, bagu-partition-count-1-how-many` | the same passage (ELR; Pulsar 5.0) appears twice in the card | 2026-12-27 |
| `bagu-phantom-read-1-phantom-rr` | says an RR snapshot is from 事务开始时 (twice); it is created at the first snapshot read, as bagu-mvcc-4-rc-rr-view says | 2026-12-27 |
| `bagu-replication-lag-1-lag-read-your-write` | advises binlog_transaction_dependency_tracking = WRITESET; the variable was probably removed in MySQL 8.4 (check the docs) | 2026-12-27 |
| `hi-c-sd-elasticsearch-n10-pagination, hi-c-sd-elasticsearch-x03-deep-page` | _id as the search_after tiebreaker; the docs discourage sorting on _id, use PIT's _shard_doc or a unique keyword field (check the docs) | 2026-12-27 |
| `bagu-bplus-tree-4-auto-inc, bagu-gap-deadlock-6-avoid, bagu-leftmost-index-failure-1-leftmost` | the same thing is said twice in the card (UUIDv7; insert directly; skip scan) | 2026-12-27 |
| `lct-rotate-array` | the rotate-left follow-up says to split at k; the code already does, rotating left needs n - k | 2026-12-27 |
| `lct-learn-dp-2-2` | says health 不能掉到 0 以下; in LC 174 it must stay at least 1, as the card's code says | 2026-12-27 |
| `lct-count-negative-numbers-in-a-sorted-matrix` | the drawing gives j as 3, 3, 2, 0 (first negative column); the code's j is the last non-negative one: 2, 2, 1, -1 | 2026-12-27 |
| `lct-learn-sliding-window-4-1, lct-learn-dp-1-2` | a stray 的 in "LC 1570：的稀疏向量" and "LC 213：的位置围成一圈" | 2026-12-27 |
| `hi-c-sd-cassandra-x09-ring-math` | a new vnode takes its range from the next node clockwise (the successor); the text calls those nodes 前驱 | 2026-12-27 |
| `hi-sdx-zk-multi-region` | "with two regions a cut makes the ensemble unwritable" holds only for an even split; with 3+2 the side with 3 still writes | 2026-12-27 |
| `hi-c-sd-zookeeper-n07-watches` | a watch on /chat-app/users does not fire when a child's data changes; needs a watch per child or a persistent recursive one (3.6+) | 2026-12-27 |
| `hi-c-sd-zookeeper-x08-choose-tool, hi-c-sd-zookeeper-n18-modern-usage, hi-ov-zookeeper-1-map` | ClickHouse no longer needs ZooKeeper: ClickHouse Keeper replaces it (check the docs) | 2026-12-27 |
| `hi-c-sd-flink-b01-backends-modern` | "only two state backends left"; Flink 2.x adds ForSt (check the docs) | 2026-12-27 |
| `hi-c-sd-flink-n07-watermarks` | 2026 highlight: fast partitions do not push the operator watermark ahead (it is the minimum over inputs); state grows because their data is buffered | 2026-12-27 |
| `hi-c-sd-change-data-capture-b05-other-databases` | says MongoDB has no WAL; WiredTiger has a journal, change streams use the oplog | 2026-12-27 |
| `lct-minimum-ascii-delete-sum-for-two-strings` | second follow-up: if only s1 may be deleted from, s2 must itself be a subsequence of s1, else no answer; "the same table" is loose | 2026-12-27 |
| `lct-allocate-mailboxes` | last follow-up says a monotone split point gives O(k·n); divide and conquer gives O(k·n log n), O(k·n) needs SMAWK | 2026-12-27 |
| `lct-extra-characters-in-a-string` | first pitfall's only example (leetcode / leet + code) is one where greedy works | 2026-12-27 |
| `hi-sdx-url-scale-evolution` | calls 5,800 QPS the redirect peak; hi-pt-url-shortener-design-1-scale and hi-sdx-url-async-clicks call it the average, with a peak near 60,000 | 2026-12-27 |
| `hi-ov-dropbox-1-map` | 50 GB in 5 MiB parts exceeds 10,000 parts only for 50 GiB (10,240); 50 GB is about 9,537 (minor) | 2026-12-27 |
| `hi-sdx-fu-ticket-hold-vs-decrement` | the question spreads 1 million buyers over a minute, the answer divides by 10 seconds without saying why | 2026-12-27 |
| `hi-ans-fb-news-feed-04-hybrid` | the threshold steps are numbered 1, 2, 4; step 3 is missing | 2026-12-27 |
| `lct-minimum-score-triangulation-of-polygon` | says nothing faster than O(n^3) is known; Hu–Shing solves this form in O(n log n) | 2026-12-27 |
| `lct-maximum-length-of-subarray-with-positive-product` | ③ says 四个数组压成两个变量, but ② has two arrays, pos and neg | 2026-12-27 |
| `lct-maximize-score-after-n-operations` | says passing the operation number doubles the states; mask determines it, so it is only redundant | 2026-12-27 |
| `lct-learn-dp-8-1, lct-longest-palindromic-subsequence, lct-valid-palindrome-iii, lct-minimum-insertion-steps-to-make-a-string-palindrome` | ③ calls f[i+1][j-1] 左上角; the picture has it at the lower left (the English says "diagonal cell") | 2026-12-27 |
| `hi-sdx-fu-chat-sync-vs-async-fanout` | the limit is about 40 targets, yet the switch point is "lower, on the order of a hundred" | 2026-12-27 |
| `hi-sdx-fu-chat-group-storage-model` | "about 8 times" leaves out the one stored body (2.25 billion × 200 B ≈ 450 GB/day); with it the saving is about 4 times | 2026-12-27 |
| `hi-ans-distributed-rate-limiter-04-scale-hot, hi-ans-distributed-rate-limiter-05-failure-region` | a 故障。 heading with nothing under it | 2026-12-27 |
| `hi-qb-top-k-counts, hi-pt-top-k-counts-2-first-questions` | 滚动窗口 means sliding here (against 对齐窗口), tumbling elsewhere | 2026-12-27 |
| `hi-c-sd-payment-system-n02-requirements` | 顾客不用商户自建支付基础设施 is garbled | 2026-12-27 |
| `hi-c-sd-uber-n08-location-problem, hi-sd-uber-4-location-store, hi-c-sd-uber-b01-cost-shards, hi-mock-uber-03, hi-mock-uber-08, hi-c-sd-uber-n01` | DynamoDB on-demand writes at $1.25 per million: about $0.625 since November 2024, so the daily costs halve (check the price page) | 2026-12-27 |
| `hi-c-sd-payment-system-b04-token-vault` | a token has no relation to the card number "or uses format-preserving encryption": FPE output is derived from the card number with a key | 2026-12-27 |
| `hi-pt-payment-batch-processing-4-unknown-timeout` | tells the merchant "failed, please retry" on an unknown timeout, against its own title and hi-c-sd-payment-system-x03 | 2026-12-27 |
| `hi-sdx-fu-flash-redis-vs-db-roles` | 100,000/s is "approaching" the database ceiling, given as a few thousand/s | 2026-12-27 |
| `lct-maximum-number-of-operations-to-move-ones-to-the-end` | second pitfall and follow-up say move the right-hand 1s first; it is left first: on 1010 left first gives 3 (the maximum), right first 2 | 2026-12-27 |
| `lct-minimum-deletions-to-make-character-frequencies-unique` | second pitfall and first follow-up say going from large to small saves deletions; the order makes no difference (50,000 random cases) | 2026-12-27 |
| `lct-non-decreasing-array` | second pitfall says adjacent descents may be fixed by one change; two descents never can. Counting is not enough because one descent may be unfixable, e.g. [3,4,2,3] | 2026-12-27 |
| `hi-c-sd-ad-click-aggregator-n01-whole-answer` | 在线外 should be 范围外 (the English is right) | 2026-12-27 |
| `hi-ans-job-scheduler-03-dispatch` | recovery resends Runs ENQUEUED over 60 s, but DelaySeconds keeps them so for up to 5 min; measure from scheduled_for | 2026-12-27 |
| `hi-ans-job-scheduler-05-run-states-retry` | the table says the max-th claim fails, the steps say the (max+1)-th | 2026-12-27 |
| `hi-c-sd-job-scheduler-n06-monitoring` | calls storing user_id in the base table worse than a GSI, but that GSI needs user_id on the items | 2026-12-27 |
| `hi-sdx-fu-job-scheduler-lazy-expansion` | garbled 补到 K把下一批 | 2026-12-27 |
| `hi-qb-notification-system-scale, hi-pt-notification-system-scale-6-at-least-once-dedup` | SET NX before sending, yet "crash after send, before claim" duplicates; that order cannot happen, the real risk is loss, as n14 says | 2026-12-27 |
| `bagu-link-web-crawler-restricted-communication-1-map` | Bloom filter, "rather miss a page", contradicts the hard requirement to download everything | 2026-12-27 |
| `hi-qb-web-crawler-design, hi-pt-web-crawler-design-12-single-site-limit` | 31 against 32 years (31.7); a stray "，。" after 查询参数个数上限 in the first | 2026-12-27 |
| `lct-wiggle-sort-ii` | last follow-up: equal numbers end up 最多相隔一个位置, 不会相邻; reversing the halves puts them far apart | 2026-12-27 |
| `lct-learn-grid-1` | first pitfall: [[1,0,1]] 应得 2 is LC 200's island count; the card's code is max_area (LC 695), right answer 1. Name the problem | 2026-12-27 |
| `lct-broken-calculator` | second pitfall: the loop does not 一直加 1, it alternates +1 and ÷2 (1→2→1) | 2026-12-27 |
| `lct-points-that-intersect-with-cars` | follow-up: code span `start +1` should be `start` 处 `+1` | 2026-12-27 |
| `hi-pt-metrics-monitoring-alerts-2-capacity` | 1M points/s is 86.4 billion a day, not 8.64 billion (86.4 亿); storage is ten times too small: about 130GB a day, 2TB for 15 days, 6TB with three replicas | 2026-12-27 |
| `hi-ans-metrics-monitoring-06-cardinality` | the step list jumps from 4 to 6 | 2026-12-27 |
| `hi-c-sd-metrics-monitoring-x08-alert-state-machine` | for: 3m with 1-minute evaluation fires at minute 7, not at the third evaluation at minute 6 (check, minor) | 2026-12-27 |
| `hi-c-sd-leetcode-n05-code-execution-options` | 提交量波动不大 contradicts the contest spikes of n10 and n11 | 2026-12-27 |
| `lct-candy-crush` | space given as O(mn); the code marks in place, O(1) extra | 2026-12-27 |
| `lct-keys-and-rooms` | the picture text is backwards: a room can't be opened when none of its keys are in reachable rooms | 2026-12-27 |
| `lct-learn-graph-3-1` | LC 1631's key given as the maximum height on the path; that is LC 778, 1631 uses the maximum adjacent difference | 2026-12-27 |
| `lct-detonate-the-maximum-bombs` | says reachable sets in a directed graph don't contain one another; if i reaches j, i's contains j's | 2026-12-27 |
| `lct-minimum-jumps-to-reach-home` | "past max(x, largest forbidden) another forward jump can't come back": one backward jump is still allowed, so the reason for the bound is wrong | 2026-12-27 |
| `lct-all-paths-from-source-lead-to-destination` | "meeting any visited vertex in an undirected graph is a cycle": the parent must be excluded | 2026-12-27 |
| `hi-qb-key-value-store, hi-pt-key-value-store-8-big-value` | 2 GB in 8 MB chunks is 250 blocks in one and 256 in the other | 2026-12-27 |
| `hi-qb-online-chess-platform, hi-pt-online-chess-platform-11-leaderboard` | a leaderboard of 100 million users takes "a few GB" in one and about 10 GB in the other; at 100 B each 10 GB is right | 2026-12-27 |
| `hi-c-sd-online-auction-x05-push-vs-poll-cost` | 50,000 merged pushes/s "even fewer than polling", but the card's own polling figure is about 16,700/s | 2026-12-27 |
| `hi-sdx-fu-auction-soft-close-cap` | 20 windows × 60 s ≈ 1200 s is wrong: each bid resets the countdown early; expected (e³ − 1) ÷ 0.05 ≈ 382 s, about 6 minutes | 2026-12-27 |
| `hi-c-sd-instagram-x09-key-design, hi-c-sd-instagram-x10-cursor` | a ZSET score is a double (53 exact bits): a 64-bit Snowflake ID loses precision, a 128-bit ULID can't be a score | 2026-12-27 |
| `hi-sdx-fu-dcache-slot-granularity` | with 16384 fixed slots a slot's share of the key space does not change, only the slots per node fall | 2026-12-27 |
| `hi-c-sd-yelp-n08-no-queue, hi-ov-yelp-1-map, hi-c-sd-yelp-x06-read-qps` | about 1 write/s (also n01, 3-when, x01) against 11.6/s | 2026-12-27 |
| `hi-c-sd-strava-x09-shard-key` | friends' activities are "on a few shards", then the list visits every friend's shard | 2026-12-27 |
| `bagu-link-instagram-1-map` | opens with 读多写多; the rest of the topic says read-heavy, write-light | 2026-12-27 |
| `hi-c-sd-camelcamelcamel-x07-chart-granularity` | 720 hourly points for 30 days, but the data has one point every 3 hours (240) | 2026-12-27 |
| `lct-minimum-time-to-complete-all-deliveries` | without the total check [1,3],[2,2] gives 5, not 6 (run); T - T//r1 - T//r2 + T//lcm counts hours when both are free, not at least one | 2026-12-27 |
| `lct-find-minimum-in-rotated-sorted-array-ii` | left += 1 on [1,3,3] gives 1 in the card's open-interval code; 3 needs the closed interval (run) | 2026-12-27 |
| `lct-closest-prime-numbers-in-range` | leaving 0 and 1 uncleared still gives [2,3]: the loop starts at 2 (run) | 2026-12-27 |
| `lct-prime-number-of-set-bits-in-binary-representation` | 10⁶ needs exactly 20 bits, not under 20 | 2026-12-27 |
| `lct-elimination-game` | the g(n) formula is wrong (n=2 gives 2, should be 1): the right side is f(n), g(n) = n + 1 - f(n) | 2026-12-27 |
| `lct-learn-math-7-10` | [1,1,5] behaves the same with > and >=, so it shows nothing | 2026-12-27 |
| `lct-learn-math-7-8` | k=3, [1,2,3] leaves no candidates, so >= returns [], not all three | 2026-12-27 |
| `lct-random-pick-index` | in the wrong order randrange(0) raises an error; not "never chosen" | 2026-12-27 |
| `lct-minimize-the-maximum-value-of-gcd-connected-array` | 公倍数 should be a number sharing a factor | 2026-12-27 |
| `lct-find-the-winner-of-an-array-game` | 最大值赢不了就是它不败 is garbled (the English says "the maximum never loses") | 2026-12-27 |
| `hi-pt-crowdfunding-share-purchase-10-fairness-lottery` | the title says 供大于求, the body means 供不应求 (demand far above supply) | 2026-12-27 |
| `hi-c-sd-google-docs-n13-dd-storage` | 数十亿篇 × 50KB = 50TB holds only for 1 billion documents | 2026-12-27 |
| `hi-pt-merchant-product-listings-5-bulk-pipeline, hi-qb-merchant-product-listings` | a 500-row slice is one Kafka message keyed by productId, but a slice holds many products, so one key can't keep per-product order | 2026-12-27 |
| `hi-pt-nearby-restaurants-app-5-open-now` | openNow from the time at the user's location; should use the restaurant's stored time zone | 2026-12-27 |
| `hi-sdx-sg-no-all-pairs` | 300⁴ ≈ 81 亿 is called 接近全体用户, but the question has 100 million users: far beyond all of them | 2026-12-27 |
| `hi-sdx-fu-calendar-10x-rsvp-sharding` | shards Attendee by event ID, yet says the per-user free/busy index goes "in the same direction"; contradicts hi-sdx-cal-rsvp-shard-key (by user) | 2026-12-27 |
| `hi-sdx-fu-obj-tombstone-compaction-gc` | 67 PB a year from 5 million deletes a day at 1.4x implies 26 MB objects; with the 256 KB of hi-sdx-s3-metadata-shards about 0.67 PB | 2026-12-27 |
| `hi-sdx-et-05-storage-retention` | 同分区同日到期 is wrong: the partition is toMonday(timestamp), its rows expire over a week | 2026-12-27 |
| `pay-landscape-money-vs-info-problem` | UPI under RTGS with no chargebacks; it credits at once but banks settle net in batches, and has a dispute process (check) | 2026-12-27 |
| `hi-sdx-et-02-sdk-ingest` | a 24-hour dedup window "covers" resends at next start; an app may be reopened days later | 2026-12-27 |
| `hi-sdx-tp-05-hermetic` | clearing on-chip memory before every shard seems to undo the "model already loaded" affinity of hi-sdx-tp-03-priority-scheduler (minor) | 2026-12-27 |
| `lct-largest-rectangle-in-histogram` | with the left[st.pop()] = i bug, [2,4] still gives 4, not 8 (run) | 2026-12-27 |
| `lct-count-submatrices-with-all-ones` | popping with > does not double count; same results (run) | 2026-12-27 |
| `lct-minimum-cost-tree-from-leaf-values` | < instead of <= gives the same results (run) | 2026-12-27 |
| `lct-final-prices-with-a-special-discount-in-a-shop` | in [10,1,1,6] the first 1 becomes 0, not the second | 2026-12-27 |
| `lct-learn-monotonic-stack-3` | with these boundaries arr[i] is the rightmost minimum, not the leftmost (check) | 2026-12-27 |
| `lct-shortest-palindrome` | "aaa…ab" is not an O(n²) case: the second prefix tried is already a palindrome | 2026-12-27 |
| `lct-learn-string-our-number-text` | with (4,"IV") before (5,"V") 4 is still IV; 5 and 8 break | 2026-12-27 |
| `lct-length-of-last-word` | without i >= 0 "Hello" raises IndexError, not a miscount or endless loop | 2026-12-27 |
| `lct-learn-string-10` | with numRows = 1 the row index goes out of range; the direction doesn't keep flipping | 2026-12-27 |
| `lct-number-of-visible-people-in-a-queue` | the repeated-heights follow-up is garbled; popping equals and then adding 1 overcounts | 2026-12-27 |
| `pay-ledger-double-entry-failure-missing-leg` | the merchants hit are "rate 0", yet should have received 97.10, not 100; at rate 0, 100 is right. The branch must have caught merchants who pay a fee | 2026-12-27 |
| `bagu-ledger-design-1-double-entry` | the 500-coin gap came from editing the balance field with no entry, yet the fix appends reversing entries; rebuild the field from the entries | 2026-12-27 |
| `pay-correctness-webhooks-events-failure-lost-callback` | the outage runs 04:00–04:40, but events from about 03:50 would have been delivered; retries last about 1 hour, longer than the outage | 2026-12-27 |
| `pay-reconciliation-three-way-failure-short-deposit` | step 1 blames the channel's calculation, step 3 finds our own books missed a chargeback | 2026-12-27 |
| `pay-reconciliation-settlement-cash-flow` | cost is proportional to the days paid early, not the days promised, as its own formula says | 2026-12-27 |
| `pay-cross-border-multi-currency-pricing-three-currencies` | 12,000 ÷ 162 is 74.07, not 74.00 (minor) | 2026-12-27 |
| `quality-raise-from` | a plain raise inside except does not lose the original: Python sets __context__ and shows both; `from exc` marks it as the direct cause | 2026-12-27 |
| `oop-self-use-override-trap` | UserList.extend calls self.data.extend, not self.append; the text and the diagram's edge are both wrong | 2026-12-27 |
| `oop-default-methods` | a Protocol can carry concrete methods; classes that inherit from it explicitly get them | 2026-12-27 |
| `concurrency-augmented-assignment-not-atomic` | multiprocessing.Value is not an atomic counter; += on it needs get_lock() | 2026-12-27 |
| `concurrency-threadpool-future` | an exception nobody retrieves leaves no log at all; only errors raised inside callbacks are logged | 2026-12-27 |
| `problems-cricinfo-wide-noball-simplification` | "giving a bye extra runs raises" should be bat runs (test_cricinfo.py line 106) | 2026-12-27 |
| `quality-fitness-function-allowlist` | the code scans src, the allowlist entries are under scripts/, so they never match | 2026-12-27 |
| `patterns-state-explosion` | states × events grows as a product, not exponentially; only added dimensions explode | 2026-12-27 |
| `problems-cricinfo-derive-not-maintain` | "a few hundred balls at most" is too low for Test innings | 2026-12-27 |
| `pay-cross-border-multi-currency-pricing-failure-price-table` | 毛利被一次性吃掉近一成: 9.1% is a share of the price, not of the margin | 2026-12-27 |
| `pay-payouts-rails-ach-wire, pay-payouts-failures-returns-return` | the 60-day window for unauthorized disputes applies to ACH debits; payouts are credits (check the Nacha rules) | 2026-12-27 |
| `pay-payouts-marketplace-split-failure-chargeback` | a 10% reserve on USD 300 of orders as about 30; by the card's own rule (seller's share) about 26 and a gap of 274 | 2026-12-27 |
| `bagu-epoll-io-models-1-io-models, bagu-epoll-io-models-3-epoll` | epoll does not report a regular file as always ready: epoll_ctl refuses it with EPERM; select/poll report it ready | 2026-12-27 |
| `bagu-shell-log-3-reliable-bash` | with the variable empty, rm -rf "$WORKDIIR/"* expands to /*: it deletes from the root, not 当前目录 | 2026-12-27 |
| `bagu-shell-log-2-grep-sed-xargs` | a file name cannot contain / either; the claim is true of paths | 2026-12-27 |
| `bagu-k8s-pod-3-oomkilled-evicted` | raising only the limit does not let more Pods fit (scheduling counts requests), it increases overcommit; and "eviction deletes the Pod" against its own example (kept as Failed) | 2026-12-27 |
| `bagu-llm-basics-1-token-sampling-hallucination` | the question asks about Top-P, the answer never explains it | 2026-12-27 |
| `fluency-time-monotonic-vs-wall` | says // 1_000_000 truncates toward 0; Python's // rounds down | 2026-12-27 |
| `data-invariants-conservation, data-invariants-concurrency` | transfer debits src before it touches dst: an unknown dst raises KeyError after the debit and the money is lost; check dst first (run) | 2026-12-27 |
| `api-error-contract-retryable` | the heading "4xx: don't retry" is too broad: 429 is retriable two bullets later, 408 usually too | 2026-12-27 |
| `problems-thread-pool-future-two-state` | concurrent.futures.Future has five states (PENDING, RUNNING, CANCELLED, CANCELLED_AND_NOTIFIED, FINISHED), there is no DONE | 2026-12-27 |
| `problems-bounded-blocking-queue-two-conditions-vs-one` | notify(self._not_empty) is not a valid call: self._not_empty.notify(), the same for _not_full | 2026-12-27 |
| `problems-stack-overflow-privilege-table` | PrivilegyPolicy is a typo for PrivilegePolicy | 2026-12-27 |
| `problems-ride-sharing-match-policy-is-a-function` | 市中心那位永远抢不到单 looks reversed: with nearest first, the driver far from the center starves | 2026-12-27 |
| `problems-social-network-fanout-write-vs-read` | 远超写扩散省下来的那部分 is unclear (the English gives the likely meaning) | 2026-12-27 |
| `problems-thread-pool-cpu-vs-io` | the GIL claim holds for the default build only; free-threaded CPython since 3.13 | 2026-12-27 |
| `testing-partitioning-equivalence-boundaries` | testing only 1 and 4096 does catch > 4096 written as >= 4096; a miss would be > 4097 | 2026-12-27 |
| `testing-partitioning-white-box` | says 四条路 but lists three, and only three exist | 2026-12-27 |
| `concurrency-depth-chunking` | 几百纳秒 and 几万倍 against its own figures: about 15 ns and 3,200 times (the question's 几千倍 is right) | 2026-12-27 |
| `errors-retry-backoff-jitter` | the 10th wait is 十几分钟 for a base of 1 s; the code uses 0.1 s, about 100 s | 2026-12-27 |
| `concurrency-depth-lock-scope-remote-call` | reserve-then-settle is called 乐观并发; only the version-check variant is | 2026-12-27 |
| `await-task-vs-await-coroutine-cede-control` | other tasks do run if the awaited coroutine suspends inside (run) | 2026-12-27 |
| `except-as-name-deleted-to-break-refcycle` | only e is deleted; the exception saved under another name survives, no NameError (run) | 2026-12-27 |
| `post-init-when-called` | InitVars go into __init__ in declaration order, not after the other fields (run) | 2026-12-27 |
| `contextmanager-cm-is-single-use` | a second `with cm:` raises AttributeError, not "generator didn't yield" (run on 3.14) | 2026-12-27 |
| `datetime-naive-vs-aware` | == returns False; only ordering raises (run) | 2026-12-27 |
| `executor-submit-vs-map` | the "earlier task finishes first" example is backwards | 2026-12-27 |
| `containers-timsort-minrun` | minrun is not itself a power of 2; n/minrun is close to one | 2026-12-27 |
| `containers-timsort-natural-runs` | descending runs must be strictly descending | 2026-12-27 |
| `compiling-numba-object-mode-fallback` | nopython mode supports str and typed dicts (check the docs) | 2026-12-27 |
| `dict-three-part-data-layout, dict-data-layout-three-parts` | only split tables have a separate values array | 2026-12-27 |
| `sparser-hashtable-hurts-iteration, dict-sparse-tradeoff` | since 3.6 iteration walks the dense entries array | 2026-12-27 |
| `getrefcount-plus-one` | "always +1" no longer holds in 3.14 | 2026-12-27 |
| `gc-generations-thresholds, gc-full-collection-cost` | 3.14's incremental GC changed this (check: it was reverted in a later 3.14 release?) | 2026-12-27 |
| `parsing-io-tokenizer-whitespace` | calls \x0b 换页符 (text and code comment); it is the vertical tab, \x0c is the form feed | 2026-12-27 |
| `debugging-heisenbugs-hash-order` | ten local runs are ten processes with ten salts, so "one pytest run is one process" does not explain ten greens | 2026-12-27 |
| `reading-mindiff-smallest` | the question says non-pro plans are charged 1 yuan too much, but the fix raises the price from 5 to 6 | 2026-12-27 |
| `parsing-io-regex-grammar-before-float` | 0 < r < 1000 is simply False for nan, so it is rejected; only the negated form lets it through | 2026-12-27 |
| `bank-log-processing-bad-lines` | 延伸: in an ordinary for loop the consumer's errors never enter the generator, wherever yield is; it matters only with gen.throw() | 2026-12-27 |
| `lcp-keyword-user-blocklists-reflection-appeals-audit, lcp-keyword-user-blocklists-contract-rules` | "the ledger interface is unchanged", but add(user, matches) takes an extra argument while check calls add(user); the sample EventLedger has no exhausted | 2026-12-27 |
| `ai-decomposition-red-for-right-reason` | the last bullet ends with a semicolon | 2026-12-27 |
| `money-naive-aware-datetime-mix-typeerror` | says comparing naive with aware raises TypeError; == gives False and != True without an error | 2026-12-27 |
| `craft-lazy-expiry-settle-on-access-2-settle-in-decorator` | 5 件库存，预留了 3 件 doesn't fit the output (5, then 8): 8 in stock, 3 reserved, 5 free | 2026-12-27 |
| `craft-per-key-and-sharded-locks-1-lock-per-object` | with a 0.1 s critical section the timings are about 0.2 s and 0.1 s, not 0.32 and 0.20 (run) | 2026-12-27 |
| `craft-saga-idempotent-compensation-2-compensate-the-failed-step` | the text says the money is taken first and recorded after; the code sets charged before it deducts | 2026-12-27 |
| `hi-x-money-value-objects-rounding-2-compare` | 整数 micro 单位（万分之一金币）: micro is one millionth; either the name or the fraction is off | 2026-12-27 |
| `hi-c-lld-intro-x02-lost-update` | "可低至 2" and then "no guarantee of at least anything" contradict each other | 2026-12-27 |
| `hi-c-lld-delivery-x06-map-extension` | `Game` 只调用 `makeMove` looks reversed: makeMove is Game's method (the English says it "only gets calls to") | 2026-12-27 |
| `craft-dependency-graph-cycle-detection-4-recalc-once` | users, naive and both prints appear twice in the code, the output shows them once | 2026-12-27 |
| `craft-single-flight-coalescing-1-cache-stampede, craft-single-flight-coalescing-2-order-and-handoff` | the cache isn't rechecked inside the lock: a thread that missed earlier can become a second leader, so "1 load" isn't guaranteed | 2026-12-27 |
| `craft-retry-backoff-dead-letter-5-across-problems-and-scales` | 27 requests means 3 attempts per layer; 3 retries per layer would give 64 | 2026-12-27 |
| `craft-effective-dated-versions-3-append-only-or-backfill` | the demo says issued bills changed, but ts=150 had no price before the backfill | 2026-12-27 |
| `craft-conservation-invariant-reconcile-2-cache-reconcile-under-lock` | move locks in parameter order, so opposite transfers can deadlock | 2026-12-27 |
| `craft-make-unmake-undo-log-1-mutate-then-restore` | the output labels 46656 as nodes; that is the number of leaves | 2026-12-27 |
| `hi-c-lld-parking-lot-b01-py-money-time` | says / converts to float first; int / int gives a correctly rounded quotient, the loss is in the float result | 2026-12-27 |
| `hi-c-lld-elevator-n19-ext-concurrency, hi-c-lld-elevator-b03-py-inbox` | the queue is said to need no lock at all, but two calls can still pick the same idle elevator, as b03 admits | 2026-12-27 |
| `hi-c-lld-scarcity-b01-py-pool-ctx` | "always returned on an exception": _ok and _make run after get but before the try, so an exception there loses a slot | 2026-12-27 |
| `hi-c-lld-coordination-n13-bursty` | calls the spike 100x; the card's own numbers (10,000/s against 100 workers at 10/s) give 10x | 2026-12-27 |
| `hi-c-lld-bookmyshow-n11-atomic-book, hi-c-lld-bookmyshow-x04-duplicate-seats` | the first validates seat ids inside the lock, the second says to finish validation before locking | 2026-12-27 |
| `craft-boundary-slicing-and-marginal-tiers-3-round-once` | says both 30-second pieces round up to 1 cent; they round to 1 and 3 (total 4) | 2026-12-27 |
| `craft-predicate-algebra-three-valued-3-not-in-null-trap` | IS NULL isn't the only predicate that never returns unknown: IS NOT NULL and EXISTS too | 2026-12-27 |
| `craft-deterministic-tie-break-3-heap-sequence` | alphabetical order is build, docs, lint, not docs, build, lint | 2026-12-27 |
| `craft-heapq-tuple-ordering-2-max-heap, craft-heapq-tuple-ordering-5-across-problems` | "heapq has only a min-heap": Python 3.14 added heappush_max, heappop_max and others (check) | 2026-12-27 |
| `craft-context-managers-for-invariants-6-scales-transaction-lease` | a thread that dies holding a lock doesn't release it; it stays locked until the process exits | 2026-12-27 |
| `hi-qb-api-circuit-breaker, hi-pt-api-circuit-breaker-11-with-retry-timeout` | the first has retry innermost, the second retry outside the breaker | 2026-12-27 |
| `hi-pt-api-circuit-breaker-6-failure-detection` | consecutive failures "suit low-traffic calls", then low traffic is named as a weakness | 2026-12-27 |
| `hi-qb-battleship-game-design` | says two of the four started/finished combinations are meaningless; only one is | 2026-12-27 |
| `hi-pt-credit-token-balance-9-namedtuple` | says a data class needs extra code for comparison; @dataclass generates __eq__. What it lacks is tuple unpacking | 2026-12-27 |
| `craft-default-forms-6-scales-cycle-detection` | the code block and output are SQLite idempotency / CAS code, unrelated to the card's cycle detection | 2026-12-27 |
| `craft-dunder-protocols-that-pay-2-operators-for-composition` | says a & b == c compares b == c first; in Python & binds tighter: (a & b) == c (run) | 2026-12-27 |
| `craft-id-generation-2-formatting-is-not-a-limit` | BETWEEN 'PNR0001' AND 'PNR9999' does include PNR10000 as a string; only numbers such as PNR99990 are missed | 2026-12-27 |
| `craft-sentinels-3-poison-pill-priority` | a duplicate seq doesn't reach an uncomparable field here (name has compare=False); it applies to plain tuples | 2026-12-27 |
| `craft-dunder-protocols-that-pay-3-call-makes-objects-observers` | says passing the class also passes the type check; callable() does, a static checker should reject it (minor) | 2026-12-27 |
| `pl-types-strong-weak-best-practice` | Java "x" + a + b is about left associativity (grouping), not 求值顺序 | 2026-12-27 |
| `pl-foundations-tradeoff-axes-mechanism` | an out-of-bounds read in C cannot reach another process's private memory | 2026-12-27 |
| `pl-foundations-design-philosophy-unique-zen` | gofmt is a separate tool; the compiler does not enforce its format | 2026-12-27 |
| `pl-binding-evaluation-strategy-best-practice, pl-binding-evaluation-strategy-pitfall-eager-default` | clippy's or_fun_call is in the nursery group, off by default (check) | 2026-12-27 |
| `pl-binding-evaluation-order-philosophy-determinism` | Java's floating-point semantics were fully fixed only from Java 17 | 2026-12-27 |
| `pl-binding-calling-convention-philosophy-no-tail-calls` | "deep recursion does not overflow" in Go contradicts the 1 GB stack limit of the sibling cards | 2026-12-27 |
| `pl-types-null-safety-history-evolution` | typo: 向 `Option` 那样 should be 像 | 2026-12-27 |
| `craft-error-boundaries-and-failure-taxonomy-4-name-every-outcome` | the code has six members incl. DUPLICATE, the text says cut to five and the output has no duplicate line; the last print's line is missing too | 2026-12-27 |
| `craft-source-of-truth-and-derived-caches-4-two-authorities` | the key point leaves the remote half until last, but the order given has the bank in the middle | 2026-12-27 |
| `pl-abstraction-pattern-matching-pitfall-python-name-capture` | says the capture overwrites the module's RED; inside a function only a local RED is bound (run). 前面没有别的分支时 is probably 后面 | 2026-12-27 |
| `pl-abstraction-typeclasses-foundation-haskell-dictionary` | says read "5" :: Int takes no argument; read takes a string | 2026-12-27 |
| `pl-abstraction-generics-foundation-java-generics` | type parameters after the method name; in a Java declaration they come before the return type | 2026-12-27 |
| `pl-types-gradual-typing-unique-annotations-data` | says Java generic information cannot be obtained at runtime; signatures of classes, fields and methods are kept | 2026-12-27 |
| `pl-abstraction-interfaces-traits-history-evolution` | Java 1.0 dated 1995; announced 1995, JDK 1.0 shipped January 1996 | 2026-12-27 |
| `pl-types-type-conversions-unique-rust-tiers` | output may be TryFromIntError(()), not TryFromIntError(PosOverflow) (run it) | 2026-12-27 |
| `craft-thin-service-fat-domain-1-service-holds-no-inventory` | the comment 服务锁只保护目录，立刻放开 stands on the instance's own lock, which protects sold | 2026-12-27 |
| `craft-command-event-fact-3-state-from-facts` | says 四种生命周期事件 but lists three | 2026-12-27 |
| `craft-order-side-effects-by-reversibility-1-irreversible-last` | the question asks about 三种顺序, the answer runs two | 2026-12-27 |
| `pl-memory-substructural-types-table` | lists -race among leak detection tools; it is a data race detector | 2026-12-27 |
| `pl-errors-panics-table` | says unwinding across an FFI boundary in Rust is undefined behavior; since Rust 1.81 extern "C" aborts, extern "C-unwind" allows it (check) | 2026-12-27 |
| `pl-conc-green-threads-evolution` | says the early green threads of Java and Rust were N:1; Rust's libgreen was M:N | 2026-12-27 |
| `pl-conc-async-await-best-practice` | says tokio's JoinSet cancels the others when one fails; it aborts only when dropped or told to | 2026-12-27 |
| `pl-memory-memory-safety-foundation-bounds-ub, pl-memory-memory-safety-principle` | 第 5 个元素 where index 5 is meant (minor) | 2026-12-27 |
| `pl-conc-iomodels-pitfall-writable-spin` | 只读不收的客户端 makes no sense; probably 只发不收 | 2026-12-27 |
| `pl-conc-iomodels-evolution` | 连接数增长得比线程便宜得多的速度更快 is garbled | 2026-12-27 |
| `pl-conc-iomodels-best-practice` | HttpClient.timeout does not exist: HttpRequest.Builder.timeout, and the client's connectTimeout | 2026-12-27 |
| `pl-conc-channels-csp-found-queues, pl-conc-channels-csp-table, pl-conc-channels-csp-best-practice` | say Python queues have no close; queue.Queue.shutdown() exists since 3.13 | 2026-12-27 |
| `pl-conc-iomodels-table, pl-conc-ioruntimes-found-rust` | async-std is offered as a choice; discontinued in 2025 (check) | 2026-12-27 |
| `pl-functional-first-class-functions-unique-rust-closure-per-type` | Function and UnaryOperator called incompatible, but UnaryOperator<T> extends Function<T,T> | 2026-12-27 |
| `pl-functional-iterators-laziness-foundation-go-range-over-func` | iter.Seq is a defined type, not an alias | 2026-12-27 |
| `pl-functional-recursion-tco-foundation-call-stack` | cites the JVM security manager, disabled for good since JDK 24 | 2026-12-27 |
| `pl-functional-iterators-laziness-mechanism, pl-functional-iterators-laziness-table` | the same measurement is "about 3 times" in one and "about 2.7 times" in the other | 2026-12-27 |
| `aie-hybrid-search-rrf` | A and C are both rank 1 in the keyword list; with C at rank 2 its score is 1/62, the order stays | 2026-12-27 |
| `aie-model-select-build-vs-buy` | Zoom's terms: the change came earlier in 2023, the outcry in August (check) | 2026-12-27 |
| `aie-model-licenses-checklist` | Llama's license on training with its output: 3.1 and later allow it with conditions (check) | 2026-12-27 |
| `aie-tool-idempotency-retry` | the key refund:{order_id}:{amount} blocks a legitimate second refund of the same amount, as aie-tool-unknown-outcome-reconcile and aie-tool-side-effect-answer warn | 2026-12-27 |
| `aie-embedding-dedup-cluster` | the opening paragraph says the same thing twice | 2026-12-27 |
| `aie-reuse-past-session` | lists SWE-ContextBench as a source, but never uses it | 2026-12-27 |
| `pl-data-strings-intro-go` | says concatenation costs nothing; slicing doesn't copy, concatenation does (pl-data-strings-mechanism) | 2026-12-27 |
| `pl-rt-ffi-principle, pl-rt-ffi-found-go` | say Go's GC may move objects or strings; its heap GC doesn't move, only stacks do | 2026-12-27 |
| `pl-rt-ffi-mechanism-cost` | "about 3 to 26 times" doesn't match its own table (Rust is 2 times) | 2026-12-27 |
| `pl-data-arrays-mechanism` | blames memory layout for the whole gap; for the pure Python loop interpretation is a main cause (pl-rt-perf cards) | 2026-12-27 |
| `pl-rt-opt-table` | says Python has no type specialization; CPython has had it since 3.11 | 2026-12-27 |
| `pl-rt-startup-mechanism-footprint, pl-rt-startup-best-practice, pl-rt-startup-pitfall-container-heap` | Java about 201 MB RSS with 200 MB live and a 40 MB baseline doesn't add up; measure again | 2026-12-27 |
| `pl-meta-dynamic-philosophy-consenting-adults` | 编译器是不可信任的代理人 calls the compiler untrustworthy; meant: an agent that takes nothing on trust | 2026-12-27 |
| `pl-trends-safety-table` | says Go's memory model leaves racy programs undefined; it bounds the outcomes, only multiword races can corrupt memory | 2026-12-27 |
| `pl-trends-safety-philosophy-unsafe-explicit, pl-trends-safety-pitfall-escape-hatch` | Go's runtime is not C/C++: Go plus assembly | 2026-12-27 |
| `pl-trends-conc-intro-async` | a JavaScript async function runs at once up to its first await; async-std is discontinued | 2026-12-27 |
| `pl-trends-conc-intro-green, pl-trends-conc-mechanism` | since JDK 24 synchronized no longer pins virtual threads | 2026-12-27 |
| `pl-eco-compat-mechanism` | from __future__ import annotations never became the default; 3.14 uses deferred evaluation (PEP 649) | 2026-12-27 |
| `pl-eco-tooling-mechanism` | gofmt output does depend on input layout: it keeps many line breaks and blank lines | 2026-12-27 |
| `pl-eco-modules-best-practice` | module-info does not encapsulate a library on the classpath | 2026-12-27 |
| `pl-data-serialization-table` | Jackson supports other formats through modules | 2026-12-27 |
| `pl-eco-tooling-intro-java` | JUnit 6 is out (2025) (check) | 2026-12-27 |
| `pl-eco-modules-evolution-boundaries` | Go modules became the default everywhere in 1.16, not 1.13 (check) | 2026-12-27 |
| `pl-trends-convergence-pitfall-weak-guarantee` | newer Go may allow type parameters on methods (check) | 2026-12-27 |
| `aie-regression-noise` | says 200 examples tell apart a gap of 10% or more; by its own table 100 give 10%, so 200 give about 7% | 2026-12-27 |
| `aie-sandbox-iso-linux-primitives` | says both escapes have nothing to do with configuration; the runc one (CVE-2019-5736) is blocked by user namespaces, and runc is a user-space runtime | 2026-12-27 |
| `aie-mcp-server-bounded-tested, aie-mcp-python-server-two-tools` | says to page with a cursor, not an offset; the server it tests uses a plain list offset as its cursor | 2026-12-27 |
| `aie-investigation-eval-scoring` | "unsupported" is defined as cited evidence that doesn't support the cause; the code counts only hypotheses with no evidence | 2026-12-27 |
| `aie-taskvalid-review` | 保留比例的反面 in the budget formula is unclear (inverse of the share kept?) | 2026-12-27 |
| `aie-comparative-eval-ranking` | says three bottlenecks, lists four | 2026-12-27 |
| `pl-trends-conc-table, pl-trends-conc-philosophy-keep-the-model, pl-trends-conc-best-practice, pl-trends-conc-pitfall-blocking` | synchronized no longer pins virtual threads since JDK 24 (JEP 491); stated without a version | 2026-12-27 |
| `pl-trends-conc-evolution-consensus` | free-threaded Python is officially supported, still optional, since 3.14 (PEP 779) | 2026-12-27 |
| `pl-cpp-compile-time-table` | the question asks about Python, the table has no Python row | 2026-12-27 |
| `pl-cpp-raii-ownership-found-rule-of-zero-five` | says the fix saves 8 lines, the class shown has 6 | 2026-12-27 |
| `pl-cpp-templates-concepts-found-sfinae` | implies C++98 code used std::enable_if, which came in C++11 (Boost's before) | 2026-12-27 |
| `pl-cpp-philosophy-mechanism-pay-for-use` | std::string is 24 bytes only in libc++ (32 in libstdc++); copying a short string allocates nothing | 2026-12-27 |
| `pl-out-cross-passing-rebind` | BROKEN: bare vector<int> in the bold labels cuts the text off; put the type in backticks, then translate again | 2026-12-27 |
| `pl-out-cross-passing-copy-move` | BROKEN: the closing fence has text on its line, so the block swallows what follows; move the note to its own line, then translate again | 2026-12-27 |
| `pl-out-cross-numbers-divmod` | div_euclid / rem_euclid do not always round down: 7.div_euclid(-2) is -3, floor is -4 | 2026-12-27 |
| `pl-out-cross-equality-containers` | "Java 21 的 record": record is final since Java 16 | 2026-12-27 |
| `pl-sig-java-intro-virtual-threads, pl-sig-java-best-practice` | synchronized pinning is largely fixed since JDK 24 (JEP 491); the advice applies to 21, not 25 | 2026-12-27 |
| `aie-agent-run-latency` | says the saving is not the file reading but 3 model calls; of 15 s, 11.4 are model calls and 3.6 reads: "mostly" | 2026-12-27 |
| `aie-agent-metrics-efficiency` | the Sources mention numbers in the table; the example numbers are in the paragraph | 2026-12-27 |
| `aie-genui-answer` | last bullet of the cut list (客户端决定数据含义 … 不省) is garbled; the metrics table has no blank line before it | 2026-12-27 |
| `tlc-python-heapq-3-nlargest` | says the library switches to sorting when k is close to n; heapq calls sorted only when k >= n | 2026-12-27 |
| `tlc-python-collections-4-deque` | says middle-index access is not supported, then O(n); it is supported, only slicing is not | 2026-12-27 |
| `tlc-python-idioms-4-walrus` | while (node := stack.pop()) as a classic use: pop() on an empty list raises IndexError | 2026-12-27 |
| `tlc-python-idioms-7-strings` | gives LC 165 as the contrast of split() and split(" "); 165 splits on "." | 2026-12-27 |
| `uth-python-dunder-protocols-4-lt-tuple` | implies max uses only <; CPython's max compares with > and works through reflection (minor) | 2026-12-27 |
| `uth-java-sort-3-timsort-contract` | BROKEN: bare p<q cuts the text off (read as a tag); write p < q, then translate again | 2026-12-27 |
| `tlc-python-dp-space-compression-5-diagonal` | says left and top-left are 相邻的两格; they are the same slot dp[j-1], new value against old | 2026-12-27 |
| `uth-java-arraylist-arraydeque-1-arraylist` | says the next 5 adds need no move after the 11th; 4, as its drawing says | 2026-12-27 |
| `uth-go-rust-go-scheduler-2-steal` | the drawing shows the back half (g4-g6) stolen; runqgrab takes the oldest half from the head (check) | 2026-12-27 |
| `uth-redis-zset-2-span-rank` | the span sum is a 1-based rank (4); ZRANK returns it minus 1 (3) | 2026-12-27 |
| `tlc-python-itertools-functools-6-cache` | "fastest when maxsize is a power of 2" is no longer in the docs (check) | 2026-12-27 |
| `uth-storage-lsm-3-amplification` | says leveled has high read and write amplification and universal is the opposite with high read too; leveled is the lower one for reads | 2026-12-27 |
| `uth-ai-autograd-2-dependency-count` | the question says 上图里, but the picture is on uth-ai-autograd-1-record-replay | 2026-12-27 |
| `uth-storage-bloom-3-bits-vs-fp` | 收益递减 is loose: the formula multiplies by a constant 0.62 per bit (minor) | 2026-12-27 |
| `uth-compose-spring-bean-registry-5-interview` | code comment 依赖在前、被依赖者在后 contradicts itself: 依赖者在后 (the English is right already) | 2026-12-27 |
| `uth-compose-caffeine-5-ttl-lru` | claims amortized O(1) for get and put; put does heappush, so O(log n) | 2026-12-27 |
| `tlc-patterns-hashing-6-pitfalls` | item 8: each hash of a long string is O(len); CPython caches a str's hash, only the first costs that | 2026-12-27 |
| `tlc-patterns-signals-1-n-to-complexity` | 规模暗示不是范围上限：只看一维 n is unclear | 2026-12-27 |
| `hft-fees-tick-size-tick, hft-fees-tick-size-tick-change, hft-queue-position-why-race` | tick and queue are reversed: a relatively large tick (low price) gives a 1-tick spread and long queues | 2026-12-27 |
| `hft-moldudp64-heartbeat` | the heartbeat carries the next number: 5000 with 4999 received means nothing is missing; should say 4998 | 2026-12-27 |
| `hft-itch-messages-overview` | only A, E, X, D, U change the book: omits F and C | 2026-12-27 |
| `hft-halts-luld` | the doubled band after the open was removed in 2020; before the close still covers Tier 1 (check) | 2026-12-27 |
| `hft-os-network-page-faults-mlock-vs-pretouch` | mlock and mlockall also fault pages in; "locking alone, first access still faults" is false | 2026-12-27 |
| `hft-machine-cache-lines-java-boxed-objects` | a Long is 24 bytes on a default JVM, not 16; hft-order-index-primitive-map says 24 (check: 16 with compressed class pointers) | 2026-12-27 |
| `hft-os-network-page-faults-pretouch` | 8 GB of huge pages still has to be zeroed, not almost instant | 2026-12-27 |
| `hft-fix-format` | 9=70 does not match the body length (48) | 2026-12-27 |
| `hft fat-finger, stale-reference-data, PnL cards` | 元 beside $ amounts | 2026-12-27 |
| `hft-java-object-layout-soa` | 32-byte orders: a line holds 2, a price sum uses 16 of 64 bytes = 1/4 of the bandwidth, not 1/8 | 2026-12-27 |
| `hft-measurement-budget-method-amdahl` | the path is 6 µs, the stages add up to 5.7 | 2026-12-27 |
| `hft-measurement-budget-method-use` | 空转比 is given as the share of polls that find data; it is the share that find nothing | 2026-12-27 |
| `hft-measurement-timestamps-overhead-and-skew` | 200-300 ns on 6 µs is 3.3%-5%, not 4%-5% | 2026-12-27 |
| `hft-measurement-benchmarking-warmup-fork, hft-java-jit-tiered` | C2 threshold about 10,000 calls vs about 5000 after C1: say which mode each means | 2026-12-27 |
| `car-bands-geo-adjustments` | step 3 seems reversed: raises depend on promotion near the top of the band, not the bottom | 2026-12-27 |
| `car-pivoting-specialties` | the second common mistake calls giving up the title a mistake, then says the title often has to give way | 2026-12-27 |
| `car-in-convex-ladder` | says the percentage steps are about equal, Meta +52-62%; its table gives E6→E7 +85% | 2026-12-27 |
| `car-in-level-value-by-company` | Microsoft 63 以下每级 8-14% should be 64 | 2026-12-27 |
| `car-in-google-front-loaded` | 衰减到 10%-22% mixes two schedules; under 38/32/20/10 it is 10-20% | 2026-12-27 |
| `car-in-google-signon-to-equity` | 第 3、4 年股权前段更少 is garbled (less equity vests in years 3 and 4) | 2026-12-27 |
| `car-in-rsu-withholding-gap` | says withholding may exceed the tax owed if the stock falls below the grant price; income and withholding both use the vesting-day price | 2026-12-27 |
| `car-rl-roy-lee-cluely` | dates the LinkedIn post about the Amazon interview to early 2024; it was early 2025 (check) | 2026-12-27 |
| `car-rl-levandowski-waymo` | 「$1.79 亿照付」 overstates: bankruptcy, later settled with Uber paying a large part (check; the English says "was still owed") | 2026-12-27 |
| `car-in-private-rsu-double-trigger` | ties tax on the exercise spread to AMT for all options; ISOs only, NSO spread is ordinary income | 2026-12-27 |
| `car-rl-meta-gag-arbitration` | 9 U.S.C. §402 covers only sexual assault and harassment disputes; the shortened name reads as a general ban | 2026-12-27 |
| `cc-input-num-decimal-to-cents, cc-rules-money-float-symptom` | int(7.35*100) is 735, not 734 (run); 4.35 gives 434 | 2026-12-27 |
| `cc-rules-money-max-digits-overflow` | int64 is about 7 orders of magnitude above 12 digits, not 10 | 2026-12-27 |
| `cc-rules-round-x-xx5-table` | only odd multiples of 500 land on .5 | 2026-12-27 |
| `cc-chrono-windows-no-midnight-wrap` | 00:10 is 23 h 20 min before 23:30, not 20 min | 2026-12-27 |
| `cc-output-formatting-fixed-width` | 4242429999999999 is below 2^53, not above | 2026-12-27 |
| `cc-toolbox-hash-counter` | most_common's tie order is documented since Python 3.7 | 2026-12-27 |
| `cc-rules-grp-once-per-group` | the readings give 3 against 1, not a factor of five | 2026-12-27 |
| `cc-algorithms-greedy-counterexample` | greedy on +5, +5, -10 never needs 3 transfers | 2026-12-27 |
| `cc-performance-budget-small-n-unlocks` | 5000² = 2.5e7 exceeds 2 s at the deck's own 1e7/s | 2026-12-27 |
| `cc-python-classes-slots` | a 3-field tuple is larger than a slots object (64 against 56 bytes, run) | 2026-12-27 |
| `cc-python-portability-structure-map, cc-python-portability-language-cost` | Go structs and Java records work as compound keys | 2026-12-27 |
| `dag-push-vs-volcano-pull` | upstream and downstream are swapped in the pull sentence: the consumer (downstream) calls the producer's next() | 2026-12-27 |
| `attrib-warehouse-to-query` | says the gap is exactly the idle cost right after saying cloud services and serverless are missing too; serverless isn't in warehouse metering | 2026-12-27 |
| `multi-region-no-on-prem-deployment` | 自托管服务 should be 自管理服务 (the English says self-managed) | 2026-12-27 |
| `flatten-nested-and-row-explosion` | the row count is the sum of the inner array lengths, a product only if all are equally long | 2026-12-27 |
| `pruning-depth-definition` | 取值为 1 或更大的整数（含小数平均值） contradicts itself | 2026-12-27 |
| `k8s-volume-resize-exam` | says the file system grows only after the Pod restarts; online expansion is GA since v1.24 (check) | 2026-12-27 |
| `k8s-probes-beyond` | ties the probe host ban to restricted only; the standards list it under Baseline (check) | 2026-12-27 |
| `k8s-ssa-notes` | the diagram has the HPA doing an apply; it updates replicas through the scale subresource | 2026-12-27 |
| `k8s-traffic-routing-notes, k8s-traffic-distribution-beyond` | topology-aware-hints was replaced by service.kubernetes.io/topology-mode in v1.27 (check) | 2026-12-27 |
| `k8s-pod-container-exam` | asks "can they scale independently?" but wants the answer "must" (the English is right already) | 2026-12-27 |
| `mk-carry-rates-fx-5` | 抛补利率平价(UIP) should be 非抛补 | 2026-12-27 |
| `anki-1787522043912` | 低账面市值比 is glossed as low price-to-book; low P/B is a high book-to-market ratio | 2026-12-27 |
| `qi-execution-microstructure-book-5` | a repriced peg order normally does lose queue priority | 2026-12-27 |
| `qi-execution-impact-3` | under a square-root law cost is concave in inverse time, not convex (check) | 2026-12-27 |
| `qi-backtest-overfitting-multiple-testing-2` | the prop team screens 200 signals, the answer says 5000 | 2026-12-27 |
| `anki-1787522037708` | the -55% Nasdaq figure is from Shumway and Warther (1999), not Shumway (1997) | 2026-12-27 |
| `anki-1787522037768` | Tokyo closes at 15:30 since November 2024; it closes before New York opens, not 进行到一半时 (which quant card: check the domain) | 2026-12-27 |
| `aii-capex-gw-cost` | 7330 ÷ 38 mixes units; ÷ 380 (the English is right) | 2026-12-27 |
| `aii-chain-money-flow-exam` | chips are upstream, not 下游 | 2026-12-27 |
| `aii-dc-financing` | the closing line is reversed: debt outlasting the equipment is the mismatch (aii-valuation-bubble) | 2026-12-27 |
| `aii-china-chips-checkpoints` | says three things, lists four | 2026-12-27 |
| `ail-agents-reliability-compounding-errors` | calls 95%^20 an upper bound; errors can be corrected, so the real rate can be higher | 2026-12-27 |
| `ail-quirks-self-explanation-hint-experiment` | gives 41% / 19% for all worrying hints; Anthropic reported those for the unauthorized-access hint only (check the paper) | 2026-12-27 |
| `tc-numbers-english` | "Three hundred fifty ten thousand" is 3.5 million, the figure is 35 million: three thousand five hundred ten thousand | 2026-12-27 |
| `tc-pace-clarity` | 用沉默填补 should be 填补沉默 (the English is right) | 2026-12-27 |
| `security-signed-key-rotation` | says the overlap should be shorter than the maximum token lifetime; at least that long | 2026-12-27 |
| `runtime-go-http-transport-reuse` | says close or fully read resp.Body; both are needed | 2026-12-27 |
| `delivery-vpc-drawn-once` | says a NAT gateway lives in one AZ; AWS has a regional NAT gateway since late 2025 (check) | 2026-12-27 |
| `tr-triage-bisect-script` | says "one failure doesn't mean bad", then "judge bad on any failure"; should say one pass doesn't mean good | 2026-12-27 |
| `tr-triage-bisect-culprit-finding` | if the environment broke every commit, bisection names the first commit of the batch, not the first point tested | 2026-12-27 |
| `tr-metrics-release-quality-dora` | DORA now puts failed deployment recovery time under throughput, change fail rate and rework rate under instability (check) | 2026-12-27 |
| `tr-triage-build-failures-phases, tr-triage-build-failures-causes-build` | say provisioning an integration fails in the deploy step after a green build; the sources of tr-triage-build-failures-stop-rules say before the build | 2026-12-27 |
| `tr-test-infra-environments-hw-ladder` | "slow to fast" puts the functional simulator before RTL simulation; RTL is normally much slower | 2026-12-27 |
| `tr-test-infra-results-failure` | says CI takes pytest exit code 5 for success; it is non-zero | 2026-12-27 |
| `src-pf-autonomy-metric` | "about three more weeks at the current pace" doesn't fit 20 cases in two weeks: 100 cases take about 8 more weeks, and a 90% lower bound at 95% needs about 200 (compute) | 2026-12-27 |
| `src-software-project-physics` | option B says the date is unchanged and also a week later | 2026-12-27 |
| `src-async-remote, src-working-backwards-pr-faq, src-one-pager-for-leadership, src-design-review-as-reviewer` | the Sources section talks about how the card was made (a 404, "not in the library", how the list was put together): keep only the citation | 2026-12-27 |
| `psy-evidence-power-pose` | 站得到的 is a typo for 站得住的 (the English is right) | 2026-12-27 |
| `psy-self-habit` | the drawing says 平均 66 天, the text 中位数 66 天; the median is right | 2026-12-27 |
| `psy-career-interview-validity` | 各项下调 0.10 到 0.20 doesn't match its table: structured interviews 0.09, work samples 0.21 | 2026-12-27 |
| `psy-judge-simpson` | calls A a 新药; in the 1986 kidney stone data treatment A was open surgery | 2026-12-27 |

## Settled

- 2026-12-27: all 52 rows from Kafka, the names of the subjects, LLM inference, ML and agentic system design. Checked by three
  agents against sources and by computation, read by the orchestrator; 67 cards, a reading and 9 topic summaries mended. Four suspicions did
  not hold: `judge.prospect.hyperbolic-risk` (only its id is odd), `meta-zgateway-zippydb` (the article does say more than a
  million), `kafka-reliability-lag-timeouts-tuning` and the LoRA card (right as they were).
- The same day: four questions of `AI 测验` that repeated a mended number (116 MB of SRAM, e^90, $1,600, 20% injected). When a source
  card is mended, look for its questions too: notes tagged `from::<card id>`.
