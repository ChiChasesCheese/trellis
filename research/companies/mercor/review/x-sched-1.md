# x-sched-1 review (X1a-X1f, X2a-X2c)

## Coverage
| point | card |
|---|---|
| X1a 3, 10 (version pin, pause, schedule edit, max lateness) | hi-ans-job-scheduler-07-version-pin |
| X1a 9 (backfill) | hi-ans-job-scheduler-08-backfill |
| X1b, X1d, X2b (covered, no writes) | existing cards, per unit file; fold of 45min card gives one-liners |
| X1c 2 (unmet counter, transaction) | hi-sdx-fu-workflow-scheduler-unmet-counter, ...-unmet-concurrency |
| X1c 3 (failure policy) | hi-sdx-fu-workflow-scheduler-failure-policy |
| X1c 7 (rerun from failure) | hi-sdx-fu-workflow-scheduler-rerun-from-failure |
| X1c 8 (task outputs) | hi-sdx-fu-workflow-scheduler-task-outputs |
| X1e 1, 3, 4 (health) | hi-c-sd-job-scheduler-b05-health-metrics |
| X1f 1, 2 (45 min route, delta) | hi-sdx-fu-workflow-scheduler-45min-answer |
| X2a 3 | hi-sdx-fu-job-scheduler-result-endpoint |
| X2a 4, 5 | hi-sdx-fu-job-scheduler-job-completion-counter |
| X2c 3 | hi-sdx-fu-job-scheduler-lazy-expansion |

## Findings
hi-sdx-fu-workflow-scheduler-failure-policy | wrong | summary counts "成功 3、失败 1、跳过 2" did not match the diagram's scenario (2 succeeded: extract, cleanup) | changed to 成功 2、失败 1、跳过 2
hi-sdx-fu-workflow-scheduler-rerun-from-failure | wrong | test text said d and e both wait for c; e waits for d | rewrote: d waits c, e waits d; code run, assertions pass
hi-sdx-fu-job-scheduler-lazy-expansion | weak | one-line answer said expand when ready < K, body says low water K/2 | aligned the one-liner to low water, refill to K
hi-sdx-fu-workflow-scheduler-unmet-concurrency | verified | Postgres read committed: UPDATE col=col-1 waits on the row lock then re-evaluates against the latest committed row (documented EvalPlanQual behaviour); claim kept; code and test run in sqlite and pass | none
hi-sdx-fu-workflow-scheduler-unmet-counter | verified | finish/release code run with the concurrency test (duplicate report, diamond, failed parent skip) passes; 10^8 vs 2x10^4 = 5,000x | none
hi-sdx-fu-workflow-scheduler-45min-answer | verified | 5.8/s, 833/s, 250 MB, 1.75 GB recomputed | none
hi-ans-job-scheduler-07-version-pin / -08-backfill | verified | generation key is own design, stated as such in the follow-up and consistent in both cards; 100 task-min, 3,000, 300 min, 10 waves recomputed | none
hi-sdx-fu-workflow-scheduler-task-outputs, job-completion-counter | verified | 64 KB and 1 ms are labelled as own/assumed choices; 64 MB, 1 s recomputed | none
hi-c-sd-job-scheduler-b05, result-endpoint, lazy-expansion | verified | 7 s, 0.3%, 5,000 QPS, 5 GB/s vs 5 MB/s, 200 MB, 200 s recomputed | none
Sceptic follow-ups for weight 4-5 leaves (cancel, long tasks, health, backfill, duplicates, negative counter, fan-out) are answered in the folds. No pointers, company talk or candidate content found.
Gate: validate 0 errors; plain_style ok; phone_diagrams ok (4 folders); check_mermaid 11/11; card_len prints nothing; term_order n/a (no terms.yaml for system-design).

DONE
