# x-sched-2 review (independent verifier, 2026-12-18)

## Coverage
| point | card |
|---|---|
| X2d (none to write) | existing cards; assembly via charge-then-record |
| X3a 1,9 test list + failure self-check | problems-workflow-task-scheduler-contract-and-test-list |
| X3a 2,8 assign seam, exception/timeout isolation | problems-workflow-task-scheduler-assign-complete-seam |
| X3a 5 cancel vs skip | problems-workflow-task-scheduler-cancel-vs-skip |
| X3a 7 complexity | contract-and-test-list, state-and-invariants (table) |
| X3b 2,5 solo build + review | cc-round-formats-solo-build-then-review |
| X3c four follow-ups | problems-workflow-task-scheduler-review-followups |
| X3d 4,5 LRU production checklist | problems-lru-cache-production-review-checklist |
| X4a assembly | rounds-code-review-charge-then-record |
| X4b old/new value sentence | rounds-code-review-cache-race |
| X4c 2,3,4,5 | parsing-io-formats-csv-export-review |
| X4d (none to write) | existing bug-bash cards |

Checks run: 27 writer tests pass; card snippets extracted and run (LRU 3 tests, charge 4, csv 5: pass); 50,000-chain submit+cancel 0.085 s (re-measured); BadCache called compute 16 of 16 times in 3 runs; OWASP list (= + - @ tab CR LF, full-width, tab-in-quotes, Excel re-save caveat) matches the CSV card; retry calls [0,1,3] hold for delay 1 s, 2 s.

## Findings
- problems-workflow-task-scheduler-contract-and-test-list | wrong | complexity said submit O(依赖数) while the state card table says O(V+E) | changed to O(V+E)（整批一次 Kahn）
- problems-workflow-task-scheduler-assign-complete-seam | weak | [0,1,3] stated without the delays that produce it | added "delay_for 取 1 秒、2 秒时"
- problems-workflow-task-scheduler-review-followups | weak | multi-process claim "UPDATE ... WHERE state='ready'" had no ordering, no reclaim | now names the priority-ordered SKIP LOCKED claim with RETURNING and lease-expiry reclaim
- rounds-code-review-charge-then-record | missing | reconcile (point 4) only described, no code, though tested | added a 9-line reconcile snippet (run, passes)
- rounds-code-review-charge-then-record | wrong | follow-up said a pending reader must query first, but the card's code re-calls with the same key | rewritten: same-key re-call is safe because the vendor dedupes; query first only if the vendor lacks keys
- problems-workflow-task-scheduler-state-and-invariants | unverified | the 11 s pre-fix figure is not on the card; 0.08 s re-measured and holds | none needed
- rounds-code-review-cache-race | unverified | free-threaded 3.13t claim comes from an existing card, true per PEP 703 | kept
- parsing-io-formats-csv-export-review | unverified | Excel garbling without BOM is general knowledge, worded "常" | kept; \N already framed as an example
- rounds-bug-bash-bug-classes | missing (not editable here) | external-call/partial-failure class absent from the list | left for the owner of that card

Gate: plain_style, card_len, check_mermaid, phone_diagrams ok; validate 0 errors for low-level-design and code-core.

DONE
