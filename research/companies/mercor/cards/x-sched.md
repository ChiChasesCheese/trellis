# Unit `x-sched`: scheduler and workflow design, the 60-minute build, code review, orchestrators, practical drills
Nodes the writer will own: existing `system-design:sd.problem-breakdowns.job-scheduler.answer`, `system-design:sd.problem-breakdowns.job-scheduler.beyond`, `system-design:more.fu-job-scheduler`, `system-design:sd.patterns.multi-step-processes.beyond`, `low-level-design:problems.components.task-scheduler`, `low-level-design:parsing-io.formats`, `low-level-design:rounds.code-review`, `code-core:round.formats`; NEW `system-design:more.fu-workflow-scheduler`, `low-level-design:problems.components.workflow-task-scheduler`, `low-level-design:problems.backend-drills` with 12 children (YAML at the end).
Leaves: 27. Points to write: 58. Points already taught: about 105 (counted from the `taught:` lines below; the recount is in the Check log).

Method note. The vault is already rich here: `system-design` holds a full job-scheduler corpus (answer, points, follow-ups, long-running-tasks, Temporal), `python:craft.*` holds the claim / single-flight / idempotency / fencing / lazy-heap / DAG patterns, `low-level-design` holds the Amazon task-scheduler and DAG-runner cards and the bug-bash round. I opened and read every card cited. What is missing is mostly (a) the DAG-specific parts the existing job-scheduler answer excludes ("不做 DAG"), (b) assembled spoken answers for the reported prompts, (c) Airflow / Dagster specifics, (d) CSV-review details, (e) runnable drills. Card ids are `<domain>:<file name without .md>`. All `premium/` system-design cards are local-only; new cards in that domain follow the same rule.

General rule for every card written from this file: no company talk. Mercor's scheduler post, Contracts rewrite and "Kafka in flight, no Temporal" are named examples with numbers only in the `industries` branch (unit `industry`); general cards say "a team that already runs Kafka and has no workflow engine".

---

## X1a · W5 · thin · home `system-design:sd.problem-breakdowns.job-scheduler.answer` (follow-ups in NEW `system-design:more.fu-workflow-scheduler`)
**Interviewer question:** "Design a Distributed Task and Workflow Scheduler with DAG Dependencies" (Mercor onsite, 45 min, Dec 2026, `prac-m-onsite`, `prac-m-dag`; paraphrase). Follow-up: "How would you backfill 30 days of a daily workflow without overloading workers?"
**What is screened:** can you start a workflow once per schedule slot, keep a durable run record, and say what happens with overlap, downtime and backfill.
**A strong answer contains (all points):**
1. Clarify first: schedule types (cron, fixed interval, one-off); may a task run twice if a worker dies; peak workflow and task volume; start-time precision; overlap policy per workflow; after an hour of downtime run every missed occurrence or only the latest.
2. Data model: workflow definition (a DAG, versioned), schedule, run with unique key `(workflow_id, scheduled_for)`, task_run per node, attempt per try; explicit state machines for run and task (task states: pending, ready, leased, running, succeeded, failed, skipped, cancelled; the run state is derived from them).
3. A run pins the DAG definition version that was current when it started, so editing the DAG never changes runs in flight.
4. Trigger exactly once: every scheduler instance may poll `next_fire_at`; the unique key on the run row makes the second insert fail; leader election is the alternative and needs fencing.
5. Advance `next_fire_at` in the same transaction that creates the run; next occurrence computed from the scheduled time, not from finish time.
6. Missed occurrences: policy field run-all / run-latest / skip, default latest; each run receives its own `scheduled_for` so a catch-up run processes its own interval.
7. Overlap policy: allow / skip / queue / replace (cancel the old one and start the new), default stated and logged.
8. Time zones: store cron plus IANA zone, compute in UTC, rule for the missing and the repeated hour.
9. Backfill is a separate throttled job: a date range expands to runs lazily, with its own concurrency cap, lower priority than live runs, resumable from a checkpoint, and each backfilled run carries its own `scheduled_for`.
11. Run history is bounded: terminal runs are archived and expire from the hot table, so scans touch only recent rows. (Added by the second check; see Coverage 11.)
10. Changing a live workflow: pause or disable stops new triggers and leaves runs in flight alone; editing the schedule or the DAG creates a new version and recomputes `next_fire_at`; a maximum lateness drops catch-up runs too old to matter. (Added by the check: the next question after "a run pins its version".)
**Coverage:**
1. taught: `system-design:hi-c-sd-job-scheduler-n02-requirements` (functional and non-functional requirements), `system-design:hi-c-sd-job-scheduler-x08-misfire`, `code-core:cc-round-comm-questions-that-pay` (how to ask)
2. taught (Job / Run / attempt, run key from job and time; the `skipped` and `cancelled` task states of a DAG are not in these cards and are written in the X1c card): `system-design:hi-c-sd-job-scheduler-n04-job-vs-execution`, `system-design:hi-pt-job-scheduler-cron-history-3-fencing-protocol`, `system-design:hi-ans-job-scheduler-02-create-materialize`
3. mentioned: `ml-system-design:msd-agents-durable-workflow-versioning` and `ai-eng:aie-durable-deploy-inflight-runs` (both opened) teach pinning in-flight runs to the start-time code version for a replay engine; neither applies it to a DAG definition table, and the existing answer says "不做 DAG" (`hi-ans-job-scheduler-01-overview`)
4. taught: `system-design:hi-ans-job-scheduler-02-create-materialize` (run_id from job and scheduled_for, duplicate materialising is a no-op), `system-design:hi-pt-job-scheduler-cron-history-6-cas-dispatch`, `system-design:hi-c-sd-job-scheduler-x10-scanner-ha` (leader versus shards), `system-design:hi-c-sd-notification-system-x11-ha-cron`
5. taught: `system-design:hi-pt-job-scheduler-cron-history-4-materialize-next`, `system-design:hi-ans-job-scheduler-02-create-materialize`, `low-level-design:problems-task-scheduler-fixed-rate-vs-fixed-delay`
6. taught: `system-design:hi-pt-job-scheduler-cron-history-9-cron-semantics`, `system-design:hi-c-sd-job-scheduler-x08-misfire`
7. taught: `system-design:hi-pt-job-scheduler-cron-history-9-cron-semantics` (allow / skip / cancel old), `system-design:hi-ans-job-scheduler-02-create-materialize` (allow / skip / queue)
8. taught: `system-design:hi-c-sd-job-scheduler-x07-dst`
9. mentioned (re-opened in the second check, still no mechanism; related arithmetic for sizing the cap: `system-design:hi-c-sd-metrics-monitoring-x03-catchup-math`, catch-up time = downtime x u / (1-u), so a backfill at high utilisation never catches up): `system-design:hi-c-sd-job-scheduler-x08-misfire` ("补跑多个时要限速"), `system-design:hi-ans-job-scheduler-02-create-materialize` ("补跑要限速"); no card gives the mechanism
10. mentioned: `system-design:hi-ans-job-scheduler-02-create-materialize` ("停用任务": disabled job, materialised runs cancelled at scan or claim), `system-design:hi-c-sd-job-scheduler-x08-misfire` (maximum lateness field); pause semantics and schedule-edit recompute are absent
11. taught: `system-design:hi-ans-job-scheduler-06-scale-history` (hot table of recent runs, terminal runs archived to S3, TTL delete after 7 days; run-history retention is the follow-up to "a durable run record"). (Added by the second check.)
**Write these (points no card teaches):** 3, 9 and 10 (10 goes into the point-3 card; no mechanism beyond the cited cards). Point 3 may name the pinning cards above as the same idea in another engine. Point 3: a run snapshots the definition (or definition id plus version) at creation; edits create a new version; a run in flight keeps its version; say what a mid-run edit must not do (add or remove a node of a running run). Point 9: backfill as its own job: range to run list generated in chunks, concurrency cap separate from live runs, priority below live, resumable (checkpoint = last scheduled_for completed), idempotent through the run unique key (re-running a range creates nothing twice), operator can pause; the 30-day daily example = 30 runs, cap 3, so about 10 waves; tell the interviewer the cap comes from the downstream's capacity. Facts from `agent_questions.md` X1 and the existing cards above.
**Existing cards to read first (do not duplicate):** `system-design:hi-ans-job-scheduler-02-create-materialize`, `system-design:hi-ans-job-scheduler-03-dispatch`, `system-design:hi-pt-job-scheduler-cron-history-9-cron-semantics`, `system-design:hi-c-sd-job-scheduler-x08-misfire`
**Known problems in cited cards (report, do not fix):** overlap default conflicts: `hi-pt-job-scheduler-cron-history-9-cron-semantics` says default skip, `hi-ans-job-scheduler-02-create-materialize` says allow is the default. The research (X1) leaves the default to the candidate; a new card should say "state your default and why".
**Requires:** none · **Evidence:** `agent_questions.md` X1, section 3 table (`prac-m-onsite`, `prac-m-dag`)

## X1b · W5 · covered · home `system-design:sd.problem-breakdowns.job-scheduler.answer`
**Interviewer question:** same prompt as X1a; probes "tasks handed to workers that claim them under leases", "retry failed tasks", "what if a worker dies".
**What is screened:** leases with fencing, at-least-once delivery, idempotent tasks.
**A strong answer contains (all points):**
1. Claim with a conditional update (or `SKIP LOCKED`); the claim returns an expiry and a fencing token (the attempt number).
2. Heartbeats extend the lease, tied to real progress; a dead worker is "detected" only by the lease running out.
3. Every result write is conditional on the token, so a stale worker cannot overwrite the new attempt.
4. Dispatch is at-least-once; tasks must be idempotent, key built from run id and task id, not from attempt.
5. Fencing covers only writes to your own store; an external side effect needs the downstream's idempotency key.
6. Retry is a later due time with backoff and jitter; after the limit the task is dead and an alert fires.
7. A poison task (always fails, or kills the worker every time) is stopped by an attempt limit and a non-retryable error class, not retried forever. (Added by the check.)
**Coverage:**
1. taught: `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing`, `system-design:hi-ans-job-scheduler-04-worker-crash`, `system-design:hi-c-sd-dealing-with-contention-b01-skip-locked`
2. taught: `system-design:hi-c-sd-long-running-tasks-y01-reclaim-compare`, `system-design:hi-ans-job-scheduler-04-worker-crash` (renewal bound to progress), `system-design:hi-c-sd-long-running-tasks-x04-heartbeat-interval`
3. taught: `system-design:hi-c-sd-job-scheduler-b02-fencing`, `python:craft-generation-token-stale-detection-2-lease-attempt`, `python:craft-generation-token-stale-detection-5-scales-fencing`, `ai-eng:aie-durable-lease-expiry-answer`
4. taught: `system-design:hi-c-sd-job-scheduler-n13-idempotency`, `system-design:hi-pt-job-scheduler-cron-history-7-lease-fencing`
5. taught: `system-design:hi-c-sd-job-scheduler-b02-fencing` ("局限"), `ai-eng:aie-durable-lease-expiry-answer` (external system that ignores the fence)
6. taught: `system-design:hi-pt-job-scheduler-cron-history-8-retry-unified`, `system-design:hi-ans-job-scheduler-05-run-states-retry`, `system-design:hi-c-sd-job-scheduler-x05-retry-storm`, `python:craft-retry-backoff-dead-letter-2-transient-vs-permanent`
7. taught: `system-design:hi-c-sd-long-running-tasks-x05-poison`, `python:craft-retry-backoff-dead-letter-2-transient-vs-permanent`
**Write these:** none.
**Existing cards to read first:** `system-design:hi-c-sd-long-running-tasks-y01-reclaim-compare`, `system-design:hi-ans-job-scheduler-04-worker-crash`
**Known problems in cited cards:** `hi-ans-job-scheduler-04-worker-crash` argues "no database lease" (queue visibility is the only liveness check) while `y04-db-lease-fencing` builds the database-lease design; both are correct for different stacks, a new answer card must say which one it assumes.
**Requires:** X1a · **Evidence:** `agent_questions.md` X1 (leases and fencing bullets)

## X1c · W5 · thin · home NEW `system-design:more.fu-workflow-scheduler`
**Interviewer question:** "run a task only after its dependencies finish; what happens to downstream tasks when one fails; how do I cancel a running workflow cleanly?" (X1 follow-ups, `prac-m-dag`)
**What is screened:** DAG readiness at scale, failure policy, cancellation.
**A strong answer contains (all points):**
1. Each task keeps a count of unfinished dependencies; readiness is O(fan-out), not a graph scan.
2. In a database-backed scheduler the decrement happens in the same transaction as the upstream task's success write, and the task becomes ready when the count reaches zero (conditional update so two finishing parents cannot both fire it).
3. Failure policy per workflow or per edge: skip downstream, run anyway, fail the whole run; a skipped task is a recorded state, and its own dependents are skipped in turn.
4. Detect cycles and unknown dependency names at definition time (Kahn), report the concrete cycle; de-duplicate repeated edges before counting.
5. Readiness is event driven (all dependencies succeeded), not time driven; a scheduler has two discovery mechanisms.
6. Cancel: set a flag on the run, stop leasing new tasks, ask running tasks to stop at the next heartbeat, mark leftovers cancelled, kill at lease expiry; finishing and cancelling race, so the transition is conditional.
7. Re-run after a failure: a failed run resumes from the failed task (reset it and its skipped descendants, keep the succeeded tasks, new attempt on the same run) instead of restarting. (Added by the check: the usual follow-up to the failure policy.)
8. Data between tasks: small values on the task_run row, large ones as a pointer to object storage; a downstream task reads its parents' outputs by id. (Added by the check; the Airflow counterpart is XCom, X19a.)
**Coverage:**
1. taught (in memory): `low-level-design:amz-dag-runner-stage1-kahn-in-code`, `python:craft-dependency-graph-cycle-detection-1-kahn-and-the-concrete-cycle`, `python:craft-dependency-graph-cycle-detection-6-pure-scheduler-and-async-shell` ("上万任务时改维护入度计数，完成时给依赖者减一")
2. absent (database version: counter column, transactional decrement, conditional becomes-ready). The reading `vault/domains/system-design/readings/problems/solution-job-scheduler.md` says "依赖计数器" in one clause with no mechanism; it is not a card
3. mentioned: `python:craft-dependency-graph-cycle-detection-6-pure-scheduler-and-async-shell` (failure skips transitive dependents only, "一个失败全部取消在这里是错的"), `low-level-design:amz-dag-runner-parallel-failure-skips-descendants`; the other policies (run anyway, fail run) are absent
4. taught: `low-level-design:amz-dag-runner-common-mistake-no-length-check`, `low-level-design:amz-dag-runner-cycle-report-walk-prerequisites`, `low-level-design:amz-dag-runner-code-review-duplicate-edge-indegree`, `python:craft-dependency-graph-cycle-detection-5-across-problems-and-scales` (static check at submission)
5. taught: `system-design:hi-sdx-fu-job-scheduler-dag-event-due`
6. taught (engine level): `ml-system-design:msd-agents-durable-workflow-versioning` (cancel is an event, checked at step boundaries, race with completion by conditional update), `system-design:hi-pt-github-cicd-workflow-9-cancel` (CANCELLING, signal in heartbeat response, final state by report or lease timeout), `ai-eng:aie-hitl-cancel-mid-run` (cooperative cancel)
7. absent (searched "从失败处重跑", rerun failed, clear downstream, 只重跑 over system-design, python, ai-eng, bagu, low-level-design: hits are test-platform and batch-API cards about other things)
8. absent
**Write these:** 2, 3, 7, 8. Point 7: the resume rule (what is reset, what is kept, why the run key stays the same; kept tasks are not re-executed, re-executed ones are fenced by the new attempt number). Point 8: where an output lives, a size threshold, pointer plus expiry. Point 2: schema `task_run(run_id, task_id, unmet int, state)`; on success `UPDATE task_run SET unmet = unmet-1 WHERE task_id IN (children) ` in the same transaction as the success write; children with `unmet = 0 AND state='pending'` flip to `ready` by conditional update; why same transaction (crash between the two leaves a child stuck forever); the idempotency of re-delivery (a success reported twice must not decrement twice: decrement guarded by the parent's own state change). Point 3: three policies with when each is right (skip: normal ETL; run anyway: cleanup/notify tasks; fail run: strict), recorded as `skipped` with a reason; run summary counts. Source: X1 strong-answer bullets; Airflow trigger-rule names only if the writer reads the Airflow docs (open fact 3).
**Existing cards to read first:** `python:craft-dependency-graph-cycle-detection-6-pure-scheduler-and-async-shell`, `python:craft-dependency-graph-cycle-detection-7-async-shell-over-scheduler`, `system-design:hi-sdx-fu-job-scheduler-dag-event-due`, `ml-system-design:msd-agents-durable-workflow-versioning`
**Known problems in cited cards:** `hi-sdx-fu-job-scheduler-dag-event-due` says "查哪些下游步骤把它列为依赖，全部依赖都已成功才放进分发路径" without a counter or a transaction; it is correct but is the O(deps) scan the research asks you to improve on.
**Requires:** X1a · **Evidence:** `agent_questions.md` X1 (DAG readiness, overlap and cancellation bullets), drill D10

## X1d · W4 · covered · home `system-design:sd.problem-breakdowns.job-scheduler.beyond`
**Interviewer question:** "What changes if some tasks take seconds and others take ten hours?" (X1 follow-up)
**What is screened:** head-of-line blocking, heartbeats instead of long fixed timeouts.
**A strong answer contains (all points):**
1. Separate queues or worker pools by expected duration so ten-hour tasks cannot starve second-long ones; route by declared duration, unknown goes to the fast queue and moves on timeout.
2. Heartbeats with progress instead of one long timeout; failure is noticed in seconds, the retry continues from the checkpoint.
3. Long work is split into chunks or stages (each stage its own run, DAG) so progress survives a crash.
4. Deploys and scale-down: SIGTERM stops taking work, checkpoint, hand the task back.
**Coverage:**
1. taught: `system-design:hi-c-sd-long-running-tasks-n14-mixed-workloads`, `system-design:hi-c-sd-long-running-tasks-x08-head-of-line`
2. taught: `system-design:hi-c-sd-long-running-tasks-x04-heartbeat-interval`, `system-design:hi-c-sd-long-running-tasks-y05-temporal-activity-retry`, `system-design:hi-pt-job-scheduler-cron-history-10-long-multistage`
3. taught: `system-design:hi-pt-job-scheduler-cron-history-10-long-multistage`
4. taught: `system-design:hi-c-sd-long-running-tasks-b04-graceful-shutdown`, `system-design:hi-ans-job-scheduler-05-run-states-retry`
**Write these:** none.
**Requires:** X1b · **Evidence:** `agent_questions.md` X1 ("Long tasks")

## X1e · W4 · thin · home `system-design:sd.problem-breakdowns.job-scheduler.beyond`
**Interviewer question:** "How do you know the scheduler is healthy? What do you alert on?" (X1 "scale and operator metrics")
**What is screened:** operator mindset; the quiet failure (nothing fires) is the dangerous one.
**A strong answer contains (all points):**
1. Trigger path and dispatch path scale separately (a few scanners sharded by key range; many stateless workers).
2. Queue depth, and the age of the oldest ready task, as the first signal (not CPU).
3. Schedule lag: time a run actually started minus its due time, per percentile; the alert that catches a dead scanner.
4. Lease-expiry rate: leases that ran out per minute; a spike means workers are dying or heartbeats are too tight.
5. Retries per task and dead-letter count by cause; a growing dead-letter queue means a bug.
6. A heartbeat of the scheduler itself: "no scan finished in N minutes" pages, because silence looks like health.
**Coverage:**
1. mentioned: `system-design:hi-c-sd-job-scheduler-x10-scanner-ha` (sharded scanners), `system-design:hi-c-sd-job-scheduler-n10-queue-workers` (workers); the two-path argument is not stated
2. taught: `system-design:hi-c-sd-long-running-tasks-x07-black-friday-queue` ("队列深度、最老任务的等待时间、失败率"), `system-design:hi-c-sd-long-running-tasks-n13-backpressure`
3. absent (as a defined metric); `system-design:hi-ans-job-scheduler-03-dispatch` alerts on cursor lag > 2 minutes, close but not the metric
4. absent
5. taught: `system-design:hi-c-sd-long-running-tasks-x05-poison` (DLQ depth and growth rate)
6. taught: `system-design:hi-c-sd-job-scheduler-x10-scanner-ha` ("超过 N 分钟没有扫描完成就报警"), `system-design:hi-ans-job-scheduler-03-dispatch`
**Write these:** 1 (one sentence in the card), 3 and 4: define schedule lag and lease-expiry rate with a worked number (due 10:00:00, started 10:00:07 = lag 7 s; p99 target from the 2-second precision in the existing answer), what each alert implies and the first thing to check; fold 1 into the same card. One card.
**Existing cards to read first:** `system-design:hi-ans-job-scheduler-03-dispatch`, `system-design:hi-c-sd-long-running-tasks-x07-black-friday-queue`, `ai-eng:aie-sbx-multitenant-answer` (queue-time p95 table; sandbox example, do not copy)
**Requires:** X1b · **Evidence:** `agent_questions.md` X1 last bullet; X24 belongs to `x-ops`

## X1f · W5 · missing · home NEW `system-design:more.fu-workflow-scheduler`
**Interviewer question:** the whole 45-minute prompt of X1a, answered in order.
**What is screened:** a time-boxed route that reaches the deep dives.
**A strong answer contains (all points):**
1. A 45-minute route: 0-5 requirements and numbers, 5-15 entities and API, 15-30 architecture (trigger, dispatch, DAG readiness), 30-45 two deep dives (leases and fencing; overlap/missed/backfill) plus failure modes.
2. The delta from the existing cron job-scheduler answer: this prompt puts the DAG, run versioning, overlap policy and backfill in scope, which the existing answer excludes; trigger and lease machinery are reused, the readiness counter and failure policy are new.
**Coverage:**
1. mentioned: `system-design:hi-c-sd-job-scheduler-n01-whole-answer` (a 60-minute route for the cron variant), `system-design:hi-ans-job-scheduler-01-overview`
2. absent
**Write these:** 1 and 2 as one answer card with a time table, what to say in each slot, and the "what we deliberately leave out" list. Facts only from X1 and the cards of X1a-X1e; no new mechanism.
**Existing cards to read first:** `system-design:hi-ans-job-scheduler-01-overview`, `system-design:hi-c-sd-job-scheduler-n01-whole-answer`, `system-design:hi-c-sd-job-scheduler-n14-levels`
**Requires:** X1a, X1b, X1c, X1d, X1e · **Evidence:** `agent_questions.md` X1, section 7 rank 1

---

## X2a · W4 · thin · home `system-design:more.fu-job-scheduler`
**Interviewer question:** "Design a job scheduler service where clients submit jobs made up of one or more tasks and the service runs them asynchronously on a worker pool; submitting returns a job id at once" (Mercor onsite, Nov 2026, `prac-m-job`; paraphrase). Follow-up: "How do the data model and task release change if tasks form a dependency graph?"
**What is screened:** API contract of an async service and multi-task job state.
**A strong answer contains (all points):**
1. `POST /jobs` with a client idempotency key returns 202 and a job id; the same key returns the same job; same key with different parameters is an error.
2. `GET /jobs/{id}` status; `POST /jobs/{id}/cancel`; cancel is idempotent and races with completion through a conditional update.
3. Results fetched separately; large results go to object storage, the API returns a pointer.
4. A job is a set of tasks; the job is complete when every task is terminal (count of non-terminal tasks), and the count is maintained transactionally.
5. Partial-failure policy asked and stated: fail fast (cancel the rest) or finish the rest; per-task result states are kept either way.
6. With dependencies: tasks released by the readiness counter of X1c.
**Coverage:**
1. taught: `system-design:hi-ans-job-scheduler-02-create-materialize` (`Idempotency-Key` derives job_id), `system-design:hi-c-sd-long-running-tasks-n12-duplicates`, `bagu:bagu-payment-idempotency-1-key-contract`, `payments:pay-correctness-idempotency-interview-angle` (same key different body is 422, in progress is 409)
2. taught: `system-design:hi-c-sd-job-scheduler-n03-entities-api-flow` (GET status), `ml-system-design:msd-agents-durable-workflow-versioning` (cancel race), `system-design:hi-pt-github-cicd-workflow-9-cancel`
3. mentioned: `system-design:hi-ans-job-scheduler-06-scale-history` ("输出和日志放 S3 只存键"), `ai-eng:aie-async-long-calls`
4. absent
5. absent
6. mentioned: `system-design:hi-sdx-fu-job-scheduler-dag-event-due`, `system-design:hi-c-sd-long-running-tasks-n15-dependencies`
**Write these:** 3, 4, 5. Point 3: result endpoint shape (status, summary, pointer + expiry), size limit rule. Points 4 and 5: job table with `tasks_total`, `tasks_open`, decrement on task terminal in the same transaction as the task's result write, job terminal when `tasks_open = 0`; the policy field `on_task_failure = fail_fast | continue`; job status derived (succeeded, partially failed, failed, cancelled); what the status API returns for a half-failed job.
**Existing cards to read first:** `system-design:hi-ans-job-scheduler-01-overview`, `system-design:hi-c-sd-job-scheduler-n03-entities-api-flow`, `bagu:bagu-payment-idempotency-1-key-contract`
**Requires:** X1b · **Evidence:** `agent_questions.md` X2, section 3 (`prac-m-job`)

## X2b · W4 · covered · home `system-design:sd.problem-breakdowns.job-scheduler.beyond`
**Interviewer question:** "The queue and the database disagree after a crash; which do you trust?" (X2 hint: keep the durable record apart from the dispatch mechanism)
**A strong answer contains (all points):**
1. The database is the truth, the queue is an optimisation.
2. A reconciler re-enqueues tasks that are ready in the database but not in the queue, and tasks whose lease expired.
3. Claim before enqueue (conditional update), with a recovery sweep for claimed-but-never-enqueued rows; the reverse order double-sends.
4. Lost-task detection through lease or visibility timeout and heartbeat.
**Coverage:**
1. taught: `system-design:hi-c-sd-job-scheduler-n01-whole-answer`, `system-design:hi-c-sd-job-scheduler-x09-redis-claim` (Redis rebuildable from the database)
2. taught: `system-design:hi-c-sd-long-running-tasks-b02-enqueue-gap` (sweeper, outbox, database as queue)
3. taught: `system-design:hi-c-sd-job-scheduler-x02-double-enqueue`, `system-design:hi-ans-job-scheduler-03-dispatch`
4. taught: `system-design:hi-c-sd-job-scheduler-n12-invisible-failure`, `system-design:hi-ans-job-scheduler-04-worker-crash`
**Write these:** none.
**Requires:** X1b · **Evidence:** `agent_questions.md` X2

## X2c · W4 · thin · home `system-design:more.fu-job-scheduler`
**Interviewer question:** "How do you keep other tenants moving when one tenant submits a million-task job?" and "How do you ensure delayed or recurring jobs fire once when multiple scheduler instances run?" (X2 follow-ups)
**A strong answer contains (all points):**
1. Per-tenant queues drained by weighted round robin or deficit round robin, plus a per-tenant concurrency cap.
2. A tenant's burst mostly slows itself; excess work is queued, not rejected, up to a per-tenant queue limit then 429.
3. The million tasks are not inserted at submit: the job stores a task generator or chunked manifest and tasks are materialised in batches as the tenant's share frees up (bounded work-in-flight per job).
4. Recurring and delayed jobs fire once with several scheduler instances: unique key per slot (X1a) or sharded ownership with conditional claim.
**Coverage:**
1. taught: `system-design:hi-pt-github-cicd-workflow-5-fair-share`, `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`, `ai-eng:aie-sbx-fair-admission`
2. taught: `ai-eng:aie-sbx-fair-admission` (429 with `Retry-After`, queue cap), `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`
3. absent
4. taught: `system-design:hi-c-sd-job-scheduler-x10-scanner-ha`, `system-design:hi-ans-job-scheduler-03-dispatch`, `system-design:hi-c-sd-notification-system-x11-ha-cron`
**Write these:** 3: lazy expansion of a huge job (store parameters, expand in chunks of N, keep at most K tasks of the job ready, so submit is O(1) and the ready table stays small); what the status API shows while tasks are not yet materialised; the cancel path (delete the unexpanded remainder). Source: X2 follow-up plus the fairness cards.
**Existing cards to read first:** `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`, `ai-eng:aie-sbx-fair-admission` (sandbox example with verified code)
**Requires:** X2a · **Evidence:** `agent_questions.md` X2; the weighted-tier rule is Mercor-specific and belongs to `x-fleet-tasks` X5

## X2d · W4 · covered · home `system-design:more.fu-job-scheduler`
**Interviewer question:** "How do you avoid repeating external side effects, such as charging a card, on retry?" (X2 follow-up, `prac-m-job`). Added by the check: the research lists it and the unit file had no leaf.
**What is screened:** a retry-safe side effect inside a job system.
**A strong answer contains (all points):**
1. Record the intent first (a row per task with a key built from job id and task id, not from the attempt number).
2. Pass that key to the vendor so the vendor dedupes; store the vendor's result on the row.
3. On an unknown outcome (timeout) query the vendor by key before retrying; reconcile stuck rows on a schedule.
4. Fencing protects only your own store; the vendor key is what stops the second charge.
**Coverage:**
1. taught: `bagu:bagu-timeout-unknown-2-pending-query`, `python:craft-idempotency-key-stores-result-1-claim-run-store`
2. taught: `system-design:hi-c-sd-job-scheduler-n13-idempotency`, `payments:pay-correctness-idempotency-interview-angle`
3. taught: `bagu:bagu-timeout-unknown-3-safe-retry`, `ai-eng:aie-tool-unknown-outcome-reconcile`
4. taught: `system-design:hi-c-sd-job-scheduler-b02-fencing` ("局限")
**Write these:** none; the spoken 60-second form is the shared assembly card of X4a.
**Requires:** X1b, X4a · **Evidence:** `agent_questions.md` X2 (side-effects bullet)

---

## X3a · W5 · thin · home NEW `low-level-design:problems.components.workflow-task-scheduler`
**Interviewer question:** "Coding Challenge: 1 hour of writing on my own ... A task scheduler" (Mercor, Dec 2026, `prac-m-onsite`); "a moderately involved graph-based project from scratch within an hour" (Nov 2026, `prac-m-solo`); Anthropic OA: "task management system with priorities, worker assignment, and dependencies plus cascading cancellation".
**What is screened:** a working, tested, readable core in 60 minutes that a reviewer can extend.
**A strong answer contains (all points):**
1. Two minutes of requirements, written down as tests first: priority ties by insertion order; what cancel does to running and dependent tasks; what "ready" means; time source.
2. Model: `Task` (id, priority, deps, state, attempts); a heap of ready tasks keyed `(priority, seq)`; a map of dependents; a counter of unmet dependencies; worker assignment is an explicit method (`assign(worker) -> task`), no hidden threads.
3. Inject the clock and the executor so tests never sleep.
4. Cycle detection at submit (Kahn or DFS colours), reported as a concrete cycle.
5. Cascading cancel: cancel a pending node cancels its descendants (never run); cancel of a running task is refused or cooperative; a failed dependency skips dependents; the two are different states.
6. Retries with an attempt counter and backoff computed as a pure function.
7. Complexity written in comments: submit O(deps), pop O(log n), cancel O(descendants); thread safety only where asked: one lock around state transitions.
8. Task exceptions and timeouts: the executor catches an exception, records a failed attempt and never lets it kill the scheduler loop; a task over its time limit is a failure with its own reason. (Added by the check: a reviewer's obvious question.)
9. A self-check of the failure modes the research lists: threads before the state machine, no tests, a heap entry mutated in place, recursion on a deep DAG, no working version before polishing.
**Coverage:**
1. mentioned: `code-core:cc-round-comm-questions-that-pay`, `low-level-design:amz-task-scheduler-what-and-three-questions` (the three questions)
2. taught in pieces: `low-level-design:amz-task-scheduler-objects-and-jobs`, `low-level-design:problems-task-scheduler-priority-without-touching-heap`, `python:craft-dependency-graph-cycle-detection-6-pure-scheduler-and-async-shell` (ready/start/succeed/fail), `python:craft-deterministic-tie-break-3-heap-sequence`; "explicit worker assignment" absent
3. taught: `python:craft-injected-clock-three-forms-4-separate-core-from-thread`, `python:craft-dependency-graph-cycle-detection-7-async-shell-over-scheduler`
4. taught: `low-level-design:amz-dag-runner-cycle-report-walk-prerequisites`, `python:craft-dependency-graph-cycle-detection-2-check-before-mutate` (reject before mutating)
5. mentioned: `low-level-design:amz-task-scheduler-cancel-lazy-deletion` (cancel cannot stop a running task; returns False), `python:craft-lazy-deletion-heap-1-tombstone`, `low-level-design:amz-dag-runner-parallel-failure-skips-descendants` (failure skips descendants; cancel of descendants as a named operation is absent)
6. taught: `python:craft-retry-backoff-dead-letter-1-backoff-as-pure-function`, `python:craft-retry-backoff-dead-letter-3-clock-not-sleep`
7. mentioned: `low-level-design:problems-task-scheduler-two-locks-one-direction` (locking), complexity statements for this design absent
8. absent (searched exception isolation, 异常, timeout across the scheduler cards; `python:craft-retry-backoff-dead-letter-2-transient-vs-permanent` classifies errors but does not place the catch in the executor seam)
9. taught in pieces: `python:craft-dependency-graph-cycle-detection-6-pure-scheduler-and-async-shell` (state machine before threads), `python:craft-lazy-deletion-heap-1-tombstone` (no in-place heap mutation), `python:craft-dependency-graph-cycle-detection-4-recalc-once` (recursion depth); the list as one self-check is absent and is folded into the card of point 1
**Write these:** 8 (inside the worker-assignment card), 9 (inside the test-list card), 2 (worker-assignment seam: who owns state, `assign` pulls from the heap, `complete(task, ok)` pushes dependents; the one-lock rule), 5 (cancel versus failure-skip: state table, what happens to a running task, descendants walk), 1 (the test list written first: eight assertions, ties, diamond, cycle, cancel root, cancel running, failed dependency, retry then success, injected clock), 7 (the complexity table). One integrated worked-problem card set (contract rules, state and invariant, reflection) in the LCP style. Facts from `agent_questions.md` X3.
**Existing cards to read first:** `low-level-design:amz-task-scheduler-objects-and-jobs`, `low-level-design:problems-task-scheduler-cancel-is-a-tombstone`, `python:craft-dependency-graph-cycle-detection-6-pure-scheduler-and-async-shell`, `python:craft-lazy-deletion-heap-2-validity-test`
**Known problems in cited cards:** `low-level-design:amz-task-scheduler-*` carry tag `[grown]` and the skeleton marks `amazon.amz-task-scheduler` "(low priority)"; the Amazon cards are timer-based (delayed and periodic tasks), not dependency-based; do not assume they cover the DAG case.
**Requires:** none · **Evidence:** `agent_questions.md` X3, drills D1, D2

## X3b · W5 · thin · home `code-core:round.formats`
**Interviewer question:** the round itself: 60 minutes alone, then a 30-minute review with the interviewer (`prac-m-onsite`, `prac-m-solo`).
**A strong answer contains (all points):**
1. A written minute budget for a solo 60-minute build with nobody to ask.
2. A working end-to-end core by about minute 35, then tests, then extensions; never polish an unfinished core.
3. A header comment of assumptions and known limits, written as you go, so the reviewer reads your judgement instead of guessing.
4. Narrate decisions, not syntax, in the review; have a sentence for each reported follow-up (X3c).
5. During review, answer "what breaks at scale" with named limits you already listed.
**Coverage:**
1. taught (multi-part variant): `code-core:cc-round-time-budget-60-minutes`
2. mentioned: `code-core:cc-round-formats-machine-coding` ("前一半时间把核心流程端到端跑通"), `code-core:cc-round-time-lock-before-next`
3. mentioned: `code-core:cc-round-formats-take-home` (README of assumptions and out-of-scope list)
4. taught: `code-core:cc-round-comm-narrate-decision`
5. absent
**Write these:** 2 and 5 as one card for the solo-plus-review shape (the existing time card assumes parts that unlock in sequence and an interviewer who answers; here there is neither): budget table 0-5 / 5-35 / 35-50 / 50-60, the "limits list" kept during the build, and the review-phase script. Source: `agent_questions.md` X3 bullets.
**Existing cards to read first:** `code-core:cc-round-time-budget-60-minutes`, `code-core:cc-round-formats-machine-coding`, `code-core:cc-round-comm-narrate-decision`
**Known problems in cited cards:** `cc-round-time-budget-60-minutes` is written for five parts that unlock in sequence (the 0-5 / 5-45 / 45-55 / 55-60 split), a different round shape.
**Requires:** X3a · **Evidence:** `agent_questions.md` X3

## X3c · W4 · thin · home NEW `low-level-design:problems.components.workflow-task-scheduler`
**Interviewer question:** the follow-ups reported for this family: "add persistence", "make it multi-process", "add rate limit per worker", "what breaks at 1M tasks".
**A strong answer contains (all points):**
1. Persistence: tasks and attempts in a table, state machine as the source of truth, restart = reload and requeue running tasks as unknown.
2. Multi-process: claim by conditional update with lease and fencing token, not by in-process lock.
3. Rate limit per worker: token bucket with lazy refill on the dispatch path.
4. 1M tasks: heap compaction for tombstones, iterative (not recursive) graph walks, chunked loading, per-tenant fairness.
**Coverage:**
1. taught: `ai-eng:aie-durable-run-states-recovery`, `system-design:hi-ans-job-scheduler-01-overview`
2. taught: `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing`
3. taught: `low-level-design:problems-rate-limiter-token-bucket-lazy-refill`
4. taught: `python:craft-lazy-deletion-heap-3-compaction`, `python:craft-dependency-graph-cycle-detection-4-recalc-once` (recursion depth), `low-level-design:amz-dag-runner-decision-kahn-vs-dfs`
**Write these:** one assembly card that states the four answers as four spoken sentences with a pointer to the mechanism each already has (no new facts; counted as 1 point because the assembled form is absent).
**Requires:** X3a · **Evidence:** `agent_questions.md` X3 last bullet

## X3d · W3 · thin · home `low-level-design:problems.components.lru-cache` (existing node, one card added)
**Interviewer question:** Anthropic OA, 90 min: "LRU Cache in Python ... production quality, thread safety, error handling, complexity analysis in comments" (`prac-a-infra`, Apr 2026). Added by the check: named in X3 and not mapped.
**What is screened:** a small component written to production standard under the same 60-minute habits as X3a.
**A strong answer contains (all points):**
1. O(1) get and put: hash map plus recency order (`OrderedDict` or linked list).
2. `get` writes (moves the key to most recent), so a read needs the lock too.
3. One lock around each public operation; no computation inside it.
4. Error handling: capacity below 1 rejected at construction; a missing key returns a sentinel or default, never raises through `get`; unhashable keys raise a clear error.
5. Complexity and the thread-safety claim written in comments.
**Coverage:**
1. taught: `low-level-design:problems-lru-cache-sentinel-dll-on1`
2. taught: `low-level-design:problems-lru-cache-get-is-write`
3. mentioned: `low-level-design:concurrency-depth-single-flight-cache` (lock scope), `low-level-design:amz-configurable-cache-concurrency-lock-covers-reads`
4. mentioned: `python:lru-cache-requires-hashable-args` (the stdlib decorator, not this class); constructor validation absent
5. absent
**Write these:** 4 and 5 as one "production-quality LRU, review checklist" card with a short runnable class (about 25 lines) and the three tests that pin it (capacity 1, concurrent get and put, missing key). Facts from X3.
**Requires:** X3a · **Evidence:** `agent_questions.md` X3 (Anthropic OA)

---

## X4a · W5 · covered · home `low-level-design:rounds.code-review`
**Interviewer question:** "Code that first calls an external provider to charge the customer, then writes a record to our own database. What's wrong with it?" (Mercor technical screen, May 2026, `prac-m-screen`)
**What is screened:** partial failure around an external side effect.
**A strong answer contains (all points):**
1. The process can crash, time out or lose the database between the two calls: charged but not recorded, or outcome unknown after a timeout.
2. A retry after "unknown" can charge twice; a timeout is unknown, not failure.
3. Fix: write a pending payment row with a unique idempotency key first, call the provider with that key, then mark the row with the provider id.
4. On timeout do not retry blind: query by key, then retry with the same key; reconcile on a schedule against the provider's records.
5. A database transaction cannot cover an external provider; keep HTTP out of transactions and use a state machine of short transactions.
6. Outbox so a message about the charge is never lost; compensation (refund) for charged-but-cannot-record.
7. Say the test you would write for each finding.
**Coverage:**
1. taught: `bagu:bagu-timeout-unknown-1-not-failure`, `payments:pay-correctness-unknown-outcomes-problem`, `python:craft-external-call-outside-the-lock-5-scales-no-http-in-transaction`
2. taught: `bagu:bagu-timeout-unknown-1-not-failure`, `ai-eng:aie-tool-unknown-outcome-reconcile`
3. taught: `bagu:bagu-timeout-unknown-2-pending-query` (attempt record first), `python:craft-idempotency-key-stores-result-1-claim-run-store`, `payments:pay-correctness-unknown-outcomes-resolution-flow`
4. taught: `bagu:bagu-timeout-unknown-3-safe-retry`, `payments:pay-correctness-unknown-outcomes-resolution-flow`, `bagu:bagu-timeout-unknown-5-limit-fallback` (reconciliation)
5. taught: `python:craft-external-call-outside-the-lock-5-scales-no-http-in-transaction`
6. taught: `bagu:bagu-outbox-1-why-outbox`, `bagu:bagu-outbox-2-relay-at-least-once`, `python:craft-saga-idempotent-compensation-1-reverse-compensation`
7. taught: `low-level-design:rounds-bug-bash-report-finding` (fix and a test red before, green after)
**Write these:** none of the mechanism. Optional assembly card (not counted): the spoken answer in the order above, 60 seconds, as a `rounds.code-review` answer card; the reported prompt is weight 5 and the pieces live in four domains.
**Existing cards to read first:** `bagu:bagu-timeout-unknown-2-pending-query`, `python:craft-external-call-outside-the-lock-5-scales-no-http-in-transaction`, `ai-eng:aie-tool-unknown-outcome-reconcile`
**Requires:** none · **Evidence:** `agent_questions.md` X4, drill D5

## X4b · W5 · covered · home `low-level-design:rounds.code-review`
**Interviewer question:** "[A multithreaded cache] What goes wrong when multiple threads call it at the same time, and how do you fix it?"; "how do you guarantee it only runs once"; "Which line the lock should go on, and what happens if you lock too broadly"; "what's the behavior of a Python dict under concurrent reads and writes ... do you read the old value or the new one?" (`prac-m-screen`, `prac-m-bg`)
**A strong answer contains (all points):**
1. Check-then-act race: two threads both miss, both compute (duplicate expensive work, maybe two different values).
2. Single dict operations are atomic under the GIL, no torn value, a read sees the old or the new value; the get-compute-set sequence is not atomic.
3. Lock only the check-and-claim step, not the computation; a per-key in-flight future so waiters share one computation (single flight).
4. Locking too broadly serialises unrelated keys and turns the cache into a bottleneck.
5. Bound the size; decide what happens if the computation raises (do not cache the exception forever).
6. Honest note: the GIL hides the race in tests; free-threaded builds expose it.
**Coverage:**
1. taught: `low-level-design:concurrency-depth-check-then-act`, `python:craft-single-flight-coalescing-1-cache-stampede`
2. taught: `low-level-design:concurrency-depth-gil-guarantee` (single `d[k]=v` is not interrupted and not half written), `low-level-design:concurrency-check-then-act`, `low-level-design:structure-storage-chm-compound-ops`
3. taught: `low-level-design:concurrency-depth-single-flight-cache`, `python:craft-single-flight-coalescing-2-order-and-handoff`
4. taught: `low-level-design:concurrency-depth-single-flight-cache` ("把加载整个放进锁里 ... 所有 key 都排队"), `low-level-design:amz-configurable-cache-concurrency-lock-covers-reads`
5. taught: `low-level-design:concurrency-depth-single-flight-cache` ("失败不缓存"), `python:craft-bounded-containers-every-dict-has-an-exit-5-across-problems-and-scales`
6. taught: `low-level-design:concurrency-depth-gil-guarantee`, `low-level-design:concurrency-depth-check-then-act`
**Write these:** none of the mechanism. The shared assembly card with X4a is required here (not optional): it states in one sentence "a single dict read or write is atomic under the GIL, so a read sees the old value or the new value, never a torn one; the get-compute-set sequence is not atomic". `concurrency-depth-gil-guarantee` teaches the mechanism ("一次 d[k]=v 不会被打断，也不会读到写了一半的值") and never says old or new, so the prompt's exact question is answered only by implication.
**Existing cards to read first:** `low-level-design:concurrency-depth-single-flight-cache`, `python:craft-single-flight-coalescing-1-cache-stampede`
**Known problems in cited cards:** the exact "do you read the old or the new value" wording is answered by implication in `concurrency-depth-gil-guarantee`; an answer card should state it in one sentence.
**Requires:** none · **Evidence:** `agent_questions.md` X4, drill D3

## X4c · W4 · thin · home `low-level-design:parsing-io.formats`
**Interviewer question:** "Spot issues with this code." (CSV serializer, Mercor screen, `prac-m-screen`; Java in the bank title)
**A strong answer contains (all points):**
1. Quoting: fields with commas, quotes or newlines are quoted and `"` is written `""`.
2. Null versus empty string are different values and need an agreed encoding.
3. Encoding (UTF-8 and BOM for spreadsheets), line endings, locale decimal separators.
4. CSV injection: a cell beginning with `=`, `+`, `-`, `@` is executed as a formula by spreadsheets; prefix or quote on export when the data is untrusted.
5. Stream rows to the output instead of building one large string.
6. Use the library writer, not string concatenation.
**Coverage:**
1. taught: `low-level-design:parsing-io-formats-csv-quoting`
2. absent
3. absent (`newline=""` is taught in the same card, locale and BOM are not)
4. absent
5. mentioned: `low-level-design:parsing-io-streams-generator-pipeline` (reading side, memory bounded by one line)
6. taught: `low-level-design:parsing-io-formats-csv-quoting` ("csv.writer 自动加引号，不要自己拼字符串")
**Write these:** 2, 3, 4 (and 5 on the write side): one review-format card, "what to say about a hand-built CSV string", with a short buggy snippet, the ordered findings, and a test per finding. Facts from `agent_questions.md` X4 (CSV bullet); injection rule is the OWASP one named there (open fact 2).
**Existing cards to read first:** `low-level-design:parsing-io-formats-csv-quoting`, `low-level-design:rounds-bug-bash-worked-example`
**Requires:** none · **Evidence:** `agent_questions.md` X4

## X4d · W4 · covered · home `low-level-design:rounds.code-review`
**Interviewer question:** "Suppose someone hands you this code in a code review: what do you say?"
**A strong answer contains (all points):**
1. Order the review: correctness bugs, then failure modes, then clarity; silent wrong results first.
2. Each finding: location, trigger input, root cause, impact, fix, and the test that fails before and passes after.
3. Separate confirmed from suspected; say what you did not cover.
4. State the contract first (what the code should do), then scan by bug class (off-by-one, shared state, resources, swallowed errors, time, floats, concurrency).
**Coverage:**
1. taught: `low-level-design:rounds-bug-bash-report-finding` (ordering by severity)
2. taught: `low-level-design:rounds-bug-bash-report-finding`
3. taught: `low-level-design:rounds-bug-bash-interview-answer`, `low-level-design:rounds-bug-bash-report-finding`
4. taught: `low-level-design:rounds-bug-bash-bug-classes`, `low-level-design:rounds-bug-bash-reading-order`
**Write these:** none.
**Known problems in cited cards:** the bug-bash cards target Python bug classes in unfamiliar code; the external-call and partial-failure class (X4a) is not on the class list in `rounds-bug-bash-bug-classes`; the optional assembly card in X4a should add it.
**Requires:** none · **Evidence:** `agent_questions.md` X4 last bullet

---

## X38a · W5 · thin · home `low-level-design:problems.components.task-scheduler`
**Interviewer question:** "Implement a task processor with `AddTask` and `ConsumeTask`." Return the unconsumed task with the earliest deadline; a parent can be consumed only after all its subtasks; support deadline updates for tasks not yet consumed (Scale AI phone screen, 1Point3Acres page, last asked 2026-10-25). Follow-ups: complexity, cycle handling, concurrent consumers, streaming arrival, production tests.
**A strong answer contains (all points):**
1. A min-heap of eligible tasks keyed `(deadline, seq)`; a task enters the heap only when its unmet-subtask count is zero.
2. Per parent an unmet-subtask counter and a reverse map child to parents; consuming a child decrements its parents and may make one eligible.
3. Deadline update by pushing a new heap entry and discarding stale entries lazily, with a version per task; rejected (None) for a consumed task.
4. Cycle detection when adding a dependency: DFS from the new child, reject if the parent is reachable, before mutating.
5. Complexity O(log n) per add, consume, update.
6. Concurrent consumers: a lock around heap and counters, or a claim with a lease.
7. Streaming arrival: a dependency may name a task that has not arrived; create a placeholder.
8. Tests: ties, update after consume, diamond dependencies, cycles, duplicate edges.
**Coverage:**
1. taught in parts: `python:craft-deterministic-tie-break-3-heap-sequence`, `low-level-design:problems-task-scheduler-priority-without-touching-heap`; the "enters only when count is zero" combination is absent
2. taught: `low-level-design:amz-dag-runner-stage1-kahn-in-code`, `low-level-design:amz-dag-runner-code-review-duplicate-edge-indegree`
3. taught: `python:craft-lazy-deletion-heap-2-validity-test` (extend a reservation: push a new entry, compare the stored expiry, id alone is wrong); "reject update after consume" absent
4. taught: `python:craft-dependency-graph-cycle-detection-2-check-before-mutate`
5. taught: `low-level-design:amz-task-scheduler-cancel-lazy-deletion` (cost of tombstones), `python:craft-lazy-deletion-heap-3-compaction`
6. taught: `python:craft-atomic-claim-check-then-act-4-db-primitives`, `low-level-design:problems-task-scheduler-two-locks-one-direction`
7. mentioned: `low-level-design:amz-dag-runner-stage1-kahn-in-code` ("只出现在依赖里的名字也要登记")
8. taught: `low-level-design:amz-dag-runner-code-review-duplicate-edge-indegree`, `low-level-design:amz-dag-runner-common-mistake-no-length-check` (test inputs that expose bugs)
**Write these:** 1 (as the integrated rule), 3 (reject after consume, version per task), 7 (placeholder for an unseen dependency, what `consume` does while a placeholder is unresolved). One worked-problem card set including the follow-up answers; code drill D1 is the same card set's runnable part.
**Existing cards to read first:** `python:craft-lazy-deletion-heap-2-validity-test`, `python:craft-dependency-graph-cycle-detection-2-check-before-mutate`, `low-level-design:amz-dag-runner-stage1-kahn-in-code`
**Requires:** X3a · **Evidence:** `agent_questions.md` X38, drill D1

---

## X19a · W3 · thin · home `system-design:sd.patterns.multi-step-processes.beyond`
**Interviewer question:** "When Airflow, when Temporal, when a queue and workers?" (`DERIVED`, posting: "Data Orchestration and workflow management systems like Airflow, Temporal, Dagster")
**A strong answer contains (all points):**
1. Airflow: a scheduler runs DAGs of tasks on a schedule; it parses DAG files, creates DagRun and TaskInstance rows in a metadata database, hands ready tasks to an executor.
2. Tasks behave like transactions: the same outcome on every re-run; use upserts; read a fixed partition (the logical interval, `data_interval_start`) and never `datetime.now()`.
3. Pass small messages by XCom, large data by a path in remote storage.
4. No database or network calls in top-level DAG code: it runs during parsing.
5. Backfill and catch-up: re-running past intervals is a first-class operation, which is why task idempotence matters.
6. Fits periodic batch and data pipelines; weak at per-request latency and long-lived stateful workflows.
**Coverage:**
1. taught: `system-design:hi-c-sd-job-scheduler-b04-workflow-engines`
2. absent
3. absent
4. absent
5. absent
6. taught: `system-design:hi-c-sd-multi-step-processes-n11-implementations` (ETL fit, not event-driven or user-facing), `system-design:hi-c-sd-job-scheduler-b04-workflow-engines`, `ml-system-design:msd-training-pipeline-orchestrators`
**Write these:** 2 to 5 as two cards: (a) "Airflow tasks are re-runnable transactions" (logical date, upsert, no `now()`), (b) "what must not be in a DAG file, XCom limits, backfill and catch-up". Facts quoted in `agent_questions.md` X19 (`airflow-bp`: treat tasks "equivalent to transactions", "same outcome on every re-run", `data_interval_start`, XCom small / remote storage, no top-level calls). Backfill and catch-up mechanics are not in the research: open fact 3.
**Existing cards to read first:** `system-design:hi-c-sd-job-scheduler-b04-workflow-engines`, `system-design:hi-c-sd-multi-step-processes-n11-implementations`
**Check note:** both cards opened. `b04` gives DagRun, TaskInstance, executor and metadata database (point 1) and nothing on re-runs, XCom or parsing; `n11` gives one line on Airflow. A vault-wide search for xcom, data_interval, logical_date, catchup, trigger_rule found no Airflow card. The `thin` call is correct and the points are truly absent, not under a different word.
**Requires:** X1c · **Evidence:** `agent_questions.md` X19 (`airflow-bp`)

## X19b · W3 · covered · home `system-design:sd.patterns.multi-step-processes.beyond`
**Interviewer question:** "Why can a Temporal activity run twice?" (`DERIVED`)
**A strong answer contains (all points):**
1. Activities are at-least-once: retries and worker loss can run one more than once, so make them idempotent.
2. Idempotency key from the workflow run id and activity id.
3. Set at least a start-to-close timeout; long activities heartbeat (the heartbeat can carry progress).
4. Do not hand-write retry loops inside an activity; set the retry policy and mark non-retryable errors.
5. The gap "did it but did not record it" is closed only by idempotency; replay protects only recorded completions.
6. Where Temporal fits and what it costs: long-running, stateful, human-in-the-loop work; a server cluster to run and a determinism rule for workflow code. (Added by the check, from X19.)
**Coverage:**
1. taught: `system-design:hi-c-sd-temporal-x02-charge-crash`, `system-design:hi-c-sd-long-running-tasks-y05-temporal-activity-retry`
2. taught: `system-design:hi-c-sd-temporal-x02-charge-crash` ("Workflow ID 加 Activity ID")
3. taught: `system-design:hi-c-sd-temporal-b03-activity-semantics`, `system-design:hi-c-sd-long-running-tasks-y05-temporal-activity-retry`
4. taught: `system-design:hi-c-sd-temporal-b03-activity-semantics` (retry policy, non-retryable errors), `system-design:hi-c-sd-long-running-tasks-y05-temporal-activity-retry` ("在 Activity 里自己 while 重试 ... 状态在进程内存里")
5. taught: `system-design:hi-c-sd-temporal-x02-charge-crash`
6. taught: `system-design:hi-c-sd-multi-step-processes-n11-implementations` ("代价是要自己运维"), `system-design:hi-c-sd-temporal-n15-limitations` (determinism), `ml-system-design:msd-agents-durable-workflow-versioning`
**Write these:** none.
**Known problems in cited cards:** `hi-c-sd-temporal-b03-activity-semantics` lists schedule-to-start and schedule-to-close; the research page (`temporal-act`) does not cover them, which only matters if a new card quotes the docs.
**Requires:** none · **Evidence:** `agent_questions.md` X19 (`temporal-act`)

## X19c · W3 · thin · home `system-design:sd.patterns.multi-step-processes.beyond`
**Interviewer question:** "Dagster: what is an asset and when would you pick it?"; "A team rules out Temporal for a rewrite; why might it?"; selection among Airflow, Temporal, Dagster, a queue and cron (`DERIVED`)
**A strong answer contains (all points):**
1. Dagster: the core abstraction is the asset, a logical unit of data; dependencies between assets form lineage; partitions slice a dataset for incremental processing; fits data-product pipelines where "what is stale" matters more than "which task ran".
2. Queue plus workers (SQS, Kafka, Redis, Celery): simplest, you build retries, scheduling, visibility and state; fine for independent short jobs, painful for DAGs.
3. Selection criteria: duration of a unit of work, need for state across steps, schedule versus event driven, fan-out, who operates it, existing stack.
4. Reasons a team skips a workflow engine: operating a cluster, determinism discipline in workflow code, an existing stream platform already carries the work, a small number of simple jobs.
**Coverage:**
1. absent
2. taught: `system-design:hi-c-sd-temporal-x04-queue-or-temporal`, `system-design:hi-c-sd-temporal-n15-limitations`
3. mentioned: `system-design:hi-c-sd-multi-step-processes-n11-implementations`, `system-design:hi-c-sd-temporal-x04-queue-or-temporal` (the test is cross-step state, long waits, partial recovery), `system-design:hi-c-sd-long-running-tasks-y01-reclaim-compare` (when to pick which)
4. mentioned: `system-design:hi-c-sd-temporal-n15-limitations` (queue is simpler for simple tasks, determinism constraints, external side effects), `system-design:hi-c-sd-multi-step-processes-n11-implementations` ("代价是要自己运维")
**Write these:** 1 (one Dagster card: asset, lineage, partitions; backfill mechanics only if read from Dagster docs, open fact 3), and 3 (one decision table across Airflow / Temporal / Dagster / queue / cron with the six criteria; point 4 folded into it). Named example allowed: "a team on Kafka with no workflow engine chose to build on its event stream" (numbers belong to the `industries` branch).
**Existing cards to read first:** `system-design:hi-c-sd-multi-step-processes-n11-implementations`, `system-design:hi-c-sd-temporal-x04-queue-or-temporal`, `ml-system-design:msd-training-pipeline-orchestrators`
**Check note:** `msd-training-pipeline-orchestrators` (opened) names Dagster once in a list of "其他常见选择" and describes Airflow as a daily scheduler for training; it has no asset, lineage or partition. Point 1 stays absent.
**Requires:** X19a, X19b · **Evidence:** `agent_questions.md` X19 (`dagster`)

---

## DR-b · W4 · thin · home NEW `low-level-design:problems.backend-drills.idempotency-lease` (drills D3, D4, D5, D6)
**Interviewer question:** the practical-coding drills D3 (thread-safe single-flight cache), D4 (idempotency-key store), D5 (charge-then-record done right), D6 (lease queue on SQLite or Postgres with fencing).
**What a drill card carries:** spec in one line, the tests that pin it, the trap, a short runnable solution.
**Points (all):**
1. D3: 100 threads, one computation; an exception is not cached; a slow key does not block other keys; trap: lock around the whole computation.
2. D4: first request's status and body replayed identical; mismatched body errors; concurrent same-key request waits or gets 409; keys expire; failed validation is not saved; trap: saving before execution starts.
3. D5: pending row with idempotency key, provider call, mark done, reconciler for stuck rows; tests crash between each step, provider timed out but succeeded, double call; trap: provider call inside the DB transaction.
4. D6: claim with a single conditional statement, heartbeat, expiry, fencing token on result write; stale worker's write rejected; expired lease re-claimed once.
**Coverage:**
1. taught: `low-level-design:concurrency-depth-single-flight-cache`, `python:craft-single-flight-coalescing-1-cache-stampede`, `python:craft-single-flight-coalescing-2-order-and-handoff`
2. taught except "failed validation is not saved": `python:craft-idempotency-key-stores-result-1-claim-run-store`, `python:craft-idempotency-key-stores-result-2-store-rejection-and-fingerprint` (business rejection is stored, key reuse with different content raises), `python:craft-single-flight-coalescing-3-coalesce-duplicate-requests`, `payments:pay-correctness-idempotency-interview-angle`
3. taught (concept): X4a cards; runnable drill absent
4. taught (Postgres): `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing`, `system-design:hi-c-sd-long-running-tasks-b01-lease-queue`; the SQLite variant is absent (no `SKIP LOCKED`; claim as one `UPDATE ... WHERE id = (SELECT ...) RETURNING`)
**Write these:** (2) the validation-failure rule: input that fails validation before any work is not stored (a corrected retry with the same key must be accepted), unlike a business rejection which is stored; (4) the SQLite claim statement and why a single statement is atomic there. Drill code cards for D5 and D6 as runnable assemblies of existing mechanisms.
**Existing cards to read first:** `python:craft-idempotency-key-stores-result-2-store-rejection-and-fingerprint`, `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing`
**Requires:** X1b, X4a · **Evidence:** `agent_questions.md` section 5 D3-D6

## DR-c · W4 · thin · home NEW `low-level-design:problems.backend-drills.concurrency-controller` and `...cron-fire-once` (drills D7, D8, D9, D10)
**Interviewer question:** drills D7 (fair admission), D8 (concurrency controller with simulated provider), D9 (cron trigger once), D10 (DAG run with fan-in counters, retry with backoff and jitter, per-run cap).
**Points (all):**
1. D7: weighted tiers (a tier takes 80% of what is left), round robin across projects one job at a time, oldest first inside a project; test: a 5,000-job batch versus a 20-job delivery, the 20 start in the first pass and the low tier still drains. The 80% rule is `x-fleet-tasks` X5.
2. D8: the limit steps up while backlog is below target and work waits, down above target, holds in between; needs a minimum interval or damping; test against a simulated provider whose capacity changes, converges, no oscillation, recovers after an outage.
3. D9: `next_fire_at` poll, unique `(workflow, scheduled_for)` insert, missed policy; tests: two scheduler instances give one run, one hour of downtime; trap: advancing `next_fire_at` outside the transaction.
4. D10: see X1c (counter column, diamond, failure in one branch, retry then success, cap respected); trap: recomputing readiness by scanning.
**Coverage:**
1. taught (round-robin, per-tenant cap, verified code): `ai-eng:aie-sbx-fair-admission`, `system-design:hi-pt-github-cicd-workflow-5-fair-share`, `system-design:hi-sdx-tp-03-priority-scheduler` (guaranteed share, borrowing, ageing); tier-takes-80% absent
2. mentioned: `bagu:bagu-rate-limit-algorithms-4-qps-vs-concurrency` (Little's law; "自适应并发限制借鉴 TCP 拥塞控制（AIMD）：延迟低加一点上限，超时减半", Netflix concurrency-limits), `system-design:hi-c-sd-long-running-tasks-n13-backpressure`; controller rule with target backlog, damping and the test harness absent
3. taught (concept): `system-design:hi-ans-job-scheduler-02-create-materialize`, `system-design:hi-pt-job-scheduler-cron-history-6-cas-dispatch`, `system-design:hi-c-sd-notification-system-x11-ha-cron`; runnable drill absent
4. thin, see X1c
**Write these:** 2 (controller rule written as a pure function `next_limit(limit, backlog, waiting, now)`, hysteresis band, minimum interval, why an unbounded step oscillates, the simulated-provider test), 1 (tier weights only as a drill variant; concept owned by `x-fleet-tasks`), 3 (the runnable drill with SQLite). Coordinate with unit `x-ops` (X20 owns the concept card on adaptive concurrency).
**Existing cards to read first:** `bagu:bagu-rate-limit-algorithms-4-qps-vs-concurrency`, `ai-eng:aie-sbx-fair-admission`
**Requires:** X1a, X1c · **Evidence:** `agent_questions.md` section 5 D7-D10, X20

## DR-d · W3 · thin · home NEW `low-level-design:problems.backend-drills.rollout-harness`, `...task-validator`, `...fail-to-pass`, `...bug-injector` (drills D11-D14)
**Interviewer question:** drills D11 (rollout harness in a container or subprocess stand-in), D12 (static task validator), D13 (fail-to-pass computation with flaky detection), D14 (AST bug injector).
**Scope note.** The concepts belong to unit `x-fleet-tasks` (X7, X8, X10); only the runnable drills are mapped here and only the points below were checked against the vault.
**Points (all):**
1. D11: command with a timeout, run `tests/test.sh`, reward 1 on exit code 0, JSONL record per rollout; infra failure versus agent failure classified (verifier crash is infra, agent crash is still graded, timeout is classified); cleanup in `finally`; trap: scoring infra failures as agent failures.
2. D12: oracle present and passes; a no-op agent fails; the Dockerfile does not copy `tests/` or `solution/`; every file the tests name appears in the instruction; each rule has a failing fixture.
3. D13: given per-test results before and after a patch compute the fail-to-pass and pass-to-pass sets; run N times to flag flaky tests; reject a patch that breaks a pass-to-pass test; trap: one run treated as truth.
4. D14: AST transforms (swap comparison operator, drop an `if`) on a function; keep a mutant only if a previously passing test fails; discard equivalent mutants and timeouts; trap: counting syntax errors as bugs.
**Coverage:**
1. absent
2. absent
3. mentioned: `ai-interview:aiq-swe-bench` (opened: FAIL_TO_PASS and PASS_TO_PASS defined, both must pass; it does not compute them from per-test results); flaky as a measured rate is in `test-release:tr-metrics-branch-health-metrics` ("不稳定率") and `test-release:tr-metrics-branch-health-interview` (isolate, do not blind-retry); detection by N reruns of one patch is absent
4. mentioned: concept taught, drill absent: `ai-dev:aid-tests-contract-mutation` (opened: mutant, killed versus survived, what survival means) and `low-level-design:ai-verification-mutation` (opened: hand-made mutants with a runnable survivor check); AST transforms, equivalent mutants and timeouts, keep-only-if-a-passing-test-fails are absent
**Write these:** 1-4, all four as drill cards with fixtures (the status is `thin` not `missing`: the concepts of points 3 and 4 are taught, the runnable parts are not). Facts from `agent_questions.md` section 5 rows D11-D14 and the primary sources named there (`harness-practice`, `tb2` CI list, `swesmith`).
**Existing cards to read first:** `ai-interview:aiq-swe-bench`, `ai-dev:aid-tests-contract-mutation`, `low-level-design:ai-verification-mutation`
**Requires:** none (concepts in `x-fleet-tasks`) · **Evidence:** `agent_questions.md` section 5

## DR-e · W3 · thin · home NEW `low-level-design:problems.backend-drills.safe-backfill`, `...chunked-dataset-copy`, `...usage-rollup`, `...outbox-relay`, `...webhook-delivery` (drills D15-D19)
**Scope note.** Concept cards belong to `x-backend` (X14, X15, X18) and `x-ops` (X21); here only the runnable drills.
**Points (all):**
1. D15: safe backfill in batches by primary-key range, throttled, resumable from a checkpoint, idempotent; tests: kill mid-run and resume, concurrent writes during the backfill; trap: one giant UPDATE.
2. D16: dataset copy job: keyset-paginated chunks, idempotent per chunk, progress, the copy is incomplete until done; tests: crash after chunk 3, retry, a concurrent writer on the source; trap: offset pagination.
3. D17: usage rollup: dedupe events by call id, late events, price table with effective dates, cache-read pricing, per-tenant and per-batch totals, failed call still costed, money in integers.
4. D18: outbox relay and idempotent consumer; tests: relay crashes after publish, consumer sees a duplicate.
5. D19: webhook delivery: endpoint registry, signed payload, retry with backoff and jitter, dead letter, status API; slow endpoint does not block others; replayed signature rejected after the window.
**Coverage:**
1. taught (concept): `system-design:hi-sdx-mig-four-phase-vs-one-shot` (throttled, checkpointed, resumable backfill), `system-design:hi-c-sd-data-modeling-b02-schema-migration` (expand and contract), `system-design:hi-c-sd-change-data-capture-n07-migration`; the keyset range mechanics and the concurrent-write case in a drill are absent
2. mentioned: `system-design:hi-sd-api-design-7-pagination` (offset versus cursor); chunk idempotency and "incomplete until done" absent
3. mentioned: `ai-eng:aie-sbx-attribution-metering` (dedupe by event type plus session id, reconcile with the bill), `ai-eng:aie-quota-budget-exercise`; effective-dated price table (see skeleton node `craft.patterns` effective-dated versions, card not opened here), cache-read pricing and integer money absent
4. taught (concept): `bagu:bagu-outbox-1-why-outbox`, `bagu:bagu-outbox-2-relay-at-least-once`, `bagu:bagu-outbox-3-idempotent-consumer`; runnable drill absent
5. taught (concept): `system-design:hi-pt-tt-merchant-webhook-delivery-2-at-least-once`, `-4-backoff`, `-6-isolation`, `-9-signature`; runnable drill absent
**Write these:** 1 (backfill batch loop by key range with checkpoint, plus the rule for writes that land behind the cursor), 2 (chunk table with state, resume), 3 (rollup rules; cache-read pricing is X21, open fact 4). D18 and D19 are drill assemblies only.
**Existing cards to read first:** `system-design:hi-sdx-mig-four-phase-vs-one-shot`, `bagu:bagu-outbox-2-relay-at-least-once`, `system-design:hi-pt-tt-merchant-webhook-delivery-6-isolation`
**Requires:** X4a · **Evidence:** `agent_questions.md` section 5 D15-D19

## DR-f · W3 · thin · home NEW `low-level-design:problems.backend-drills.web-crawler` (drills D20-D23)
**Points (all):**
1. D20: crawler: BFS depth, normalised-URL visited set, per-host rate limit, robots.txt, bounded concurrency; tests: cycles, redirects, two hosts interleaved; trap: unbounded tasks.
2. D21: credit ledger with expiry: grant, consume oldest-expiring first, refund, balance at time t; tests: expiry boundary, partial consume, negative policy; trap: storing only a balance.
3. D22: stack samples to enter and exit events; tests: missing sample, recursion, sample gaps; trap: assuming equal intervals.
4. D23: graph tasks: chained currency conversion and shortest grid path with k obstacle eliminations; tests: cycles, k = 0, unreachable; trap: BFS without the remaining-eliminations state in the visited set.
**Coverage:**
1. taught (design): `system-design:hi-pt-web-crawler-design-3-frontier-two-layer`, `-6-robots-rate`, `-8-url-dedup`, `-10-crawler-trap`; runnable drill absent
2. taught mostly: `python:craft-lazy-deletion-heap-4-monotonic-time` (earliest-expiring package first, replay for out-of-order events), `python:craft-lazy-deletion-heap-2-validity-test`, `python:craft-append-only-log-derived-state-3-across-problems` (facts append-only, balance derived); refund and negative-balance policy absent
3. taught: `low-level-design:lcp-stack-trace-stream-contract-rules`, `low-level-design:lcp-stack-trace-stream-reflection-what-samples-know`
4. currency taught: `low-level-design:lcp-currency-conversion-reflection-routes-and-tolerance`; grid with eliminations: absent (no card found by search for the problem or its state trick)
**Write these:** 2 (refund returns credit to the package it came from with its original expiry, negative-balance policy), 4 (state = (cell, eliminations left), visited keyed by state, BFS gives shortest steps; owned by `x-know` X29, give the drill spec only). D20 is a drill assembly.
**Existing cards to read first:** `python:craft-lazy-deletion-heap-4-monotonic-time`, `low-level-design:lcp-stack-trace-stream-contract-rules`
**Requires:** none · **Evidence:** `agent_questions.md` section 5 D20-D23

## Drills D1, D2 (mapped, no separate leaf)
D1 task processor and D2 in-memory scheduler are the runnable parts of X38a and X3a; their points are counted there.

---

## Table

| leaf | weight | status | home | cards to write (estimate) |
|---|---|---|---|---|
| X1a | 5 | thin | system-design:sd.problem-breakdowns.job-scheduler.answer / more.fu-workflow-scheduler | 2 |
| X1b | 5 | covered | system-design:sd.problem-breakdowns.job-scheduler.answer | 0 |
| X1c | 5 | thin | system-design:more.fu-workflow-scheduler | 3 |
| X1d | 4 | covered | system-design:sd.problem-breakdowns.job-scheduler.beyond | 0 |
| X1e | 4 | thin | system-design:sd.problem-breakdowns.job-scheduler.beyond | 1 |
| X1f | 5 | missing | system-design:more.fu-workflow-scheduler | 1 |
| X2a | 4 | thin | system-design:more.fu-job-scheduler | 2 |
| X2b | 4 | covered | system-design:sd.problem-breakdowns.job-scheduler.beyond | 0 |
| X2c | 4 | thin | system-design:more.fu-job-scheduler | 1 |
| X2d | 4 | covered | system-design:more.fu-job-scheduler | 0 |
| X3a | 5 | thin | low-level-design:problems.components.workflow-task-scheduler | 4 |
| X3b | 5 | thin | code-core:round.formats | 1 |
| X3c | 4 | thin | low-level-design:problems.components.workflow-task-scheduler | 1 |
| X3d | 3 | thin | low-level-design:problems.components.lru-cache | 1 |
| X4a | 5 | covered | low-level-design:rounds.code-review | 0 (1 optional assembly) |
| X4b | 5 | covered | low-level-design:rounds.code-review | 1 (the shared assembly, required) |
| X4c | 4 | thin | low-level-design:parsing-io.formats | 1 |
| X4d | 4 | covered | low-level-design:rounds.code-review | 0 |
| X38a | 5 | thin | low-level-design:problems.components.task-scheduler | 3 |
| X19a | 3 | thin | system-design:sd.patterns.multi-step-processes.beyond | 2 |
| X19b | 3 | covered | system-design:sd.patterns.multi-step-processes.beyond | 0 |
| X19c | 3 | thin | system-design:sd.patterns.multi-step-processes.beyond | 2 |
| DR-b | 4 | thin | low-level-design:problems.backend-drills.idempotency-lease | 3 |
| DR-c | 4 | thin | low-level-design:problems.backend-drills.concurrency-controller, cron-fire-once | 3 |
| DR-d | 3 | thin | low-level-design:problems.backend-drills.{rollout-harness,task-validator,fail-to-pass,bug-injector} | 4 |
| DR-e | 3 | thin | low-level-design:problems.backend-drills.{safe-backfill,chunked-dataset-copy,usage-rollup,outbox-relay,webhook-delivery} | 5 |
| DR-f | 3 | thin | low-level-design:problems.backend-drills.web-crawler | 3 |

Estimate about 43 cards (the drill cards each use the LCP set of one runnable solution and short cards; count them as one each here). Not carded, with reasons: X1d, X2b, X2d, X4d, X19b are covered by the cited cards; X34 and the rest of the Vercel-covered families are not in this unit.

## Proposed new nodes (ready to paste)

```yaml
# skeleton/system-design.yaml  (root-level, sibling of more.fu-job-scheduler)
- id: more.fu-workflow-scheduler
  title: 工作流调度器（DAG）：依赖、重叠、回填与监控（Workflow Scheduler with DAGs）
  summary: 在任务调度器之上加依赖图：运行固定定义版本、剩余依赖计数、失败策略、取消、回填，以及 45 分钟的完整答法。
```

```yaml
# skeleton/low-level-design.yaml
# workflow-task-scheduler goes under problems.components (child, 10 spaces of indent like problems.components.task-scheduler).
# problems.backend-drills is a SIBLING of problems.components under `problems` (6 spaces of indent), not a child of it.
- id: problems.components.workflow-task-scheduler
  title: 带依赖的任务调度器：优先级、依赖、级联取消与重试（Dependency-Aware Task Scheduler）
  summary: 60 分钟独立实现一个内存调度器：就绪堆、依赖计数、worker 分配、取消与失败跳过、注入时钟，以及评审时的四个追问。

- id: problems.backend-drills
  title: 后端可靠性实战题（Backend Reliability Drills）
  summary: 每题一句规格、钉死行为的测试、常见陷阱和一份可运行解答：幂等、租约、回填、对账、投递。
  children:
  - id: problems.backend-drills.idempotency-lease
    title: 幂等键存储与租约队列（Idempotency Store and Lease Queue）
    summary: 单飞缓存、幂等键存首次结果、先落库再调用的扣款、带围栏令牌的租约队列（含 SQLite 变体）。
  - id: problems.backend-drills.concurrency-controller
    title: 自适应并发控制器（Adaptive Concurrency Controller）
    summary: 按积压和等待情况抬高或降低并发上限，带阻尼，用模拟的限流下游验证收敛。
  - id: problems.backend-drills.cron-fire-once
    title: cron 触发一次（Cron Trigger Fires Once）
    summary: 多个调度实例轮询 next_fire_at，靠 (workflow, scheduled_for) 唯一键只产生一个运行，含错过策略。
  - id: problems.backend-drills.rollout-harness
    title: 评测 rollout 外壳（Rollout Harness）
    summary: 带超时地跑 agent 命令和测试脚本，按退出码给奖励，写 JSONL，区分基础设施失败与 agent 失败。
  - id: problems.backend-drills.task-validator
    title: 任务静态校验器（Task Validator）
    summary: 参考解通过、空操作失败、Dockerfile 不泄漏测试和答案、测试用到的文件在说明里都有。
  - id: problems.backend-drills.fail-to-pass
    title: 失败转通过集合与抖动测试（Fail-to-Pass and Flaky Tests）
    summary: 由修复前后的逐测试结果算出两个集合，重复运行识别抖动，拒绝破坏原有通过的补丁。
  - id: problems.backend-drills.bug-injector
    title: AST 缺陷注入（Bug Injector）
    summary: 对函数做比较符替换、删除分支等变换，只保留让原本通过的测试失败的变体。
  - id: problems.backend-drills.safe-backfill
    title: 安全回填（Safe Backfill）
    summary: 按主键范围分批、限速、可从检查点恢复、幂等；回填期间的并发写入。
  - id: problems.backend-drills.chunked-dataset-copy
    title: 数据集分块复制（Chunked Dataset Copy）
    summary: 键集分页的分块、每块幂等、进度可见、复制完成前对外视为未完成。
  - id: problems.backend-drills.usage-rollup
    title: 用量汇总（Usage Rollup）
    summary: 按调用 ID 去重、迟到事件、带生效日期的价格表、缓存读取计价、整数金额。
  - id: problems.backend-drills.outbox-relay
    title: 发件箱中继与幂等消费者（Outbox Relay and Idempotent Consumer）
    summary: 中继发布后崩溃的重发、消费者按消息号去重。
  - id: problems.backend-drills.webhook-delivery
    title: Webhook 投递（Webhook Delivery）
    summary: 端点登记、签名、带抖动的退避重试、死信、状态接口；慢端点不阻塞别人，过期签名拒绝。
  - id: problems.backend-drills.web-crawler
    title: 爬虫（Web Crawler）
    summary: 广度优先带深度、规范化 URL 去重、按主机限速、robots.txt、有界并发。
```

## Open facts
1. The exact wording and requirement list of the Mercor scheduler prompts is paraphrase (the fetch tool capped quotes; `agent_questions.md` section 8): the leaves above answer a faithful summary, not the interviewer's words.
2. CSV-injection rule (cells starting with `=`, `+`, `-`, `@`) is stated in `agent_questions.md` X4 without a source; the writer should cite OWASP's CSV injection page or drop the source line.
3. Airflow catch-up and backfill semantics, Airflow trigger rules, and Dagster partition backfill are not in the research (only `airflow-bp`, `temporal-act`, `dagster` summaries were read); a writer needs the official docs before carding X19a point 5, X19c point 1 and the "run anyway" policy name in X1c.
4. Cache-read token pricing and effective-dated price handling for D17: the cost-attribution research belongs to `x-ops` X21; confirm with that unit's file before writing the usage-rollup card. The `craft.patterns` effective-dated-versions cards exist (folder `effective-dated-versions`) but I did not open them.
5. (Resolved by the check) `ai-dev:aid-tests-contract-mutation` and `low-level-design:ai-verification-mutation` were opened: they teach the idea of mutation testing, not the AST bug injector of D14.
6. Stale source: `research/companies/vercel/SKILL_MAP.md` marks Vercel leaves D6, D7, D9 as thin with "absent" points that now have cards (`ai-eng:aie-durable-deploy-inflight-runs`, `ml-system-design:msd-agents-durable-workflow-versioning`, `ai-eng:aie-durable-run-states-recovery`, `python:craft-dependency-graph-cycle-detection-6-pure-scheduler-and-async-shell`, `-7-async-shell-over-scheduler`); do not trust that file for the status of the scheduler topics.

## Not in this unit (found in the same research rows)
- Sorting-theory and counting questions of the May 2026 phone screen (insertion sort below n squared, a sort slower than n squared, subsequences, permutations; `prac-m-bg`) belong to `x-know` (X29 and neighbours).
- "Design an API that copies a dataset together with its tasks, model responses and grades" (`prac-m-screen`) is X15 in `x-backend`; drill D16 here is only its runnable part.
- The 80%-tier admission rule of drill D7 is X5 in `x-fleet-tasks`.

## Check log
Checker pass, 2026-12-18. Every card id in the file was confirmed to exist in `vault/`; nodes confirmed in the skeletons (`system-design.yaml`, `low-level-design.yaml`, `code-core.yaml`); no leaf contains candidate facts (public unit), and company talk appears only in research source tags and the Not-in-this-unit notes.
1. Completeness against `agent_questions.md` X1-X4, X19, X38 and section 5: added leaf X2d (the "repeating external side effects on retry" follow-up of X2 had no leaf; covered by existing cards) and leaf X3d (Anthropic OA "LRU Cache ... production quality, thread safety" named in X3, unmapped; thin, 1 card). Added a "Not in this unit" section for the sorting-theory questions (x-know), the dataset-copy API (x-backend X15) and the 80% tier rule (x-fleet-tasks X5).
2. X1a: point 7 now includes `replace` (research lists skip / queue / parallel / replace); point 2 lists the task states; point 3 changed from `absent` to `mentioned` (`msd-agents-durable-workflow-versioning` and `aie-durable-deploy-inflight-runs` teach pinning in-flight runs for a replay engine, not for a DAG table); new point 10 (pause, schedule or DAG edit, maximum lateness; mentioned in `hi-ans-job-scheduler-02-create-materialize` and `x08-misfire`). Point 9 confirmed `mentioned`: I opened both cards; each has one clause "补跑要限速" and no mechanism.
3. X1b: new point 7 (poison task), taught by `x05-poison` and `craft-retry-backoff-dead-letter-2`. `b02-fencing`, `x05-poison` and the lease cards opened; the writer's `taught` calls hold.
4. X1c: points 1 and 2 as marked; point 2 stays `absent` (card 6 of the dependency-graph set only says "上万任务时改维护入度计数，完成时给依赖者减一", an in-memory note; `hi-sdx-fu-job-scheduler-dag-event-due` is the scan without a counter; the job-scheduler reading says "依赖计数器" in one clause and is not a card). New points 7 (resume a failed run from the failed task) and 8 (data between tasks), both absent after search; added to "Write these" (now 2, 3, 7, 8, estimate 3 cards).
5. X1e confirmed: `x10-scanner-ha` states sharded scanners and the silence alarm; `x07-black-friday-queue` has queue depth and oldest wait; schedule lag and lease-expiry rate are not in any card.
6. X3a: new points 8 (exception and timeout isolation in the executor, absent) and 9 (self-check of failure modes; taught in pieces); both added to "Write these".
7. X4b: the writer's doubt confirmed. `concurrency-depth-gil-guarantee` (opened) says a `d[k]=v` is not interrupted and not half written and never says "old or new"; the mechanism is taught, the exact answer is not. Status stays `covered` but the shared assembly card with X4a is now required (table: 1 card).
8. X19a and X19c: the writer's "thin" calls are right. `b04-workflow-engines` and `n11-implementations` (opened) give DagRun/TaskInstance/executor and one Airflow line; `msd-training-pipeline-orchestrators` (opened) names Dagster in a list only. A search for xcom, data_interval, logical_date, catchup, trigger_rule, dagster found no other card. Check notes added to both leaves. X19b: added point 6 (fit and cost of Temporal), taught by `n11`, `n15-limitations` and the versioning card.
9. DR-d: status changed from `missing` to `thin`. `aid-tests-contract-mutation` and `ai-verification-mutation` were opened: they teach what a mutant is and how survival is read (concept of D14), and `aiq-swe-bench` defines F2P / P2P (concept of D13); the runnable parts, AST transforms, equivalent mutants and N-run flaky detection stay absent. D11 and D12 remain absent (searched harness, timeout classification, oracle, Dockerfile leak). D8 as `thin` rests on one bagu card and is accepted (the Little's-law and AIMD sentence is a mention, no controller).
10. DR-b point 4 confirmed absent: no card in the vault contains a single-statement `UPDATE ... RETURNING` claim.
11. Homes: all existing nodes found with the exact ids. `problems.backend-drills` is a sibling of `problems.components` under `problems`, not a child of it; the YAML comment was corrected. `more.fu-workflow-scheduler` follows the `more.fu-*` style. `problems.components.lru-cache` exists (used by X3d).
12. Counts: leaves 25 to 27 (X2d, X3d added; DR leaves counted as before), points to write 50 to 58, estimate 40 to 43 cards. No other `taught` call was downgraded; the cards I opened for the writer's five doubts are listed above.

## Check log (second pass, 2026-12-18)
Re-opened the writer's five doubts and searched with extra synonyms (入度, unmet, 依赖计数, fan-in, xcom, catchup, data_interval, logical date, dagster, trigger rule, 回填, backfill, 补跑, UPDATE RETURNING, CSV 注入, BOM).
1. X1a point 9 stays `mentioned`: both cards (opened) say only "补跑要限速". Added a pointer to `hi-c-sd-metrics-monitoring-x03-catchup-math` for the sizing arithmetic (not a mechanism; it concerns a metrics consumer). The writer's call holds.
2. X1c point 2 stays `absent`: the only in-vault counter text is one sentence in `craft-dependency-graph-cycle-detection-6` (line "上万任务时改维护入度计数，完成时给依赖者减一") and `-5` (入度 for thousands of nodes); no card has a database column, transaction or conditional flip. `hi-sdx-fu-job-scheduler-dag-event-due` (opened) is the dependency scan. Holds.
3. X4b point 2 stays `covered`, confirmed by opening `concurrency-depth-gil-guarantee`: "不会被别的线程打断，也不会读到写了一半的值" never says old versus new; the required shared assembly card stays in the table.
4. X19a / X19c: `msd-training-pipeline-orchestrators` (opened) describes Airflow as a scheduled DAG tool and names Dagster only in a list; a vault-wide grep for xcom, catchup, data_interval, logical date, dagster, trigger rule hits no other Airflow or Dagster card. 'thin' holds; X19a points 2-5 and X19c point 1 stay `absent`.
5. DR-d: grep for the drill terms found no harness, validator or AST-injector card; 'thin' for D13/D14 and absent for D11/D12 hold. D8 stays `thin`.
6. Completeness: added X1a point 11 (bounded run history), `taught` by `hi-ans-job-scheduler-06-scale-history` (opened: hot table, S3 archive, 7-day TTL). It is not a write item.
7. Recount: points to write unchanged at 58; points taught rises by 1 (about 106). No home id changed; no candidate facts or company talk found in the file.
