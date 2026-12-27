# Unit `x-ops`: operating the system, backpressure, cost, infrastructure, incidents, observability (X20-X26)
Nodes the writer will own: existing `ai-eng:t07.rate-limit-retry-fallback`, `ai-eng:t11.multi-tenant-quota-budget-cost-attribution`, `ai-eng:t05.eval-investigation-agent`, `system-design:more.observability`, `sr-craft:t05.blameless-postmortem`, `sr-craft:t02.doc-review-lifecycle`, `bagu:a.linux.k8s-pod`, `cdn-content:delivery.terraform-kubernetes`; NEW `k8s:p8.t02.large-cluster-limits`, NEW `cdn-content:delivery.vpc-network`, NEW `sr-craft:t05.on-call-automation`, NEW `sr-craft:t05.incident-pattern-casebook` (YAML at the end). Two leaves (X20b, X20c) and a few single points are owned by sibling units; they are listed so that nothing is lost, and they write no card here.
Leaves: 19. Points: 153 (78 taught, 40 mentioned, 27 absent, 8 owned by a sibling unit). Points to write (absent or mentioned, owned here): 62 (the checker's pass 2 moved two points from taught to mentioned and added five points; the rest of the mentioned points are covered by a link or a sibling card). Points already taught: 78. Points owned by a sibling unit: 8.

How I read the material. Every card cited below was opened and read (question and the answer, in most cases the whole answer; the points I mark `taught` were checked against the card text, not against its title). Card ids are `<domain>:<file name without .md>`; `vercel-deck:` is `vault/interviews/companies/vercel/deck/cards`. The vault is strong in this unit: `sr-craft` (incident command, postmortems, on-call, alert quality, hypothesis-driven troubleshooting, investigation reports), `bagu` (retry budget, breaker, rate limit, Linux and Pod triage), `system-design` (observability, reliability, downstream protection) and `ai-eng` (cost model, attribution, investigation-agent evals) already teach most of the reasoning an X20-X26 question needs. What is missing is concrete and narrow: (a) the arithmetic that sizes workers against a rate-limited provider, (b) AI-specific cost decomposition and pre-run budget estimates, (c) Terraform state and organisation, VPC anatomy and Kubernetes cluster limits (no card exists for any of the three), (d) queue-aware correlation ids, the in-flight / stuck view and the stuck-state sweeper, (e) container launch failures from permissions and images, (f) five incident patterns as cases, (g) the on-call automation ladder, (h) a worked RCCA, (i) the small-sample, same-model comparison of two incident agents and the graded-check mechanics (outputs, not-applicable checks).

Rules for all leaves: general cards carry no company talk. Mercor's engineering posts (`mc-sched`, `mc-sre`, `mc-contracts`) are named examples with the publisher's own numbers ("Mercor's post reports ..."); those numbers also live in the `industries` branch (unit `industry`). The writer reads the primary source before writing a number, a threshold or a quotation (tags in `agent_questions.md` section 1 and 9). Where the research gives a mechanism but no number, the card writes the mechanism and no number.

Overlaps with sibling units (checked against their files on 2026-12-18, so nothing is written twice):
- `x-fleet-tasks` X5a / X5b own the eval-fleet scheduler, the per-model limit control loop (step up while the backlog is below target and work waits, down above, hold between), queueing before the container and priority tiers. Drill D8 (the controller) is `x-sched` DR-c.
- `x-backend` X13d owns "a vendor at two nines" (arithmetic, wrapper, breaker, bulkhead, classification of vendor responses); X13b point 7 owns "observability by default for handlers" and "dashboard exists before the first endpoint ships"; X14 owns migrations and parity; X15 owns dataset versioning.
- `x-fleet-tasks` X9b point 5 owns "test the grader against known-correct and known-incorrect answers".
- `x-sched` DR-e owns drill D17 (usage rollup); this unit writes only the concept.

Order of the unit (each leaf needs only terms taught earlier or by a cited card): X20a, X20b, X20c, X24a, X24b, X21a, X21b, X21c, X23a, X23b, X25a, X25b, X26a, X26b, X26c, X22c, X22a, X22b, X22d.

---

## X20a · W4 · thin · home `ai-eng:t07.rate-limit-retry-fallback` (existing; one card added, bridge to `bagu:a.protect.rate-limit-algorithms`)

**Interviewer question:** "Your batch workers hit a provider that returns 429 and sometimes 500. How many workers do you run?" (X20, DERIVED from `mc-sched` and `mc-contracts`; nobody reported it asked.)
**What is screened:** whether the candidate sizes concurrency from arithmetic and a feedback signal instead of a constant, and keeps retries from multiplying load.
**A strong answer contains (all points):**
1. Why a constant fails: the provider's capacity moves (other tenants, time of day, quota changes) and jobs differ in how many calls they make and how long each call takes; Mercor's post says hard pins per model are "prone to noisy neighbor problems or being slightly over/under provisioned" (`mc-sched`).
2. Size from arithmetic: calls in flight = calls per second x seconds per call (Little's law); the provider's published limits (requests, input tokens and output tokens per minute) cap calls per second; workers beyond that number only wait.
3. The limiter belongs to the provider and model, not to a worker: a limit of L calls per second shared by W workers means each worker gets L/W, or one shared limiter in front of all of them.
4. A 429 means slow down: honour `Retry-After`; a 429 that comes from a spend cap carries no `Retry-After` and retrying will never work, so alert; 5xx and timeouts are retried within a budget; other 4xx are never retried.
5. Retries multiply across layers (three layers with three attempts each is 27 calls at the bottom; four attempts each is 64): retry in one owning layer, cap retries at a fraction of traffic (for example 10%), add jitter.
6. Feedback control of the concurrency limit: decrease it sharply on 429s and timeouts, increase it in small steps while work is waiting and the provider answers, hold in between, with a minimum interval and a slow ramp after an outage (TCP's additive increase, multiplicative decrease is the textbook form).
7. A circuit breaker per provider and model: rolling window, minimum sample, half-open with a few probes; 4xx do not count as failures.
8. Retries lift per-call success only when attempts fail independently and the call is idempotent: at 99% per attempt, three independent attempts give 1 - 0.01^3 = 99.9999% per call and five such calls in a row give about 99.9995%, against 0.99^5 = 95.1% with no retries; a provider that is down for everyone makes every attempt fail together, so the formula does not apply.
9. When the provider cannot give more: queue the job before it holds anything expensive, bound the queue, and shed by priority (finish in-flight work first, reject the lowest class first with `Retry-After`).
10. What to watch: 429 rate, retry ratio (retries divided by first attempts), concurrency limit over time, queue depth and age of the oldest job, goodput (successful calls per second).
**Coverage:**
1. mentioned: `bagu:bagu-rate-limit-algorithms-4-qps-vs-concurrency` (when the downstream slows, a fixed concurrency cap lowers the admitted QPS by itself); that capacity moves and that jobs differ in calls per job is absent
2. mentioned (checker, pass 2: was taught): `bagu:bagu-rate-limit-algorithms-4-qps-vs-concurrency` teaches concurrency = QPS x latency (50 slots, 10 s each, 5 per second; with 20 s the same arrival rate builds 100 in flight), `cdn-content:fnd-concurrency-little-law` (2,000 x 0.15 = 300), and `ai-eng:aie-rate-limit-429-retry-fallback` only lists RPM, ITPM and OTPM as the limited dimensions; the step from a tokens-per-minute limit through tokens per call to calls per second and then to a worker count is in no card
3. mentioned: `system-design:hi-pt-notification-system-scale-7-vendor-limits` (a token bucket per provider inside the gateway, backlog pushed back to the channel queue); the L/W arithmetic is absent
4. taught: `ai-eng:aie-rate-limit-429-retry-fallback` (`retry-after`, jitter, a spend-cap 429 has none and must alert), `ai-eng:aie-error-retry-circuit` (which errors to retry, cap, breaker, idempotency key)
5. taught: `bagu:bagu-retry-4-layered-retry-budget` (3 x 3 x 3 = 27, budget of 10%, mark retries with a header), `cdn-content:dist-retries-budget` (4^3 = 64), `payments:pay-platform-availability-failure-retry-storm` (64 calls, one layer, budget, unified timeout), `system-design:hi-sdx-rel-server-backoff` (client backoff alone does not stop a storm; `Retry-After` and client-side adaptive throttle with K = 2)
6. owned: `x-fleet-tasks` X5b point 4 (the loop on a gateway backlog signal) and `x-sched` DR-c (the controller as a pure function with a simulated provider). Elsewhere only mentioned: `bagu:bagu-rate-limit-algorithms-4-qps-vs-concurrency` (one sentence: AIMD, Netflix concurrency-limits), `under-the-hood:uth-os-net-tcp-2-aimd` (slow start and multiplicative decrease on loss, in TCP), `ai-eng:aie-rate-limit-429-retry-fallback` (ramp limit at the provider)
7. taught: `bagu:bagu-breaker-1-three-states` (window 100, minimum sample 20, 50%, half-open with 5 probes, 4xx not counted), `cdn-content:dist-overload-circuit-breaker`, `system-design:hi-x-downstream-protection-4-pitfalls` (recover with slow start, probe limits)
8. mentioned: `system-design:hi-sdx-rel-parallel-correlated` (the parallel formula 1-(1-A)^2 and why correlated failures break it, for replicas), `system-design:hi-sdx-arch-sync-chain` (0.999^5 for a chain); the same formula applied to retries, and the correlated-outage caveat for retries, are absent
9. taught: `system-design:hi-c-sd-long-running-tasks-n13-backpressure` (bounded queue, reject with "busy", scale on queue depth not CPU), `python:craft-backpressure-overflow-policy-1-three-answers-to-full` (drop oldest, block, reject, who pays), `system-design:hi-x-async-pipeline-backpressure-3-choose`, `payments:pay-platform-availability-degrade-limit` (shed by class: in-flight first, queries, new work, batch; 429 with a wait), `ml-system-design:msd-llm-platform-inference-service-admission` (reject low priority first with `Retry-After`). "Queue before the container" is owned by `x-fleet-tasks` X5a point 2.
10. mentioned: `bagu:bagu-retry-4-layered-retry-budget` (monitor retry QPS and ratio), `system-design:hi-sdx-ob-red-use` (saturation before utilisation), `system-design:hi-c-sd-scaling-writes-b03-backpressure` (queue depth, consumer lag, age of the oldest message); a goodput series and the list as one dashboard is absent
11. (added by checker) When the provider stays limited or down: fall back to a second model or provider through the gateway, or fail in a controlled way; retries and fallback are different tools (retry is for a transient fault, fallback for a sustained one), and a fallback model changes quality and cost, so it needs its own eval and tag in the cost data.
11. taught: `ai-eng:aie-rate-limit-429-retry-fallback` (fallback at the gateway: route to a backup model, wait and retry, or fail politely); the quality and cost consequence of the fallback model is not stated there, one line in the new card
**Write these (points no card teaches):** 1, 2 (the step from tokens per minute to a worker count), 3, 8 as one card, "how many workers against a rate-limited provider": the three signals (429s, latency, backlog), the sizing arithmetic worked in numbers the writer computes (limit per minute to calls per second to in-flight calls to workers; per-worker share L/W), the retry arithmetic of point 8 with its correlated-outage caveat, and one line that points to the control-loop card of `x-fleet-tasks` X5b for point 6. Point 10 goes into the same card as a four-line list (not a separate card).
**Existing cards to read first (do not duplicate):** `bagu:bagu-rate-limit-algorithms-4-qps-vs-concurrency`, `ai-eng:aie-rate-limit-429-retry-fallback`, `bagu:bagu-retry-4-layered-retry-budget`, `system-design:hi-sdx-rel-server-backoff`
**Known problems in cited cards (report, do not fix):** `uth-os-net-tcp-2-aimd` teaches the TCP congestion window, not a worker limit, so it cannot be cited as "the" rule for a job scheduler. `bagu-rate-limit-algorithms-4` says AIMD in one sentence with no controller, damping or minimum interval.
**Requires:** none · **Evidence:** `agent_questions.md` X20 (`mc-sched`, `mc-contracts`), section 5 D8

---

## X20b · W3 · covered (owned by `x-backend` X13d) · home `system-design:more.fu-async-handler-framework` (NEW, written by `x-backend`)

**Interviewer question:** "A vendor has two nines; your operation needs five vendors. What is your end-to-end reliability and what do you do about it?" (X20, DERIVED from `mc-contracts`: Mercor's post says its vendors run at two nines.)
**What is screened:** reliability arithmetic and a layered answer to unreliable dependencies.
**A strong answer contains (all points):**
1. Five hard dependencies at 99% each give 0.99^5 = 95.1%, about 5 failures in 100 operations; hard dependencies multiply.
2. Move the vendor off the critical path where possible: asynchronous, cached, degradable.
3. Wrap every call: idempotent retries with backoff and jitter, a budget, no stacked retries.
4. Classify vendor responses in an adapter by status, body and behaviour (a 200 can carry an error); never trust an optimistic 200.
5. A timeout is an unknown outcome: pending row first, query by reference, reconcile.
6. Breaker and bulkhead per vendor; degrade gracefully.
**Coverage:**
1. taught: `system-design:hi-sdx-arch-sync-chain` (0.999^5 = 99.5%, 43 minutes to 3.6 hours a month), `system-design:hi-sdx-rel-slo-dependency-ceiling` (0.999^3 = 99.7%)
2. taught: `system-design:hi-sdx-rel-slo-dependency-ceiling` (cache, degrade, async), `system-design:hi-sdx-arch-sync-chain`
3. taught: `bagu:bagu-retry-4-layered-retry-budget`, `ai-eng:aie-error-retry-circuit`
4. owned: `x-backend` X13d point 7 (a card is written there; absent in the vault today)
5. taught: `system-design:hi-x-unknown-outcome-and-reconciliation-1-mechanism` (PENDING row first, UNKNOWN on timeout, query by stable reference, reconcile)
6. taught: `bagu:bagu-breaker-1-three-states`, `system-design:hi-x-downstream-protection-4-pitfalls` (per-endpoint concurrency)
**Write these (points no card teaches):** none here. Point 4 is written by `x-backend` X13d; the retry-with-independence arithmetic is written in X20a point 8.
**Existing cards to read first (do not duplicate):** the cards above
**Known problems in cited cards (report, do not fix):** none.
**Requires:** none · **Evidence:** `agent_questions.md` X20 third prompt; merged with `x-backend` X13d (same answer)

---

## X20c · W3 · covered (owned by `x-fleet-tasks` X5a and X5b) · home `agentic-system-design:agents.eval-fleet-scheduler` (NEW, written by `x-fleet-tasks`)

**Interviewer question:** "Hard pins per model leave capacity idle or cause noisy neighbours. What replaces them?" (X20, DERIVED from `mc-sched`.)
**What is screened:** a feedback loop with a sensible signal, and why a constant limit fails.
**A strong answer contains (all points):**
1. Why fixed per-model limits fail (provider capacity changes; jobs differ in calls per job).
2. The signal is the backlog at the gateway, because nothing tells you ahead of time how many calls a job will make.
3. The rule: step up while the backlog is below target and work waits, step down above target, hold between; minimum interval and damping against oscillation; ramp after an outage.
4. Where the missing queue sits: at the job, before it has a container.
**Coverage:**
1. owned: `x-fleet-tasks` X5b point 3 and X5a point 1; taught elsewhere only in part by `bagu:bagu-rate-limit-algorithms-4-qps-vs-concurrency` (read)
2. owned: `x-fleet-tasks` X5b point 5 (the card is written there; `ml-system-design:msd-llm-platform-autoscaling-signals` was not opened by this unit and is not cited)
3. owned: `x-fleet-tasks` X5b points 4 and 6, `x-sched` DR-c
4. owned: `x-fleet-tasks` X5a point 2
**Write these (points no card teaches):** none here.
**Existing cards to read first (do not duplicate):** `bagu:bagu-rate-limit-algorithms-4-qps-vs-concurrency`, and the X5a and X5b cards once written
**Known problems in cited cards (report, do not fix):** none new.
**Requires:** X20a · **Evidence:** `agent_questions.md` X20 second prompt (`mc-sched`); merged with `x-fleet-tasks` X5b

---

## X24a · W4 · thin · home `system-design:more.observability` (existing; two cards added)

**Interviewer question:** "There was no structured visibility into which operations were in flight, which had partially succeeded, or which had failed silently. What do you build first?" (X24, DERIVED from `mc-contracts`.)
**What is screened:** whether the candidate can follow one job across a queue and several vendors, and can show stuck work.
**A strong answer contains (all points):**
1. One correlation id created at the edge, carried inside the queued message (as message headers or fields, the way `traceparent` rides an HTTP header), copied by every worker onto every log line, and sent with every vendor call together with the idempotency key and the vendor's own reference, so one query returns the whole story.
2. One structured line per operation attempt with job, tenant, operation, attempt, outcome, duration and error class (the wide-event idea).
3. An outcome taxonomy that includes the bad states: succeeded, failed, partially succeeded, outcome unknown, with a counter for each; "failed silently" is found by an invariant check, not by an exception.
4. Metrics per operation type: rate, errors, latency percentiles, retry count; queue depth and the age of the oldest message as the saturation signals.
5. An in-flight and stuck view: operations by state with their age, and a list of everything older than a threshold, built before the first endpoint is live.
6. A periodic sweeper for stuck states: pending beyond the threshold, ask the vendor by reference, resolve, escalate or retry.
7. Alerts on symptoms (success rate, oldest-message age), each with a runbook; no alert on CPU alone.
8. Instrumentation is structural: the framework emits start, end, outcome and retry history for every handler (owned by `x-backend` X13b point 7).
**Coverage:**
1. mentioned: `pl:pl-eng-debugging-found-logging-tracing` (request id on every line, `traceparent` over HTTP), `ml-system-design:msd-llm-platform-observability-tracing` (`request_id` and `traceparent` through gateway, router and engine; a contract test that every downstream request carries the header); propagation through a queue message is absent
2. taught: `system-design:hi-sdx-ob-canonical-log` (one wide line per request with id, principal, route, status, per-segment times, error class; emit in `finally`); the job, attempt and idempotency-key fields are mentioned only through "attempt" in `bagu:bagu-retry-4-layered-retry-budget`
3. mentioned: `system-design:hi-x-unknown-outcome-and-reconciliation-1-mechanism` (UNKNOWN is a state), `python:craft-observability-as-design-4-three-places-from-lld-to-slo` (count what is dropped, rejected, retried or degraded); partial success as a counted state and the silent-failure invariant are absent
4. taught: `system-design:hi-sdx-ob-red-use` (rate, errors, duration; saturation before utilisation), `system-design:hi-c-sd-scaling-writes-b03-backpressure` (queue depth, consumer lag, age of the oldest message; steady overload versus burst), `bagu:bagu-observability-loadtest-1-metrics-p99-loadtest` (P99 from merged histograms, not averaged)
5. absent
6. mentioned: `system-design:hi-x-unknown-outcome-and-reconciliation-1-mechanism` (reconcile, query by reference), `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing` (an expired lease makes the task claimable again); a sweeper that lists pending-too-long operations and asks the vendor is absent
7. taught: `sr-craft:src-alert-quality` (symptom alerts, page only when urgent and actionable, precision and recall), `sr-craft:src-on-call-practice` (a runbook per alert)
8. owned: `x-backend` X13b point 7
**Write these (points no card teaches):** 1 (one card: the correlation id through a queue message, with a small Python sketch of the worker bind), 3, 5, 6 (one card: "which operations are stuck": the outcome taxonomy, the state-and-age view, the sweeper; worked on a table of jobs with states). Facts come from `mc-contracts` (Mercor's post is a named example: no structured visibility into operations in flight, partially succeeded or failed silently; the operations dashboard was built before the first endpoint went live). The writer reads the post before quoting it.
**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-ob-canonical-log`, `ml-system-design:msd-llm-platform-observability-tracing`, `system-design:hi-c-sd-scaling-writes-b03-backpressure`, `system-design:hi-sdx-ob-red-use`
**Known problems in cited cards (report, do not fix):** `reliability-tracing-baggage-privacy` (cdn-content) warns against putting URLs and tenant names in baggage; the id card must carry only the id, and say why.
**Requires:** X20a · **Evidence:** `agent_questions.md` X24 (`mc-contracts`, posting "find the needle in the haystack")

---

## X24b · W2 · covered · home `system-design:more.observability` (existing)

**Interviewer question:** "Which fields are on every log line?" (X24, DERIVED.)
**What is screened:** structured logging as a discipline.
**A strong answer contains (all points):**
1. Structured (key-value or JSON), one event per line, parseable.
2. Request or trace id, tenant or user, route or operation, status or outcome, duration, error class.
3. For a job system also job id, attempt number and the idempotency key.
4. High-cardinality fields live in logs, not in metric labels.
5. No secrets and no personal data; retention set.
**Coverage:**
1. taught: `pl:pl-eng-debugging-found-logging-tracing` (structured events with fields, `With` binds fields once), `system-design:hi-sdx-ob-canonical-log`
2. taught: `system-design:hi-sdx-ob-canonical-log`
3. mentioned: `system-design:hi-sdx-ob-canonical-log` (the field list for a request); job, attempt and key are in X24a point 2 and in `x-backend` X13b point 7
4. taught: `system-design:hi-sdx-ob-canonical-log` (user ids go to logs, not metric labels), `system-design:hi-sdx-ob-exemplars`
5. taught: `ai-eng:aie-logging-privacy-retention` is named by the skeleton node `t08.logging-privacy-retention` but was not opened here; the point is covered for traces by `ml-system-design:msd-agents-durable-workflow-governance` (metadata open to operators, payload encrypted, separate retention)
**Write these (points no card teaches):** none (point 3 is written in X24a and in `x-backend` X13b).
**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-ob-canonical-log`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X24a · **Evidence:** `agent_questions.md` X24 second prompt. Not worth a separate card: the field list is point 2 of X24a and the canonical-log card already teaches it.

---

## X21a · W4 · thin · home `ai-eng:t11.multi-tenant-quota-budget-cost-attribution` (existing; two cards added)

**Interviewer question:** "Attribute LLM spend to customer, project, batch and task when thousands of containers call models through a gateway." (X21, DERIVED; posting: "Agent token and cost attribution".)
**What is screened:** a pipeline for usage events that joins cost to a job hierarchy and survives duplicates, late events and retries.
**A strong answer contains (all points):**
1. Capture at the gateway, because every call passes through it: per call the model, input, output and cached tokens, latency, status and a request id.
2. Propagated tags (tenant, project, batch, task, trial, attempt) that the gateway requires, and that follow the same hierarchy as the scheduler's jobs (Mercor's priority is inherited account to project to batch: `mc-sched`), so cost joins to a job without guessing.
3. Append-only usage events, ingestion idempotent by call id, rollups per tenant and per job.
4. Late and duplicate events: the rollup is derived data and is recomputed, not edited; a late event restates the period it belongs to.
5. A price table with effective dates; cost is computed from the version in force when the call happened; money in integers; a late correction is an adjustment line, not a silent rewrite.
6. Cache-read and cache-write tokens priced separately from fresh input; the provider's current prices are read from the provider's page, never hard-coded in the card.
7. Failed, retried and abandoned calls cost money and are counted; a run's cost includes its failures.
8. The cost of a container waiting or running is a separate line from the cost of model calls.
9. Reconcile against the provider's invoice and against the engine's own log; a gap means lost events.
10. Streaming and cancelled calls: usage is read from the last chunk; on a disconnect the gateway still emits the event with the tokens actually generated.
11. Identity: the tenant comes from a credential issued per job (or per tenant), not from a header the container can set.
**Coverage:**
1. taught: `ml-system-design:msd-llm-platform-inference-service-metering` (usage event: request id, tenant, model, prompt, completion and cached tokens, status, timestamp), `ai-eng:aie-quota-budget-attribution` (all calls through the gateway; record tokens and model)
2. mentioned: `ai-eng:aie-quota-budget-attribution` (tags team, feature, user; an untagged request is not let through), `ai-eng:aie-sbx-attribution-metering` (tags `tenant`, `agent_run`; an untagged sandbox is an orphan; enforce at creation); the hierarchy that matches the scheduler's jobs is absent
3. taught: `ml-system-design:msd-llm-platform-inference-service-metering` (event to Kafka at-least-once, dedupe by `request_id` with `ON CONFLICT DO NOTHING`, sum by tenant, model and hour)
4. mentioned: `python:craft-effective-dated-versions-5-across-problems-and-scales` (late data and a backfilled version turn into adjustment entries in a reconciliation flow); the statement for usage rollups is absent. The runnable drill is `x-sched` DR-e (D17).
5. taught: `python:craft-effective-dated-versions-1-price-by-event-time` (versions with effective time, look up by the event's own time, late events get the same answer, integer basis points), `python:craft-effective-dated-versions-3-append-only-or-backfill` (a backfilled version changes billed history unless re-pricing produces adjustment lines)
6. mentioned: `ai-eng:aie-cost-model-formula` (cache read and write priced separately by provider), `ai-eng:aie-prompt-caching-prefix` (discounts are provider-specific and change), `ml-system-design:msd-llm-platform-inference-service-metering` (`cached_tokens` in the event); the four-rate token price table (fresh input, cache read, cache write, output) as a data structure is absent
7. mentioned: `ai-interview:aiq-agent-cost-accumulation` (retries and tool calls are cost components), `ai-eng:aie-eval-cost-per-success` (failed trials are paid for and counted); calls abandoned by timeout still billed is absent
8. mentioned: `ai-eng:aie-sbx-attribution-metering` (the unit is the sandbox session, billed on active CPU time, not on requests); the split container cost versus model cost inside one run is absent
9. taught: `ml-system-design:msd-llm-platform-inference-service-metering` (nightly reconcile of gateway events against the engine log by `request_id`), `ai-eng:aie-sbx-attribution-metering` (webhook totals under-count; reconcile against the platform bill)
10. taught: `ml-system-design:msd-llm-platform-inference-service-metering` (final chunk carries `usage`; a disconnect still emits `status=cancelled` with generated tokens only)
11. absent
12. (added by checker) Budgets need a near-real-time counter at the gateway; the rollup is batch and lags, so a hard cap enforced from the rollup lets a runaway spend past the limit.
12. taught: `ai-eng:aie-quota-budget-attribution` (soft threshold at 80%, hard threshold rejects at the gateway), `ml-system-design:msd-llm-platform-inference-service-metering` (reserve input tokens plus `max_tokens` at request start, settle at the end); the lag of the rollup as the reason is one line in the new card
**Write these (points no card teaches):** 2, 4, 6, 7, 8 as one card, "cost attribution for a fleet that calls a model gateway": the tag hierarchy as columns, the event schema with attempt and `container_seconds`, the rollup query by batch, the four-rate price row, what counts as cost (failed, retried, abandoned, waiting). 11 as a short second card (credential per job; why a client-set header is not evidence). Facts from `mc-sched` (priority inherited account to project to batch) and `mc-sre` (cost per alert $7.18 to $2.26; named example). The writer reads the provider price pages for the rates and states no price.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-llm-platform-inference-service-metering`, `ai-eng:aie-quota-budget-attribution`, `ai-eng:aie-sbx-attribution-metering`, `python:craft-effective-dated-versions-1-price-by-event-time`
**Known problems in cited cards (report, do not fix):** none found. Note: `aie-sbx-attribution-metering` is about sandbox sessions priced by a platform; the card must not copy its prices.
**Requires:** X20a · **Evidence:** `agent_questions.md` X21, section 5 D17 (`mc-sched`, `mc-sre`)

---

## X21b · W4 · thin · home `ai-eng:t11.multi-tenant-quota-budget-cost-attribution` (existing; one card added)

**Interviewer question:** "A run's cost is 4x last week's. How do you find why?" (X21, DERIVED.)
**What is screened:** a method that decomposes a bill into factors and slices it before optimising.
**A strong answer contains (all points):**
1. First make sure the comparison is fair: same unit (cost per accepted task or per batch, not total), same price table, same period length; rule out a price or billing change.
2. Decompose multiplicatively: cost = tasks x calls per task x tokens per call x price per token; then say which factor moved (volume, calls per task, tokens per call, price or cache hit rate, model mix).
3. Slice by tags (tenant, project, batch, task, model) and look at the top contributors and at the long tail; a few percent of tasks usually carry most of the cost.
4. Loops and retries: retry ratio, steps per task at p95, how many hit the step limit.
5. Cache hit rate: a changed prefix (a timestamp at the top) turns cached input into full-price input.
6. Context growth: input tokens grow roughly with the square of the steps; large tool outputs are paid for again on every later step.
7. Failures still cost: cost per success can rise while cost per call is flat.
8. Check one expensive trace by hand, fix, re-measure, and add an alert on token growth rate.
**Coverage:**
1. absent
2. mentioned: `ai-eng:aie-cost-model-formula` (cost of one request = input x input price + output x output price, plus cache lines); the four-factor decomposition and the order of checks are absent
3. taught: `ai-eng:aie-quota-budget-exercise` (look at tags by team, feature, model and time; was it input or output tokens; then the trace), `ai-interview:aiq-agent-cost-accumulation` (find the few percent of tasks that carry most of the cost)
4. taught: `ai-eng:aie-quota-budget-exercise` (usually a retry loop, an over-long document or a wrong batch job), `ai-interview:aiq-agent-cost-accumulation`, `bagu:bagu-retry-4-layered-retry-budget` (monitor retry ratio)
5. taught: `ai-eng:aie-prompt-caching-ordering` (hit rate near zero because the first segment changes every call; stable first, variable last)
6. taught: `ai-interview:aiq-agent-cost-accumulation` (20 steps x 1,500 tokens: 315,000 input tokens against 30,000), `ai-eng:aie-cost-model-formula` (42,500 input tokens for 10 steps), `ai-eng:aie-token-reduction-measure-first` (measure by segment first)
7. taught: `ai-eng:aie-eval-cost-per-success` (total spend over successes; the failed ones are paid for)
8. taught: `ai-eng:aie-quota-budget-exercise` (alert on token growth per unit time; regression check after the fix)
**Write these (points no card teaches):** 1, 2 as one card, "a bill went 4x: decompose it before touching it": a worked example whose four factors multiply to 4 (the writer computes it with chosen numbers, for example volume x1.6, calls per task x1.5, tokens per call x1.4, price or cache x1.2 gives 4.03), the order of checks, and the one-line findings for each factor. Points 3 to 8 are linked from that card, not repeated.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-quota-budget-exercise`, `ai-interview:aiq-agent-cost-accumulation`, `ai-eng:aie-prompt-caching-ordering`, `ai-eng:aie-token-reduction-measure-first`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X21a · **Evidence:** `agent_questions.md` X21 second prompt

---

## X21c · W3 · thin · home `ai-eng:t07.cost-model-input-output-cache-read-write` (existing; one card added)

**Interviewer question:** "How do you budget a batch before running it?" (X21, DERIVED.) Also: "Budgets and enforcement: soft alert, hard cap, per-trial token ceiling."
**What is screened:** an estimate with a range and a heavy tail, and enforcement that stops a runaway.
**A strong answer contains (all points):**
1. Run a small random pilot of the real tasks with the real agent and measure tokens and wall time per attempt.
2. Report p50, p90 and the maximum, not the mean: agent runs have a heavy tail (Terminal-Bench 2.0 reports full-run costs from about $1 to $100 across models, and one task with nearly 100 million tokens: `tb2`).
3. Estimate = tasks x attempts x tokens per attempt x price, plus a retry allowance and the container time; give a range from p50 to p90, not one number.
4. A per-trial ceiling on tokens, steps and time; a trial that hits it ends as a failure and its cost is still counted.
5. Enforcement: a soft alert (for example 80%), a hard cap at the batch, project and tenant scope; reserve before launch and stop the batch gracefully with partial results.
6. The unit is cost per accepted task (total spend divided by tasks that survive review), not cost per attempt.
7. Re-forecast during the run from the tasks finished so far, and remember that early finishers are the easy ones, so the early average is too low.
**Coverage:**
1. mentioned: `ai-eng:aie-cost-model-estimate` (sample real requests; count input, output and number of calls per request) for chat requests, not agent trajectories
2. mentioned: `ai-eng:aie-cost-model-estimate` (percentiles, not averages), `ai-interview:aiq-agent-cost-accumulation` (the few percent of tasks that carry the cost); the Terminal-Bench figures are absent
3. mentioned: `ai-eng:aie-cost-model-estimate` (daily cost = calls x tokens x prices, less cache savings); container cost and the range form are absent
4. taught: `ai-eng:aie-unbounded-consumption-controls` (per request: maximum input and output tokens, timeout, agent maximum steps), `ai-interview:aiq-agent-finops` (budgets for tokens, tool calls, retries and time; graceful degradation at the cap)
5. taught: `vercel-deck:vcl-gw-budgets-byok` (budgets at team, project, key and member scope, all charged, any overrun returns 402), `ai-eng:aie-quota-budget-attribution` (soft threshold at 80%, hard threshold rejects), `ai-interview:aiq-agent-finops` (return progress instead of an error at the budget)
6. taught: `ai-interview:aiq-agent-cost-accumulation` (use cost per successful task), `ai-eng:aie-eval-cost-per-success`
7. absent
**Write these (points no card teaches):** 1, 2, 3, 7 as one card, "estimate a batch's cost before launch": pilot size and what it can and cannot tell (a worked small-sample example of p50 versus p90 versus the mean on a skewed set of costs the writer computes), the range formula, container time as a second line, the early-finisher bias. Facts for point 2 from `tb2` (arXiv 2601.11868); the writer re-reads the paper for the exact figures (open fact 6). Mercor's SRE-agent figure (cost per alert $7.18 to $2.26) is a named example of a budget fixed by retiring a duplicate agent and noisy alert rules, `mc-sre`.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-cost-model-estimate`, `ai-eng:aie-unbounded-consumption-controls`, `ai-interview:aiq-agent-finops`, `vercel-deck:vcl-gw-budgets-byok`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X21a · **Evidence:** `agent_questions.md` X21 third prompt (`tb2`, `mc-sre`)

---

## X23a · W4 · thin · home `sr-craft:t05.blameless-postmortem` (existing; one card added)

**Interviewer question:** "Participate in on-call for the systems you own, debug production incidents, and write up what you learn in RCCA." (posting) "Walk me through the worst incident you owned and the write-up." "What did the RCCA change?" "How do you tell a symptom from a root cause?" (X23, DERIVED.) The answer about the candidate's own incident belongs to the private units; this leaf is the general frame they use.
**What is screened:** a complete write-up with numbers and a corrective action that removes a class of failure.
**A strong answer contains (all points):**
1. A timeline with four timestamps (start, detected, mitigated, resolved) and the three durations that follow from them.
2. Impact in numbers: users, orders or money, duration; uncertain items marked.
3. Root cause and contributing causes written as system conditions, not a person; symptom and cause kept apart.
4. What made detection late or the incident wider than it needed to be.
5. Corrective and preventive actions, each with an owner and a date, and at least one that removes a class of failure (a guard, a test, an alert, a runbook, automation), not "be careful"; completion is verifiable.
6. Blameless is not "nobody is accountable".
7. The write-up is reviewed, action items are tracked, incidents are counted and tagged so themes show.
8. What the write-up changed, shown as a before and after (for example time to detect from 12 minutes to 2).
9. The term: RCCA is root cause and corrective action; the content is that of a postmortem.
10. Each closed incident can become a regression case for the automation that handles the next one (`mc-sre`; see X26).
**Coverage:**
1. taught: `bagu:bagu-general-method-5-postmortem` (worked: 14:00 deploy, 14:10 drop, 14:22 alert after 12 minutes, 14:25 rollback after 3), `sr-craft:src-blameless-postmortem` (timeline, mitigation and resolution)
2. taught: `bagu:bagu-general-method-5-postmortem` (15 minutes, failed orders, amount, users, orders in unknown state), `sr-craft:src-blameless-postmortem`
3. taught: `sr-craft:src-blameless-postmortem` (root cause and several contributing factors; "human error" is not a root cause), `sr-craft:src-human-error-root-cause`, `cdn-content:reliability-incidents-postmortem-action` (a conclusion that stops at a person is weak); symptom versus cause: mentioned only (checker, pass 2: was counted taught): `sr-craft:src-effective-troubleshooting` (a listed pitfall: chasing unrelated symptoms, correlation taken for cause), `sr-craft:src-ts-hypothesis-matrix` (a start that matches a deploy needs a mechanism); `system-design:hi-sdx-slo-symptom-vs-cause-alerts` and `sr-craft:src-alert-quality` use the distinction for alerts only, not for how a write-up separates what was seen from why it happened
4. taught: `bagu:bagu-general-method-5-postmortem` (analyse why it widened: slow to detect, slow to roll back)
5. taught: `cdn-content:reliability-incidents-postmortem-action` (owned, prioritised, verifiable: conformance test, guardrail, dashboard, practised runbook), `sr-craft:src-postmortem-action-items` (owner, deadline, tracking, protected time), `bagu:bagu-general-method-5-postmortem` ("be more vigilant" cannot be verified)
6. taught: `sr-craft:src-human-error-root-cause` (accountability versus blame)
7. taught: `sr-craft:src-postmortem-action-items` (senior review, trends over many postmortems), `sr-craft:src-tracking-outages` (aggregate alerts into incidents, tag, count)
8. absent
9. absent
10. mentioned: `ai-eng:aie-traces-to-eval-set` (a production failure becomes a regression case), `ai-eng:aie-investigation-eval-replay` (every missed incident becomes a replay case); the incident-to-eval-for-an-ops-agent flow is X26b
**Write these (points no card teaches):** 3 (the symptom-versus-cause line, written as a two-column table in the worked example: what was observed, why it happened, which test separated them), 8, 9 as one card, "a complete RCCA, worked": one page for a made-up but realistic incident (the writer builds it from the structure of `bagu-general-method-5-postmortem` and `src-postmortem-action-items`, no real company), with the four timestamps and three durations computed, impact, contributing causes, a table of actions marked "one-off" versus "removes a class", and the before and after. The sentence on the term is two lines in that card. Mercor's own practice (on-call engineers close incidents with a written root cause and post-mortem) is a named example from `mc-sre`.
**Existing cards to read first (do not duplicate):** `sr-craft:src-blameless-postmortem`, `sr-craft:src-postmortem-action-items`, `bagu:bagu-general-method-5-postmortem`, `cdn-content:reliability-incidents-postmortem-action`
**Known problems in cited cards (report, do not fix):** `bagu-general-method-5-postmortem` and `src-blameless-postmortem` give two different field lists (the first has "monitoring that did not work", the second "contributing factors"); the new card uses the union and says so.
**Requires:** none · **Evidence:** `agent_questions.md` X23 (posting; `mc-sre`). The word RCCA is not defined on any page the research read (open fact 8).

---

## X23b · W3 · thin · home NEW `sr-craft:t05.on-call-automation` (parent `sr-craft:t05`) and `sr-craft:t02.doc-review-lifecycle` (existing)

**Interviewer question:** "What it looks like for on-call automation, for code review, for design discussions, respectively, and which tools you use." (reported, Mercor recruiter round, May 2026, `prac-m-bg`, medium confidence.) The tools the candidate uses himself are the private units' (`hm-ai`); this leaf is the general scaffold.
**What is screened:** whether the candidate has a view of how much to automate in each practice and where a human stays.
**A strong answer contains (all points):**
1. On-call automation is a ladder with a guardrail at every step: group and deduplicate alerts, enrich with context (recent deploys, dashboards), diagnose with a read-only agent, propose a fix, act after approval, act alone only for narrow safe cases.
2. The severity decides who is told and which alerts earn an automatic investigation (an investigation reads data and costs money).
3. Repetitive, automatable work is toil and gets removed first; runbooks are kept current.
4. Guardrails on automatic action: dry-run first, idempotent, limited batch size, an "empty list means abort" check, human approval for what cannot be undone.
5. Reports link their evidence; the automation is measured (alert precision and recall, time to mitigate, cost per alert).
6. Code review: a bot comments on the pull request, precision comes before recall, comments are capped and deduplicated, patches are verified in a sandbox, a human approves.
7. Design discussions: AI helps list alternatives, missing failure modes and unstated assumptions, and summarises review threads; the decision, the owner and the record (design doc or ADR) stay human; every claim from the tool is checked.
8. Say what you measure for each: time to first response, noise, review turnaround.
**Coverage:**
1. mentioned: `sr-craft:src-aq-severity-routing` (auto-investigate by severity), `sr-craft:src-ts-agent-investigator` (read-only tools and a ledger loop), `ai-interview:aiq-bounded-autonomy` (boundary by reversibility and impact); the ladder as one sequence is absent
2. taught: `sr-craft:src-aq-severity-routing` (Medium and above investigate automatically; 150 Low alerts a day at about $0.30 each is $45 a day; Critical investigates first, then notifies, with a timeout)
3. taught: `sr-craft:src-eliminating-toil` (six traits of toil, measure then automate the top three), `sr-craft:src-on-call-practice` (runbook per alert, updated after every incident)
4. taught: `ai-interview:aiq-bounded-autonomy` (dry-run, idempotency key, two-person confirmation for the most dangerous), `sr-craft:src-emergency-response` (sanity-check the commands automation sends, "sometimes zero means all", abort on an empty list)
5. taught: `sr-craft:src-ir-interview` (evidence links, known versus suspected, confidence), `sr-craft:src-alert-quality` (precision and recall), `sr-craft:src-aq-severity-routing` (calibrate by "useful or not" votes)
6. taught: `ml-system-design:msd-agents-code-review-overview` (GitHub App, verify in a sandbox, rank and cap, prefer silence to spam), `ai-eng:aie-codereview-eval-answer` (precision first, cap comments, human-labelled sample)
7. absent
8. mentioned: `sr-craft:src-eliminating-toil` (record each manual task's count and time), `sr-craft:src-on-call-practice` (pages per shift as a number); review and design-discussion measures absent
**Write these (points no card teaches):** 1 as one card, "the on-call automation ladder" (six rungs, what each may touch, the guardrail and the metric per rung, Mercor's SRE agent as a named example: reply in the alert thread, offline evals from closed incidents, `mc-sre`), home the NEW node. 7 as one card, "using an AI assistant in a design discussion" (what to ask it, what not to delegate, verify, record), home `sr-craft:t02.doc-review-lifecycle`.
**Existing cards to read first (do not duplicate):** `sr-craft:src-aq-severity-routing`, `sr-craft:src-eliminating-toil`, `ai-interview:aiq-bounded-autonomy`, `sr-craft:src-emergency-response`, `ml-system-design:msd-agents-code-review-overview`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X23a · **Evidence:** `agent_questions.md` X23 (`prac-m-bg`, `mc-sre`). Open fact 9: what tools Mercor's engineers use is not in the research.

---

## X25a · W3 · thin · home `bagu:a.linux.k8s-pod` (existing; one card added) and `bagu:a.linux.general-method` (existing)

**Interviewer question:** "Dig deeper into the lower level infrastructure issues: container, permissions, logs, traces and find the needle in the haystack." (posting, X25.) A live scenario is possible but not evidenced (`mc-sre` incidents are the basis).
**What is screened:** a method that goes from impact to cause with the cheapest checks first and ends in a statement of what would falsify the guess.
**A strong answer contains (all points):**
1. Start from impact and the time it began; scope by grouping on route, status, deployment, region and tenant.
2. Line the onset up with changes: deploys, flags, configuration, dependencies.
3. When everything stops at once, suspect a shared resource first: disk, quota, connection pool, rate limit, a common dependency.
4. When one record class or one tenant fails, suspect version or format skew or a per-tenant limit.
5. Read the container's launch events and the first log line; events expire after about an hour, so use the object's own status.
6. Permission and image failures show up as launch failures: image pull, user id and file ownership, a read-only root file system, a missing capability, a mount.
7. State a hypothesis with the cheapest test that would reject it; keep a short log of tests and results.
8. Mitigate before diagnosing fully (roll back, shift traffic), and keep the evidence first (snapshots, several thread dumps).
9. Compare with the baseline before calling an outage.
10. Low-level tools by layer: `df`, `du`, `lsof +L1`, `ss`, `dmesg`, `kubectl describe`, `logs --previous`, `debug` with an ephemeral container.
**Coverage:**
1. taught: `sr-craft:src-ts-scope-and-changes` (group 5xx by route, status, deployment id, region, tenant; the onset minute; alert time is later than onset)
2. taught: `sr-craft:src-ts-scope-and-changes` (where to look for each kind of change), `sr-craft:src-ts-hypothesis-matrix`, `bagu:bagu-general-method-1-method` (ask what changed, roll back first)
3. taught: `bagu:bagu-general-method-2-locate-layer` (all instances slow together: look at the shared dependency or the last change), `sr-craft:src-ts-failure-shapes` (cliff: regional infrastructure; `too many clients already`: connection limit), `bagu:bagu-disk-full-1-df-du-lsof`
4. mentioned: `sr-craft:src-ts-failure-shapes` (error only at low traffic or only at peak; group by instance type or cache state); version skew and per-tenant limits as causes are in X25b
5. taught: `k8s:k8s-events-exam` (events last one hour; read `status.conditions` of the object), `k8s:k8s-pod-debug-exam` (`logs --previous`, Last State and exit code), `bagu:bagu-k8s-pod-4-toolbox`, `k8s:k8s-pod-status-exam` (Pending: not scheduled or pulling the image)
6. mentioned: `k8s:k8s-container-privileges-exam` (a non-root process cannot bind port 80: add `CAP_NET_BIND_SERVICE` or use a high port, not privileged), `k8s:k8s-pod-status-exam` (image pull failures in Events); user ids and file ownership, a read-only root file system, mounts and image launch checks are absent
7. taught: `sr-craft:src-ts-hypothesis-matrix` (competing hypotheses, a cheapest distinguishing query for each, a log line per step), `sr-craft:src-effective-troubleshooting` (hypothesis and test loop, notes)
8. taught: `bagu:bagu-general-method-4-stop-bleed` (stop the bleeding but keep three thread dumps, snapshots; take one instance out for evidence), `sr-craft:src-incident-command` (mitigate, do not wait for the cause)
9. mentioned: `sr-craft:src-aq-anomaly-design` (baseline of 24 hours and the same time last week, minimum activity before an alert); the "is this normal for this tenant" step is X25b case 5
10. taught: `bagu:bagu-disk-full-1-df-du-lsof`, `bagu:bagu-network-slow-1-layered` (`ss`, `dmesg` conntrack, `curl -w` phases), `bagu:bagu-k8s-pod-4-toolbox`, `k8s:k8s-pod-debug-exam`
**Write these (points no card teaches):** 6 (and 4's link) as one card, "a container will not start: permissions, image and mounts": the decision table (symptom in `describe`, then the check, then the fix) for image pull, wrong user id or file ownership on a mounted volume, a read-only root file system, a missing capability, a missing mount or secret, a launch check failing on a custom image; a short example per row. Facts from the Kubernetes documentation on security contexts and volumes, which the research did not read (open fact 3): the writer reads those pages first.
**Existing cards to read first (do not duplicate):** `sr-craft:src-ts-scope-and-changes`, `sr-craft:src-ts-hypothesis-matrix`, `bagu:bagu-k8s-pod-4-toolbox`, `k8s:k8s-events-exam`, `bagu:bagu-general-method-4-stop-bleed`
**Known problems in cited cards (report, do not fix):** `bagu-general-method-3-checklist` and `src-ts-scope-and-changes` give different orders (the first starts at range, change, dependency, the second at range, onset, change); the new card points to both and says the order is the same idea.
**Requires:** none · **Evidence:** `agent_questions.md` X25 (posting; `mc-sre`)

---

## X25b · W3 · missing · home NEW `sr-craft:t05.incident-pattern-casebook` (parent `sr-craft:t05`, title 「事故类型案例集」)

**Interviewer question:** reported as real incidents from Mercor's SRE agent post (`mc-sre`, `DERIVED` as prompts, nobody reported them asked): (1) "Shared storage full: every runner stopped for about an hour." (2) "A feature flag turned on for the whole org added a launch check that agents on custom images failed." (3) "A new enrollment hold refused every new run, so runs were accepted but never started." (4) "Records moved to a new storage format were missing a base record, and the page showing them refused to load." (5) "One customer queued over 400 runs that drained normally under their own limit, but the monitor called it a platform outage."
**What is screened:** pattern recognition across incident types: what to check first for each, and which class of fix prevents it.
**A strong answer contains (all points), one case each:**
1. Shared storage full: when every runner stops at once look at what they share (disk, quota); free space and find the writer (`df`, `du`, `lsof +L1`, inodes); fix the writer's retention; alert on usage and on inode usage at 80%; a per-tenant quota so one job cannot fill the volume.
2. Flag turned on org-wide: a configuration change goes everywhere at once and bypasses CI; the flag's population must match the dimension that varies (here the image type); staged rollout with automatic rollback on the guardrail metric; a kill switch; test the flag against each environment type.
3. Accepted but never started: "accepted" and "started" are two states; a gate in front of the state machine (an enrollment hold) rejected silently; alert on the age of work that is accepted and not started; make rejection loud (a reason on the run).
4. Missing base record: migration moved some records and not their dependencies; a reader that cannot handle one bad record fails the whole page; degrade per record (show the rest, mark the broken one) and check migrated data for referential completeness before switching readers.
5. False outage: a customer's backlog under their own limit is normal load; judge against a per-tenant baseline and limit before calling an outage; alert on platform-wide symptoms, not on one tenant's queue length.
**Coverage:**
1. taught: `bagu:bagu-disk-full-1-df-du-lsof` (df, `df -i`, du, `lsof +L1`, logrotate, 80% alerts), `bagu:bagu-general-method-2-locate-layer` (all together: shared thing); a per-tenant quota on shared storage is mentioned in `k8s:k8s-tenant-baseline-exam` (`ResourceQuota`)
2. mentioned: `system-design:hi-sdx-rel-config-risk` (a config change is global and instant, bypasses the pipeline; version, validate, canary, auto-rollback), `system-design:hi-pt-feature-flags-service-9-governance` (staged rise with guardrails and automatic fall-back, audit, one-click rollback); matching the flag's population to the varying dimension is absent
3. mentioned: `system-design:hi-x-entity-state-machine-4-pitfalls` (an unknown outcome gets an explicit waiting state), `system-design:hi-c-sd-scaling-writes-b03-backpressure` (age of the oldest message); a gate rejecting silently between "accepted" and "started" is absent
4. absent (migration parity and expand-contract are owned by `x-backend` X14; a reader failing on one record is not taught)
5. mentioned: `sr-craft:src-aq-anomaly-design` (per-route baselines and minimum activity), `sr-craft:src-alert-quality` (precision: how many alerts were real), `system-design:hi-sdx-rel-burn-rate` (alert on budget burn, not on raw counts); a per-tenant limit-aware baseline is absent
**Write these (points no card teaches):** 2 (population), 3, 4, 5 (and 1's quota line) as five short case cards: symptom as an operator sees it, first check, cause class, prevention, one-line "what to say in an interview". Facts: the one-line summaries in `agent_questions.md` X25 only. The writer reads `mc-sre` (https://www.mercor.com/blog/offline-evaluations-sre-agent/) for the severities and details before writing a number; if the post gives none the cards carry none (open fact 1). Cards are phrased as "an incident class" with Mercor's post as a named example, not as Mercor's questions.
**Existing cards to read first (do not duplicate):** `bagu:bagu-disk-full-1-df-du-lsof`, `system-design:hi-sdx-rel-config-risk`, `system-design:hi-x-entity-state-machine-4-pitfalls`, `sr-craft:src-aq-anomaly-design`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X25a, X24a · **Evidence:** `agent_questions.md` X25 (`mc-sre`)

---

## X26a · W3 · thin · home `ai-eng:t05.eval-investigation-agent` (existing; one card added)

**Interviewer question:** "Two agents handle the same alerts and you cannot tell which is better because every alert differs. What do you do?" (X26, DERIVED from `mc-sre`; nobody reported it asked.)
**What is screened:** a comparison design that removes the difference between tasks and is honest about a small sample.
**A strong answer contains (all points):**
1. Freeze a set of tasks, each a frozen world, and run both agents on the same set with the same grader.
2. Change one thing at a time: the same model with different harnesses, skills and integrations, so the gap is attributed to the thing that differs (Mercor's post: same model; the gap came mostly from skills and integrations).
3. Compare per task (paired): count tasks where A beats B and where B beats A; with few tasks, report the direction, not a verdict (Mercor's own words: five incidents with one attempt each are "a direction, not a final measurement").
4. Repeat attempts to separate agent noise from task difficulty; pass^k for reliability.
5. Break the score down by check, so you see which part differs (root cause, evidence, briefing).
6. Put cost per alert next to the score (Mercor reports $1.86 and $2.06 per alert for the two agents at similar cost).
7. Replay rather than compare on live alerts, because live alerts differ by definition.
8. (added by checker) The arithmetic for a tiny set: with five tasks, if A beats B on all five and none tie, the one-sided sign-test p is (1/2)^5 = 1/32, about 0.03, but with one attempt each, task noise and choosing the set after the fact still leave it a direction; a 4-to-1 split is p about 0.19 and says nothing.
**Coverage:**
1. taught: `ai-eng:aie-investigation-eval-replay` (frozen snapshot, same start for every trial), `ml-system-design:msd-llm-platform-eval-platform-overview` (paired comparison on the same questions)
2. absent
3. taught (checker opened the card: it says "two systems on the same questions are compared paired, only the items where they differ"; it is written for two versions, the mechanism is the same for two agents; the tiny-n case is point 8): `ai-interview:aiq-regression-gate-stats` (paired z on discordant items: 30 versus 15 of 500; sign test), `ai-eng:aie-eval-sample-size-ci` (a 2-point gap on 200 items is inside the interval), `ml-system-design:msd-llm-platform-eval-platform-agent-grading-gate` (5 trials give a wide interval; paired design)
4. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-grading-gate` (pass@5 = 99% against pass^5 = 8% for p = 0.6)
5. taught: `ai-eng:aie-agent-evals-answer` (score per constraint), `ai-eng:aie-investigation-eval-scoring` (five parts scored separately), `ai-eng:aie-regression-noise` (look at the items that flipped, not only the total)
6. taught: `ai-eng:aie-eval-cost-per-success` (success rate, pass^k, cost per success in one table), `ai-eng:aie-investigation-eval-scoring` (time and cost scored)
7. taught: `ai-eng:aie-investigation-eval-answer` (replay of resolved real incidents, not live)
8. absent for n = 5 (`ai-interview:aiq-regression-gate-stats` works the sign test only for 500 items; `ai-eng:aie-eval-sample-size-ci` gives the interval idea)
**Write these (points no card teaches):** 2 and 8 as one card, "same model, different agent: what moved the score": design (hold the model fixed, vary harness, tools or skills one at a time, an ablation table), a worked five-task example with the writer's numbers, and the small-n caveat in Mercor's words. Facts from `mc-sre` (Medic 0.79 against Momo 0.55 with the same model; five incidents; cost per alert; the retirement of one agent and $7.18 to $2.26). Which agent lacked which integration is open fact 2: the writer re-reads the post before stating it.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-investigation-eval-replay`, `ai-interview:aiq-regression-gate-stats`, `ml-system-design:msd-llm-platform-eval-platform-agent-grading-gate`, `ai-eng:aie-eval-cost-per-success`
**Known problems in cited cards (report, do not fix):** `aie-comparative-eval-ranking` is about votes between chatbots; it does not teach a paired comparison on a fixed task set, and must not be cited for it.
**Requires:** none · **Evidence:** `agent_questions.md` X26 (`mc-sre`)

---

## X26b · W3 · thin · home `ai-eng:t05.eval-investigation-agent` (existing; two cards added)

**Interviewer question:** "How do you stop an eval built from an incident from leaking the answer?" (X26, DERIVED from `mc-sre`.) Also: "How is an incident turned into an eval task?"
**What is screened:** world integrity, self-containment, and a task that is unambiguous.
**A strong answer contains (all points):**
1. Freeze the evidence at the responder's last action: everything the responder could see up to then, nothing learned afterwards.
2. Include evidence the human never queried, so the agent is not limited to the human's path.
3. Enforce the cut in the tools, not in the prompt.
4. Remove after-the-fact artefacts: the chat of the incident, the post-mortem, the rollback logs.
5. The agent has no access to the answer key, the grader or live systems; the task is self-contained.
6. Score zero if the required outputs are missing, or if the answer cites numbers that are not in the evidence.
7. An unambiguous task: the production prompt, exact output files and schemas.
8. Include "no problem" and "cannot tell" cases.
9. The answer key is what humans confirmed afterwards, not the first guess.
10. Pipeline: one reply in the alert thread starts a six-step build done by the agent itself (as Mercor's post describes it), with a human confirming the key.
**Coverage:**
1. mentioned: `ai-eng:aie-investigation-eval-replay` (cut data at the alert time, freeze a snapshot); cutting at the responder's last action is absent
2. absent
3. taught: `ai-eng:aie-investigation-eval-replay` (a time upper bound `until = alert time` implemented in the tool), `ai-eng:aie-investigation-eval-answer`
4. taught: `ai-eng:aie-investigation-eval-replay` (strip chat, post-mortem and rollback logs)
5. absent
6. mentioned: `ai-eng:aie-investigation-eval-scoring` (each cited line must exist in a tool result: `fabricated_evidence` counted by code); "zero when the required outputs are missing" is absent
7. mentioned: `ai-eng:aie-eval-task-anatomy` (instruction, environment, verifier, known-good solution; the first run fails if the instruction hides the tool); a production prompt reused as is and exact output schemas are absent
8. taught: `ai-eng:aie-investigation-eval-replay` ("no problem" returns "no anomaly found"; insufficient data returns "cannot determine")
9. taught: `ai-eng:aie-investigation-eval-answer` (root cause confirmed by the on-call engineer; only incidents with a confirmed cause)
10. absent
**Write these (points no card teaches):** 1, 2, 5, 6 (zero rule), 7 as one card, "freezing the world for an incident eval" (the cut at the responder's last action versus at the alert, including unqueried evidence, isolation from the key and grader, the missing-output rule, the production prompt and schemas). 10 as a second card, "from a closed incident to an eval task: the six steps" (only the steps `mc-sre` lists; the writer reads the post and numbers them as the post does; if the post lists fewer or different steps the card says so).
**Existing cards to read first (do not duplicate):** `ai-eng:aie-investigation-eval-replay`, `ai-eng:aie-investigation-eval-answer`, `ai-eng:aie-investigation-eval-scoring`, `ai-eng:aie-traces-to-eval-set`
**Known problems in cited cards (report, do not fix):** the replay card cuts at the alert time; Mercor's post cuts at the responder's last action. Both can be right, but the new card says which choice answers which question.
**Requires:** X23a · **Evidence:** `agent_questions.md` X26 (`mc-sre`)

---

## X26c · W3 · thin · home `ai-eng:t05.eval-investigation-agent` (existing; one card added)

**Interviewer question:** "What belongs in the grader?" (X26, DERIVED from `mc-sre`.)
**What is screened:** a grader built from many small checks, deterministic where possible, and tested.
**A strong answer contains (all points):**
1. The score is the average of graded checks; a check that does not apply to this task is left out, not guessed.
2. The agent writes defined outputs: a structured decision, observations for the shared board, a briefing for the on-call engineer; each output has its own checks.
3. Deterministic checks first; an LLM judge only where it cannot be avoided (the root cause).
4. Calibrate the judge against human labels.
5. Test the grader with known-correct and known-incorrect answers: the correct one scores 1.0, each wrong one fails only its own check (owned by `x-fleet-tasks` X9b point 5).
6. Per-check results tell you what to fix.
7. Evidence checks verify that cited numbers exist in the evidence.
**Coverage:**
1. absent
2. absent
3. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-grading-gate` (code assertions first, a judge only to fill gaps, 200 samples against human scores), `ai-eng:aie-code-assertions-functional` (what can be decided by code is not given to a model)
4. taught: `ai-eng:aie-judge-align-human` (agreement rate against the human-to-human rate), `ai-eng:aie-judge-reliable-practice` (version the judge, re-check against humans)
5. owned: `x-fleet-tasks` X9b point 5 (mentioned in `ai-interview:aiq-verifier-design`: run known-correct answers through the verifier to measure its recall)
6. taught: `ai-eng:aie-agent-evals-answer` (per-constraint 0/1 so a failure shows which requirement), `ai-eng:aie-investigation-eval-scoring`
7. taught: `ai-eng:aie-investigation-eval-scoring` (evidence lines looked up by id in the tool results)
**Write these (points no card teaches):** 1, 2 as one card, "a grader made of checks": the output files, the check list per output, the average with not-applicable checks left out and why guessing biases the score, an example score computed on four checks of which one is not applicable. Facts from `mc-sre`; the writer reads the post for the file names and the checks it lists and does not invent others (open fact 1).
**Existing cards to read first (do not duplicate):** `ai-eng:aie-investigation-eval-scoring`, `ai-eng:aie-agent-evals-answer`, `ml-system-design:msd-llm-platform-eval-platform-agent-grading-gate`, `ai-eng:aie-judge-align-human`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X26b · **Evidence:** `agent_questions.md` X26 (`mc-sre`)

---

## X22c · W4 · missing · home NEW `cdn-content:delivery.vpc-network` (parent `cdn-content:delivery`, title 「VPC 网络基础」)

**Interviewer question:** "Explain VPCs and private/public network connectivity." (reported Mercor screen, bank title, `prac-m-guide`, medium confidence.) "Explain a VPC: public vs private subnets, NAT, security groups, peering, endpoints." (X22, DERIVED.)
**What is screened:** whether the candidate can describe a cloud network and trace how a request or a response gets in and out.
**A strong answer contains (all points):**
1. A VPC is a private virtual network with its own address range (a CIDR block); it is split into subnets, normally one or more per availability zone.
2. What makes a subnet public is its route table: a route to an internet gateway (and the instances having public addresses); a private subnet has no such route.
3. A private subnet reaches the internet only outwards, through a NAT gateway that sits in a public subnet; nothing on the internet can start a connection in.
4. Security groups: stateful, attached to instances (network interfaces), allow rules only; network ACLs: stateless, attached to a subnet, allow and deny rules in order, so return traffic needs its own rule.
5. Private access to managed services through VPC endpoints, so the traffic does not cross the public internet (and does not pay NAT data charges).
6. Connecting networks: peering (two VPCs, not transitive, address ranges must not overlap), a transit gateway for many; VPN or a dedicated link for an office or a customer.
7. Address ranges must not overlap between networks you will connect, and not with a cluster's Pod and Service ranges.
8. Why sandboxes and workers sit in private subnets with controlled egress: an allow-list through a proxy or NAT, and a fixed egress address that a customer can put on their allow-list.
9. Debugging "cannot connect": DNS, route, security group, network ACL, listener on the port; "refused" means the host answered and nothing listens, a timeout means something dropped it.
10. (added by checker) Where the cloud lets you look: flow logs show accepted and rejected connections per interface, and a reachability analyser traces a path hop by hop without sending traffic; NAT gateway data charges and cross-zone transfer are the usual bill surprise.
**Coverage:**
1. absent
2. absent
3. absent
4. mentioned: `bagu:bagu-network-slow-1-layered` (a timeout points to a firewall or security group dropping the port), `k8s:k8s-pod-network-cni-exam` (security groups between nodes can block pod traffic across nodes); stateful versus stateless and where each is attached are absent
5. mentioned: `system-design:hi-c-sd-dynamodb-n13-security` (reach DynamoDB through a VPC endpoint so traffic stays off the public internet; one line)
6. mentioned: `ai-eng:aie-sbx-tenant-isolation-egress` (a dedicated private network with static egress IPs, peering to the customer's network); non-transitive peering and overlap are absent
7. mentioned: `k8s:k8s-pod-network-cni-exam` (the Pod range is set by the CNI plugin, the Service range by the API server, and they must not overlap); VPC-level overlap is absent
8. taught: `ai-eng:aie-sandbox-egress-modes` (allow-all, deny-all, allow-list; enforcement outside the sandbox), `ml-system-design:msd-agents-sandbox-service-network` (egress proxy, default deny, credentials injected by the proxy), `ai-eng:aie-sbx-tenant-isolation-egress` (fixed egress IP through a dedicated network)
9. taught: `bagu:bagu-network-slow-1-layered` (refused versus timeout; `nc -vz`; `ss`; `dmesg` conntrack), `k8s:k8s-pod-network-cni-exam`
10. absent (`cdn-content:delivery-aws-transfer-cost` was not opened by the checker; the writer reads it first and links it for the charges line)
**Write these (points no card teaches):** 1, 2, 3, 4, 5, 6, 7, 10 as two cards: (i) "a VPC drawn once": a diagram with CIDR, two zones, public and private subnets, route tables, internet gateway, NAT gateway, and the path of an outbound request and of an inbound one; (ii) "who may talk: security groups, network ACLs, endpoints, peering" with a comparison table and the four common mistakes (NAT in a private subnet, overlap, return traffic blocked by an ACL, a transitive-peering assumption). The names are AWS's; one line says where another cloud differs. The research read no AWS page: the writer reads the AWS VPC documentation before writing (open fact 3).
**Existing cards to read first (do not duplicate):** `ai-eng:aie-sbx-tenant-isolation-egress`, `ai-eng:aie-sandbox-egress-modes`, `bagu:bagu-network-slow-1-layered`, `k8s:k8s-pod-network-cni-exam`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** none · **Evidence:** `agent_questions.md` X22 (`prac-m-guide` title; posting "containers, CI/CD, monitoring and alerting")

---

## X22a · W4 · thin · home `cdn-content:delivery.terraform-kubernetes` (existing; three cards added)

**Interviewer question:** "How do you organise Terraform for several environments and teams?" "Two engineers run apply at once." "Someone changed a resource by hand." (X22, DERIVED; posting: "Provision and manage infrastructure as code using Terraform and at scale".)
**What is screened:** state management, blast radius and a safe plan-and-apply workflow.
**A strong answer contains (all points):**
1. State maps real resources to configuration, is refreshed before each operation, and is one-to-one with resource instances (`tf-state`).
2. State lives in a remote backend with locking and access control, never in version control, because it can contain secrets (`tf-state`).
3. Two applies at once: the backend lock makes the second wait or fail; a forced unlock is a last resort.
4. Split state by blast radius and rate of change (network, cluster, per service) so a plan is small and a mistake is contained; share values between states by outputs.
5. Modules with versioned inputs; each environment is its own state using pinned module versions.
6. The workflow: a plan reviewed on the pull request, apply from CI only, the reviewed plan is what is applied; no applies from laptops.
7. Drift: a scheduled plan finds hand-made changes; decide whether the change was an emergency or intended, then import or codify; never accept a destructive replacement just to make drift disappear.
8. Read a plan for replacements and deletions; protect critical resources with lifecycle rules.
9. Secrets do not go into plain variables or state outputs.
10. (added by checker) Pin provider and module versions and commit the dependency lock file, so a plan on Tuesday means what it meant on Monday; protect against accidental destruction (`prevent_destroy`, a reviewed plan that lists deletions).
**Coverage:**
1. mentioned: `cdn-content:delivery-terraform-plan-state` (reconcile desired configuration, refreshed state and the real resource); what state is and that it is one-to-one is absent
2. absent
3. absent
4. mentioned: `k8s:k8s-blast-radius-notes` (blast radius and splitting, for clusters); for Terraform state absent
5. absent
6. mentioned: `k8s:k8s-gitops-notes` (CI push versus pull: CI needs write access to the cluster, drift visible; Git as the source of truth), `cdn-content:delivery-cicd-promote-artifact` (build once and promote the same artifact); plan review and apply-from-CI absent
7. taught: `cdn-content:delivery-terraform-plan-state` (out-of-band edit: emergency or intentional, import or codify, review replacement blast radius, a plan is a proposal)
8. mentioned: `cdn-content:delivery-terraform-plan-state` ("lifecycle controls", replacement blast radius)
9. absent
10. absent
**Write these (points no card teaches):** 1, 2, 3, 9 as card (i) "Terraform state and the lock" (what it holds, why it is remote, what a lock does, why secrets in state are a risk); 4, 5 as card (ii) "splitting Terraform: states, modules, environments" (a worked layout for three environments and two teams, with the reason for each split); 6, 8, 10 as card (iii) "plan on the pull request, apply from CI" (the steps, what the reviewer reads in a plan). Facts for 1 and 2 from `tf-state` (https://developer.hashicorp.com/terraform/language/state); 3, 4, 5, 6, 8, 9 are general practice and the research marks them as not on that page: the writer reads the Terraform docs on backends, locking and workspaces first (open fact 4).
**Existing cards to read first (do not duplicate):** `cdn-content:delivery-terraform-plan-state`, `k8s:k8s-gitops-notes`, `k8s:k8s-gitops-exam`, `cdn-content:delivery-cicd-promote-artifact`
**Known problems in cited cards (report, do not fix):** the node `delivery.terraform-kubernetes` carries one Terraform card; the node summary lists modules and state, which no card teaches.
**Requires:** none · **Evidence:** `agent_questions.md` X22 (`tf-state`)

---

## X22b · W3 · missing · home NEW `k8s:p8.t02.large-cluster-limits` (parent `k8s:p8.t02`, title 「大集群的上限」)

**Interviewer question:** "What limits a single Kubernetes cluster and what do you do at 50,000 containers?" (X22, DERIVED from the posting "Manage and launch 10s of 1000s of containers".)
**What is screened:** documented limits, what breaks first before them, and when to add clusters.
**A strong answer contains (all points):**
1. The documented limits for a supported large cluster (Kubernetes docs, v1.38 text): at most 5,000 nodes, 110 pods per node, 150,000 pods and 300,000 containers in total (`k8s-large`).
2. Practical guidance from the same page: Event objects can go to a separate etcd; request cloud quota in advance and add nodes in batches with pauses, because providers rate-limit instance creation; large-cluster add-ons need higher resource limits or they are killed.
3. The arithmetic: 50,000 containers is inside the 300,000 limit (for one container per pod, 50,000 / 110 is about 455 nodes at the pod limit; the real node count follows the requests), so the count is not the first thing that breaks; the churn is: pod creation rate, scheduler throughput, API server and etcd write load from short-lived pods, image pulls.
4. Mitigation for short-lived work: do not create a pod per task; use Jobs that run many tasks, a pool of long-lived workers or warm sandboxes (owned by `x-fleet-tasks` X6a).
5. Add clusters for blast radius, quotas and regional capacity, not because of a count; the price is configuration, upgrade and observability across clusters.
6. Per-node agents whose API load grows with the number of nodes can take the control plane down (OpenAI 2024 incident).
7. Node provisioning is the slow step; node pools need a total limit so a bad metric cannot create nodes without bound.
**Coverage:**
1. absent
2. absent
3. absent
4. mentioned: `k8s:k8s-autoscale-layers-exam` (a spike in the queue: the slow step is the node), `k8s:k8s-kueue-notes` (admission before pods are created); the pod-per-task problem itself is `x-fleet-tasks` X6a
5. taught: `k8s:k8s-blast-radius-notes` (one big cluster shares API server, etcd, webhooks, CRDs and DNS; common splits; the new problems: consistent configuration, discovery, upgrade pace)
6. taught: `k8s:k8s-incident-openai-notes` (a telemetry service whose per-node API calls grow with cluster size took down most large clusters; DNS depended on the control plane), `k8s:k8s-launch-checklist-exam` (test on the largest cluster; roll out by cluster)
7. taught: `k8s:k8s-karpenter-notes` (`limits` on a NodePool), `k8s:k8s-autoscale-layers-exam` (no NodePool limit means a bad metric makes unbounded nodes: a billing incident)
**Write these (points no card teaches):** 1, 2, 3 as one card, "how big can one cluster be": the four documented limits, the arithmetic of point 3 done with the writer's numbers, and what breaks first. 4 is linked to the `x-fleet-tasks` X6a card, not repeated. Facts from `k8s-large` (https://kubernetes.io/docs/setup/best-practices/cluster-large/, the research read it on 2026-12-18); the writer re-reads the page for the current version's numbers.
**Existing cards to read first (do not duplicate):** `k8s:k8s-blast-radius-notes`, `k8s:k8s-incident-openai-notes`, `k8s:k8s-karpenter-notes`, `k8s:k8s-autoscale-layers-exam`
**Known problems in cited cards (report, do not fix):** the research row says "Ten to a hundred thousand containers therefore needs several clusters or pools"; that does not follow from the quoted limits (300,000 containers in one cluster). The card must say the limits are for a supported configuration, that 50,000 containers fit, and that the reason to add clusters is something other than the count.
**Requires:** none · **Evidence:** `agent_questions.md` X22 (`k8s-large`)

---

## X22d · W2 · covered · home `k8s:p7.t01.keda-karpenter` and `k8s:p8.t02.multi-tenancy-multi-cluster-blast-radius` (existing)

**Interviewer question:** "Resource allocation and system health for a fleet: requests and limits, bin packing, node pools by workload, per-tenant quota, autoscaler lag." (X22, posting: "manage resource allocation and system health".)
**What is screened:** basic Kubernetes capacity management.
**A strong answer contains (all points):**
1. Requests drive scheduling; limits throttle CPU and kill on memory; QoS classes.
2. Inflated requests make nodes look full and grow the cluster; right-size from observed usage.
3. Node pools by workload (CPU sandboxes versus GPU) through taints, labels, tolerations and node selectors.
4. Per-tenant quota and fair sharing (namespace quota, queue quota with borrowing).
5. Priority and preemption; disruption budgets for maintenance.
6. Autoscaler lag is why warm capacity is kept (headroom pods, warm pools); a node limit prevents runaway growth.
7. Health: pod status and probes, Ready versus Running, node pressure.
**Coverage:**
1. taught: `k8s:k8s-resources-notes`
2. taught: `k8s:k8s-requests-rightsizing-exam`
3. taught: `k8s:k8s-affinity-taints-notes` (taint plus label on the node pool, toleration plus selector on the pod)
4. taught: `k8s:k8s-tenant-baseline-exam` (`ResourceQuota`, `LimitRange`, default-deny network policy), `k8s:k8s-kueue-notes` (cohorts, borrowing, preemption inside a cohort)
5. taught: `k8s:k8s-priority-pdb-notes`
6. taught: `k8s:k8s-autoscale-layers-exam` (placeholder pods as headroom, node is the slow step), `k8s:k8s-karpenter-notes`
7. taught: `k8s:k8s-pod-status-exam` (judge by Ready, not Running), `k8s:k8s-events-exam`
**Write these (points no card teaches):** none. Reason: seven of seven points are taught; the posting line is covered by the cards above; leaf X22b adds the cluster-size limits and X6b of `x-fleet-tasks` covers warm pools for sandboxes.
**Existing cards to read first (do not duplicate):** the cards above
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X22b · **Evidence:** `agent_questions.md` X22 fourth bullet

---

## Summary table

| leaf | weight | status | home | cards to write (estimate) |
|---|---|---|---|---|
| X20a | 4 | thin | `ai-eng:t07.rate-limit-retry-fallback` | 1 |
| X20b | 3 | covered (owned by `x-backend` X13d) | `system-design:more.fu-async-handler-framework` | 0 |
| X20c | 3 | covered (owned by `x-fleet-tasks` X5a, X5b) | `agentic-system-design:agents.eval-fleet-scheduler` | 0 |
| X24a | 4 | thin | `system-design:more.observability` | 2 |
| X24b | 2 | covered | `system-design:more.observability` | 0 |
| X21a | 4 | thin | `ai-eng:t11.multi-tenant-quota-budget-cost-attribution` | 2 |
| X21b | 4 | thin | `ai-eng:t11.multi-tenant-quota-budget-cost-attribution` | 1 |
| X21c | 3 | thin | `ai-eng:t07.cost-model-input-output-cache-read-write` | 1 |
| X23a | 4 | thin | `sr-craft:t05.blameless-postmortem` | 1 |
| X23b | 3 | thin | NEW `sr-craft:t05.on-call-automation`; `sr-craft:t02.doc-review-lifecycle` | 2 |
| X25a | 3 | thin | `bagu:a.linux.k8s-pod`, `bagu:a.linux.general-method` | 1 |
| X25b | 3 | missing | NEW `sr-craft:t05.incident-pattern-casebook` | 5 |
| X26a | 3 | thin | `ai-eng:t05.eval-investigation-agent` | 1 |
| X26b | 3 | thin | `ai-eng:t05.eval-investigation-agent` | 2 |
| X26c | 3 | thin | `ai-eng:t05.eval-investigation-agent` | 1 |
| X22c | 4 | missing | NEW `cdn-content:delivery.vpc-network` | 2 |
| X22a | 4 | thin | `cdn-content:delivery.terraform-kubernetes` | 3 |
| X22b | 3 | missing | NEW `k8s:p8.t02.large-cluster-limits` | 1 |
| X22d | 2 | covered | `k8s:p7.t01.keda-karpenter` | 0 |

Families: X20 (three leaves), X21 (three), X22 (four), X23 (two), X24 (two), X25 (two), X26 (three). X23 and X25 are fully reasoned already by the vault; their leaves write only the worked example, the ladder, the permissions table and the five cases. Total cards to write: 26 (estimate; one card per numbered group in each "Write these").

## Proposed new nodes (ready to paste)

`skeleton/k8s.yaml`, under `id: p8.t02` children (sibling of `p8.t02.multi-tenancy-multi-cluster-blast-radius`):

```yaml
    - id: p8.t02.large-cluster-limits
      title: 大集群的上限：节点数、Pod 数与先出问题的是什么
      summary: 文档给出的上限（节点、每节点 Pod、总 Pod、总容器）；五万个容器远在上限之内，先出问题的是创建速率、调度吞吐和 API server 写入；什么时候该加集群。
      core: false
      requires: [p8.t02.multi-tenancy-multi-cluster-blast-radius]
```

`skeleton/cdn-content.yaml`, under `id: delivery` children (after `delivery.aws`, before `delivery.terraform-kubernetes`):

```yaml
  - id: delivery.vpc-network
    title: VPC 网络基础（VPC, Subnets, NAT, Security Groups, Endpoints）
    summary: 地址段与子网、路由决定公有还是私有、NAT 网关、安全组与网络 ACL 的区别、VPC 终端节点、对等连接与地址重叠；沙箱为什么放在私有子网并控制出口。
    requires:
    - delivery.aws
```

`skeleton/sr-craft.yaml`, under `id: t05` children:

```yaml
  - id: t05.on-call-automation
    title: 值班自动化：从告警去重到自动处置的阶梯
    summary: 去重分组、补上下文、只读诊断、提出修复、批准后执行、窄范围自动执行；每一级的护栏与度量；严重度决定谁被通知、哪些告警值得自动调查。
    core: false
    requires: [t05.on-call-practice, t05.eliminating-toil, t05.alert-quality]
  - id: t05.incident-pattern-casebook
    title: 事故类型案例集：症状、第一步检查、原因类别与预防
    summary: 共享存储写满、开关对整个组织生效、已接受但从未启动、迁移后缺少基础记录、单个租户积压被当成平台故障；每个案例给出第一步检查和消除这一类事故的做法。
    core: false
    requires: [t05.effective-troubleshooting]
```

No new nodes in `ai-eng`, `system-design`, `bagu`, `ml-system-design`: every other home above is an existing node (`t07.rate-limit-retry-fallback`, `t11.multi-tenant-quota-budget-cost-attribution`, `t07.cost-model-input-output-cache-read-write`, `t05.eval-investigation-agent`, `more.observability`, `a.linux.k8s-pod`, `a.linux.general-method`, `delivery.terraform-kubernetes`, `t05.blameless-postmortem`, `t02.doc-review-lifecycle`).

## Open facts (the research lacks these; do not guess)

1. The five incidents of `mc-sre` (X25b) are known only through one-line summaries in `agent_questions.md`; severities, durations, causes and the exact six steps that build an eval task (X26b point 10) and the output file names and checks (X26c) must be read from https://www.mercor.com/blog/offline-evaluations-sre-agent/ before the cards are written.
2. Which of the two agents (Medic or Momo) lacked the PostHog integration is not clear from the research row ("Medic lacked PostHog so it could not recommend a feature-flag change" next to "Medic 0.79 vs Momo 0.55"); the writer re-reads the post (X26a).
3. The Kubernetes documentation on security contexts, file ownership on volumes and read-only root file systems (X25a point 6) and the AWS VPC documentation (X22c: subnets, route tables, NAT gateway placement, security group and network ACL behaviour, endpoint types, peering limits) were not read by the research.
4. Terraform backends, state locking behaviour, workspaces, apply parallelism and how a forced unlock works are not on the `tf-state` page the research read (X22a points 3 to 6, 8, 9).
5. `k8s-large` was read for v1.38 text; the numbers in X22b are those of that page and must be checked against the current page.
6. Terminal-Bench 2.0 cost figures (X21c point 2: about $1 to $100 per full run; one task near 100 million tokens) are in the research row from `tb2`; the writer re-reads the paper (arXiv 2601.11868) for the exact statement.
7. Provider prices (fresh input, cache read, cache write, output) change; no price is written on any card, and the cards say where to read them (X21a point 6).
8. What Mercor means by "RCCA" is not defined on any page the research read; the card defines it as root cause and corrective action and says it is the posting's word (X23a point 9).
9. Which tools Mercor's engineers use for on-call automation, code review and design discussions is not in the research; the candidate's own answer is the private units' (X23b).
10. The period unit of Mercor's cost figures is inconsistent in the research row: "weekly $8,295 to $345" beside "monthly alerts 1,156 to 153"; 1,156 x $7.18 is about $8,300 and 153 x $2.26 is about $346, so both figures cover the same period. The writer takes the period from the post.
11. The numeric target for the gateway backlog and the step size of the per-model limit are not in the research (owned by `x-fleet-tasks` X5b, open fact 9 there); X20a writes the rule and no number.

## Check log

Pass 1 (this file). Method: read the research rows X20 to X26, section 5 drills D8, D11, D17, section 6 posting lines and the sources table (`mc-sched`, `mc-contracts`, `mc-sre`, `tb2`, `tf-state`, `k8s-large`); read the three sibling unit files (`x-sched`, `x-fleet-tasks`, `x-backend`) for overlap; searched the vault by meaning in English and Chinese (retry budget, AIMD, 429, circuit breaker, load shedding, Terraform, state, VPC, subnet, NAT, security group, 5,000 nodes, postmortem, RCA, on-call, runbook, alert quality, correlation id, traceparent, queue age, reconcile, stuck, effective-dated, cost per success, cache read, price table, paired comparison, replay) over `ai-eng`, `ai-interview`, `ai-dev`, `ai-literacy`, `ai-industry`, `llm-inference`, `ml-system-design`, `system-design`, `bagu`, `kafka`, `k8s`, `sr-craft`, `test-release`, `python`, `low-level-design`, `cdn-content`, `payments`, `career`, `pl`, `under-the-hood` and `vercel-deck`; opened and read every card cited.

Judgements I am least sure of (a checker should reopen these first):
1. X20a point 2 is `taught`: `bagu-rate-limit-algorithms-4` teaches concurrency = QPS x latency with numbers, but not the step from a provider's tokens-per-minute limit to a worker count; I count the mechanism as taught and the worked step as part of the one card.
2. X21a point 5 is `taught` through `craft-effective-dated-versions-1` and `-3` (a fee-rate schedule); the transfer to a token price table is one line in the new card, not a new teaching.
3. X25a point 3 is `taught` although no card says "shared storage" or "quota"; the cards teach "all instances together, look at what they share" (`bagu-general-method-2`) and the disk-full diagnosis.
4. X26a point 3 is `taught` by `aiq-regression-gate-stats` (paired z, sign test); it teaches the test for a regression gate, not for comparing two agents, but the mechanism is the same.
5. X23a point 3, symptom versus cause: `mentioned` only (`src-effective-troubleshooting`: correlation taken as cause); `src-ts-hypothesis-matrix` also teaches the habit, but not under that name.

Not done on purpose: no web; no card text of `uth-os-net-tcp-2-aimd` beyond its first sections (read for the AIMD part only); `msd-llm-platform-autoscaling-signals` was opened but is about GPU replica counts and is not cited; `aie-logging-privacy-retention` was not opened (named in a coverage line only as the skeleton node, with the point covered by a card I did open).

### Checker pass (2026-12-18, independent)

Opened and read: `agent_questions.md` X20 to X26; `bagu-rate-limit-algorithms-4-qps-vs-concurrency`, `aiq-regression-gate-stats`, `aie-rate-limit-429-retry-fallback`, `craft-effective-dated-versions-1` (3 not reopened beyond its title and the writer's reading), `bagu-general-method-2-locate-layer`, `bagu-disk-full-1-df-du-lsof`, `src-effective-troubleshooting`, `src-ts-hypothesis-matrix`, `src-alert-quality`, `aie-investigation-eval-replay`, `hi-x-unknown-outcome-and-reconciliation-1-mechanism`, `msd-llm-platform-inference-service-metering`, `delivery-terraform-plan-state`, `aie-quota-budget-attribution` (grep). Completeness: every X20-X26 prompt in the research appears in a leaf (X20 x3, X21 x3, X22 x5 prompts across four leaves, X23 x4, X24 x2, X25 x5 as cases, X26 x3); no family or prompt was dropped. The five least-sure items:
1. X20a point 2: DOWNGRADED taught to mentioned and added to "Write these". Little's law is taught; the tokens-per-minute to worker-count step is in no card (the 429 card only lists RPM, ITPM, OTPM).
2. X21a point 5: kept taught. Card 1 teaches look-up by the event's own time, integer basis points and late events; card 3 (per the writer) the adjustment line. The token price row is the same mechanism with four rates; the new card says so in one line.
3. X25a point 3: kept taught. `bagu-general-method-2` says "all instances slow together: look at the shared dependency or last change"; `bagu-disk-full-1` has directory quota and 80% alerts. The words "shared storage" are not needed.
4. X26a point 3: kept taught; the card states paired comparison of two systems on one question set. The tiny-n case is new point 8 (absent).
5. X23a point 3: DOWNGRADED to mentioned (already so worded); added to "Write these" as a table in the worked RCCA card. The alert cards use symptom versus cause for paging only.
Changes made: X20a point 2 downgraded; X20a point 11 added (fallback, taught by `aie-rate-limit-429-retry-fallback`); X21a point 12 added (real-time counter for hard caps, taught); X23a point 3 downgraded and added to the write list; X22a point 10 added (provider and module version pinning, lock file, `prevent_destroy`, absent) and put in card (iii); X22c point 10 added (flow logs, reachability analyser, NAT and cross-zone charges, absent); X26a point 8 added (sign test with five tasks, absent) and X26a point 3 annotated; header counts recomputed (153 points: 78 taught, 40 mentioned, 27 absent, 8 sibling). Homes: the existing node ids were checked against the writer's reading and the NEW nodes have parents that the file's YAML names (`p8.t02`, `delivery`, `t05`); Home check done in pass 2: every existing home id and parent (and the `requires` ids `t05.eliminating-toil`, `t05.alert-quality`, `t05.on-call-practice`, `t05.effective-troubleshooting`) exists in its skeleton; the only ids not found are `agentic-system-design:agents.eval-fleet-scheduler` and `system-design:more.fu-async-handler-framework`, which are NEW nodes proposed by sibling units `x-fleet-tasks` and `x-backend` (the writer must confirm they landed before filing cards there). No private facts and no company talk outside named examples were found; Mercor appears only as a named example with a source tag. Cards to write estimate: +1 card-section worth (X22a card iii, X22c card ii, X26a card, X23a card, X20a card each gain a point, no new card). Total cards unchanged at 26.
