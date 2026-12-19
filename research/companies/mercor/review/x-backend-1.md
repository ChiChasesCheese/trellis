# x-backend-1 review

Method: ran the claim SQL, NOWAIT, NOT NULL path, unique index, INVALID index, DROP/CREATE INDEX CONCURRENTLY in a transaction, lock queue, RR and RC second-writer, sort spill on a real PostgreSQL 16.2 (pgserver, scratchpad). Fetched the isolation-levels manual page for the unique-violation claim (1 fetch).

## Coverage
| point | card |
|---|---|
| X16a 3, 10 | hi-sdx-pg-second-writer-by-level, hi-sdx-pg-claim-query-scale |
| X16a 5 (full answer) | hi-sdx-pg-claim-two-workers-answer |
| X16b 4 | hi-sdx-pg-read-explain-buffers |
| X16b 5 | hi-sdx-pg-fine-at-1x-falls-at-10x (+ hi-sdx-pg-slow-query-answer) |
| X16b 6 | hi-sdx-pg-orm-n-plus-one |
| X16c 1, 6, 9 | hi-sdx-pg-pool-exhausted-answer, hi-sdx-pg-pool-wait-arithmetic |
| X16d 5 | hi-sdx-nosql-mongodb-when-and-verify |
| X14a 3 | hi-sdx-mig-rename-column-answer (also hi-sdx-mig-pg-add-not-null-column) |
| X14b 1 | hi-sdx-mig-pg-lock-queue |
| X14b 2, 3 | hi-sdx-mig-pg-add-not-null-column |
| X14b 4, 5, 8, 9 | hi-sdx-mig-pg-indexes-constraints |
| X14c 1, 3 | hi-sdx-mig-rewrite-playbook |
| X14c 4, 5, 9 | hi-sdx-mig-parity-replay |
| X14c 6 | hi-sdx-mig-exit-criteria |
| X44a-c | covered, no cards needed |

## Findings
hi-sdx-pg-fine-at-1x-falls-at-10x | wrong | story two: 5万行 x 100 B = 5 MB already exceeds work_mem 4 MB at 1x, and raw bytes are not the in-memory size (30,000 rows of ~100 B spilled in a test) | replaced with measured case: 1万行 quicksort Memory 1556kB, 10万行 external merge Disk 10288kB
hi-sdx-mig-pg-indexes-constraints | wrong | said a failed concurrent unique build always leaves an INVALID index that enforces uniqueness; a test with duplicates found in the first scan left an INVALID index that did NOT enforce (manual: only if the failure is in the second scan) | wording narrowed to the second-scan case
hi-sdx-pg-pool-wait-arithmetic | wrong | "30 秒超时的调用方，从第 2 批起全部超时" ignored that the 100 s operation itself exceeds 30 s | now about the 30 s connection-acquire timeout, 80 operations fail
hi-sdx-pg-pool-wait-arithmetic | weak | "有效 100 倍" compared unlike things; "长尾占用大部分连接" unsupported | rewritten: holding time /100 means connections /100; pool would need 100 connections; size on p99 holding time with margin
hi-sdx-pg-claim-query-scale | missing | widening the claim to expired leases defeats the partial index (WHERE no longer implies status='queued') | added bullet: reclaim expired leases in a separate low-frequency statement; relabeled "都要的前提" to "锁的范围"
hi-sdx-pg-read-explain-buffers | weak | rows described as total output; with loops>1 it is a per-loop average | clarified
hi-sdx-pg-orm-n-plus-one | style | code comment carried a meta claim ("已在 SQLite 上跑过") | removed
hi-sdx-nosql-mongodb-when-and-verify | style | mermaid label 'write read concern' 18 chars (>16) | changed to 读写确认级别
hi-sdx-pg-claim-two-workers-answer | verified | SQL executed: two sessions got ids 1 and 2, uncommitted holder skipped; NOWAIT raised LockNotAvailable | none
hi-sdx-pg-second-writer-by-level | verified | RR gave SQLSTATE 40001 "could not serialize access due to concurrent update"; RC second UPDATE affected 0 rows; unique-violation under Serializable quoted from manual | none
hi-sdx-mig-pg-lock-queue | verified | ALTER (lock_timeout 3s) waited behind an open ACCESS SHARE txn; a later SELECT blocked behind the ALTER and was released when the ALTER timed out | none
hi-sdx-mig-pg-add-not-null-column | verified | constant default add, volatile default add, NOT VALID check, VALIDATE failing on NULLs then passing, SET NOT NULL all ran | none
hi-sdx-mig-pg-indexes-constraints | verified | CREATE/DROP INDEX CONCURRENTLY inside a transaction both error; UNIQUE USING INDEX ran | none

Gate: validate 0 errors (no warning names these cards); plain_style, check_mermaid, phone_diagrams, card_len pass.

DONE
