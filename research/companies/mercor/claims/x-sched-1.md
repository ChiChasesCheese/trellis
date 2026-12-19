# x-sched-1 claims (system-design cards, general knowledge)
card id | claim | basis
hi-ans-job-scheduler-07-version-pin | run pins def_version, in-flight edit must not add/remove nodes (unmet counters computed from the pinned edges) | design reasoning from x-sched X1c point 2; agent_questions.md X1 data model
hi-ans-job-scheduler-07-version-pin | pause/disable, schedule edit recompute next_fire_at, max lateness | cards/x-sched.md X1a point 10; hi-c-sd-job-scheduler-x08-misfire (max lateness)
hi-ans-job-scheduler-07-version-pin | replay engines pin code version for determinism | vault ml-system-design msd-agents-durable-workflow-versioning
hi-ans-job-scheduler-07-version-pin | generation column in unique key for forced re-run | own design choice, stated as such
hi-ans-job-scheduler-08-backfill | backfill = separate throttled job, own cap, lower priority, resumable by cursor, idempotent via run unique key | agent_questions.md X1 (missed occurrences bullet) + X1a point 9
hi-ans-job-scheduler-08-backfill | 30 days / cap 3 = 10 waves; 200 tasks x 30 s = 100 task-min per run; 30 runs = 3,000 task-min; 10 slots = 300 min | python3 recomputed (assumed inputs, labelled as an example)
hi-sdx-fu-workflow-scheduler-45min-answer | 50k runs/day x 10 tasks = 500k tasks = 5.8/s; 5,000 runs x 10 / 60 s = 833/s; 500 B x 500k = 250 MB/day, 7 days 1.75 GB | python3 recomputed; all inputs are stated assumptions
hi-sdx-fu-workflow-scheduler-45min-answer | route 0-5/5-15/15-30/30-45 and the delta from the cron answer | cards/x-sched.md X1f, agent_questions.md X1
hi-sdx-fu-workflow-scheduler-unmet-counter | 10,000 x 10,000 = 10^8 vs 10,000 x 2 = 2x10^4, ratio 5,000 | python3 recomputed
hi-sdx-fu-workflow-scheduler-unmet-counter | finish/release code and the test run and pass | /private/tmp scratchpad counter.py (sqlite3), run 2026-12-18
hi-sdx-fu-workflow-scheduler-unmet-concurrency | Postgres read committed: UPDATE col = col - 1 waits for the row lock and re-reads the latest row | general PostgreSQL behaviour (docs, concurrency control, read committed); not fetched. LEAST SURE
hi-sdx-fu-workflow-scheduler-failure-policy | Airflow trigger rules: all_success default, all_done, none_failed, none_failed_min_one_success; skips cascade through all_success and all_failed; docs recommend none_failed_min_one_success for joins after branching | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html (fetched 2026-12-18)
hi-sdx-fu-workflow-scheduler-failure-policy | skip / run-anyway / fail-run policies and which each suits; skipped with reason | agent_questions.md X1 (failure policy: skip, run anyway, fail run); the use cases are own reasoning
hi-sdx-fu-workflow-scheduler-rerun-from-failure | resume rule: reset failed + skipped, keep succeeded, attempt+1, recompute counters from parents; code and test pass | scratchpad resume.py run 2026-12-18; rule from cards/x-sched.md X1c point 7
hi-sdx-fu-workflow-scheduler-task-outputs | small inline / large pointer, 64 KB threshold, 1,000 x 64 KB = 64 MB, attempt-scoped path, upload before commit | own design; threshold is a stated choice, arithmetic checked
hi-c-sd-job-scheduler-b05-health-metrics | schedule lag, lease-expiry rate, two-path split, oldest-overdue gauge | agent_questions.md X1 last bullet; cards/x-sched.md X1e; 2-second precision from hi-ans-job-scheduler-03-dispatch
hi-c-sd-job-scheduler-b05-health-metrics | worked numbers: 10:00:07 - 10:00:00 = 7 s; 12 / 4,000 = 0.3% | python3 recomputed
hi-sdx-fu-job-scheduler-result-endpoint | 10,000 clients / 2 s = 5,000 QPS; x 1 MB = 5 GB/s; x 1 KB = 5 MB/s | python3 recomputed
hi-sdx-fu-job-scheduler-result-endpoint | 422 for same key different body, 409 in progress, 410 Gone after retention | bagu/payments idempotency cards (read via x-sched.md coverage); 410 is own choice
hi-sdx-fu-job-scheduler-job-completion-counter | tasks_open decrement in the task-result transaction; on_task_failure fail_fast/continue; hot row: 1,000 x 1 ms = 1 s per s | python3 recomputed; the 1 ms lock hold is an assumption, labelled
hi-sdx-fu-job-scheduler-lazy-expansion | 1e6 x 200 B = 200 MB; / 5,000 per s = 200 s; K = 2 x 1,000 | python3 recomputed; inputs are assumptions
hi-sdx-fu-job-scheduler-lazy-expansion | completion must count unmaterialised tasks | own design, checked against the failure it prevents
DONE 12 cards
