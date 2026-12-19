# x-sched-3 review (independent verifier, 2026-12-18)

## Coverage
| point | card |
|---|---|
| X38a 1 eligible-only heap, 5 complexity, 8 tests | problems-task-processor-eligible-heap (tests list also in streaming-placeholder) |
| X38a 3 version per task, reject after consume | problems-task-processor-update-deadline |
| X38a 4 cycle check, 6 concurrent consumers, 7 placeholder | problems-task-processor-streaming-placeholder |
| X19a 2 re-runnable transactions | hi-c-sd-multi-step-processes-b05-airflow-rerunnable-task |
| X19a 3,4,5 XCom, top-level code, catchup/backfill | hi-c-sd-multi-step-processes-b06-airflow-parse-xcom-catchup |
| X19c 1 asset, lineage, partitions | hi-c-sd-multi-step-processes-b07-dagster-asset |
| X19c 3,4 selection table, reasons to skip an engine | hi-c-sd-multi-step-processes-b08-pick-orchestrator |
| X19b (none to write) | existing Temporal cards |
| DR-b 2 validation rule | problems-backend-drills-idempotency-store |
| DR-b 3 | problems-backend-drills-charge-crash-points |
| DR-b 4 SQLite claim | problems-backend-drills-sqlite-lease-claim |
| DR-c 1 | problems-backend-drills-tier-admission |
| DR-c 2 | problems-backend-drills-next-limit-controller |
| DR-c 3 | problems-backend-drills-cron-fire-once |
| DR-d 1,2,3,4 | rollout-harness, task-validator, fail-to-pass-sets, ast-bug-injector + mutant-validation |
| DR-e 1,2,3,4,5 | safe-backfill, chunked-copy, usage-rollup, outbox-relay, webhook-delivery |
| DR-f 1,2,4 (3 existing) | web-crawler, credit-ledger, grid-k-eliminations |

Checks run: all 96 writer tests re-run, pass; controller simulation re-run (settle 160 / 23 / 33 ticks, min limit 18 in outage, naive swing 95: match); arithmetic recomputed (13,200,000; 8,800,000; 2,016; 2*0.5^8=0.78%; 30x10/5=60 s); Terminal-Bench 229 to 89, 3 reviewer-hours, SWE-smith 40.2% / 13 transforms / two minutes confirmed in agent_questions.md; D7 80% rule confirmed (X5). Airflow, Dagster and SQLite claims are the writer's fetched or general knowledge; none contradicted.

## Findings
- problems-task-processor-eligible-heap | weak | complexity said "see 追问" for the cycle-check cost but no follow-up covered it | added the follow-up (DFS only when someone already depends on the task, worst case O(V+E); children-first order does no DFS)
- hi-c-sd-multi-step-processes-b06-airflow-parse-xcom-catchup | wrong | "100 files x 0.5 s = one round costs 50 s more" read as wall-clock though parsing is parallel | reworded to cumulative 50 s of parse work
- hi-c-sd-multi-step-processes-b06-airflow-parse-xcom-catchup | unverified | XCom "stored in the metadata DB" is only the default backend | table now says 默认存在元数据库里
- problems-backend-drills-rollout-harness | weak | the exit 0/1/other rule was presented as a pytest convention; it is a chosen design | worded as own convention borrowing pytest codes
- problems-backend-drills-rollout-harness | missing | a verifier timeout may be caused by the agent's own infinite loop, so "always infra" hides it | added follow-up: retry once, then infra_failure with log
- problems-backend-drills-usage-rollup | weak | "failed call is costed" stated as fact; vendors differ | marked as this spec's rule, added the service-error case
- problems-backend-drills-next-limit-controller | unverified | settle times are own simulation | card states the setup and presents them as the run's results; kept
- problems-backend-drills-sqlite-lease-claim | unverified | write-lock reasoning, RETURNING >= 3.35 | consistent with SQLite behaviour; kept
- hi-c-sd-multi-step-processes-b08-pick-orchestrator | unverified | third-durable-timer heuristic | labelled as a heuristic on the card; kept
- X19a/X19c | missing (not fixable offline) | trigger rules and Dagster staleness not taught | left as stated by the writer

Gate: validate 0 errors (low-level-design, system-design); plain_style, card_len (--over 800), check_mermaid (15/15), phone_diagrams ok.

DONE
