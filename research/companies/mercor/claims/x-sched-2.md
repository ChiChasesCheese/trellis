# x-sched-2 claims (public cards, general knowledge)
card id | claim | basis
problems-workflow-task-scheduler-contract-and-test-list | 9 assertions, 7 states, complexity list | own design; scratchpad wts.py + test_wts.py (10 tests pass, 2026-12-18); agent_questions.md X3 bullets
problems-workflow-task-scheduler-contract-and-test-list | five failure modes (threads first, no tests, in-place heap edit, recursion, no working version) | agent_questions.md X3 "Common ways to fail"
problems-workflow-task-scheduler-state-and-invariants | find_cycle returns concrete cycle; set drops duplicate edges; atomic submit | scratchpad wts.py tests (cycle, diamond with duplicate edge, unknown dep)
problems-workflow-task-scheduler-state-and-invariants | 50,000-node chain submit + cancel 0.08 s; per-task set copy was O(n^2) (11 s before fix) | measured pytest --durations, 2026-12-18
problems-workflow-task-scheduler-assign-complete-seam | attempt number as fence; stale report ignored; retry calls at clock 0,1,3 (delay_for 1,2 s) | test_retry_then_success_with_injected_clock, test_stale_attempt_ignored
problems-workflow-task-scheduler-assign-complete-seam | catch Exception not BaseException; complete outside try | design choice; Python docs exception hierarchy
problems-workflow-task-scheduler-cancel-vs-skip | cancel/skip/running table; iterative walk; diamond unmet 2 -> 1 never 0 | tests test_cancel_root..., test_cancel_running_refused, test_failed_dependency_skips; reasoning
problems-workflow-task-scheduler-review-followups | persistence/multi-process/rate limit/1M answers | agent_questions.md X3 last bullet; mechanisms from existing cards (y04 lease fencing, token bucket lazy refill, lazy-deletion compaction)
problems-lru-cache-production-review-checklist | OrderedDict.move_to_end([]) raises KeyError (not TypeError), so hash(key) needed | run on Python 3.14.8, 2026-12-18
problems-lru-cache-production-review-checklist | class 25 lines, 4 tests pass incl. 8 threads x 2000 | scratchpad lru.py, test_lru.py
parsing-io-formats-csv-export-review | dangerous leading chars = + - @ tab CR LF; prefix ' or quote with tab; not reliable in Excel after re-save; full-width variants | OWASP https://community.owasp.org/attacks/CSV_Injection (fetched 2026-12-18)
parsing-io-formats-csv-export-review | Excel needs BOM for UTF-8 (utf-8-sig writes EF BB BF) | test_utf8_bom_file_opens_in_excel; Excel behaviour is general knowledge, not fetched
rounds-code-review-charge-then-record | pending row + key, same-key retry, reconcile; 4 tests pass (sqlite3, fake provider) | scratchpad charge.py, test_charge.py; existing bagu-timeout-unknown-1..3 and craft-external-call-outside-the-lock-5
rounds-code-review-cache-race | BadCache computes >1 time with 16 threads/10 ms compute; Cache computes once; exception not cached; slow key does not block | scratchpad cache.py, test_cache.py (4 pass)
rounds-code-review-cache-race | free-threaded builds from 3.13t expose the race | existing card concurrency-depth-gil-guarantee
cc-round-formats-solo-build-then-review | budget 0-5/5-35/35-50/50-60, limits list, review script | agent_questions.md X3; own structure, no measured data
DONE 10 cards
