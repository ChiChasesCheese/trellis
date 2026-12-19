# Unit `x-backend`: backend fundamentals the posting names (X13-X18, X44)
Nodes the writer will own: existing `system-design:sd.deep-dives.postgres.more`, `system-design:more.online-migration-ladder`, `system-design:more.doc-vs-kv`, `system-design:sd.core-concepts.api-design.beyond`, `system-design:more.api-grpc-webhook`; NEW `system-design:more.fu-async-handler-framework`, NEW `system-design:more.dataset-versioning-copy-api` (YAML at the end). No card is needed for X44 (all three leaves covered; the kafka and bagu nodes are listed only as homes).
Leaves: 20. Points: 166 (recounted after the third check). Points to write (absent or mentioned): 65. Points already taught: 101.

How I read the material. Every card cited below was opened and read (question and answer, at least the head of the answer; the points I mark `taught` I checked against the card text, not against its title). Card ids are `<domain>:<file name without .md>`; `vercel-deck:` is `vault/interviews/companies/vercel/deck/cards`. All `system-design:` cards under `premium/` and `cross/` are local-only like the rest of that domain; new cards in that domain follow the same rule. The vault is strong here: classic idempotency, retry, breaker, outbox, webhook, isolation, migration, Kafka delivery semantics are all taught, often several times. What is missing is (a) the Postgres-specific safe-DDL table, (b) the handler-framework contract and honest-state bulk API, (c) the dataset / grade data model and its copy API, (d) assembled spoken answers for the reported prompts, (e) a few Postgres plan-reading facts. Drills D15, D16, D18, D19 are written by unit `x-sched` (leaf DR-e); this unit writes only the concept cards and does not repeat the drills. Dataset-copy chunking mechanics are already taught by `system-design:hi-fix-resumable-job-01/02/03`.

Rules for all leaves: a card is general knowledge. Mercor's Contracts post is a named example with its numbers ("Mercor's post reports ...", the publisher's own figures, re-read by the verifier on 2026-12-18), never "Mercor asks"; those numbers live in the `industries` branch (unit `industry`) and in no general card of this unit. Facts that I could not check in the vault are marked `absent`, and the facts the card must carry come from the research file named in each leaf; the writer reads the primary source (tags in `agent_questions.md` section 1: `mc-contracts`, `strongmig`, `pg-iso`, `pg-select`, `outbox`, `stripe-idem`) before writing a number, a version threshold or a quotation.

Order of the unit (each leaf needs only terms taught earlier or by a cited card): X16a, X16b, X16c, X16d, X14a, X14b, X14c, X44a, X44b, X44c, X13d, X13b, X13c, X13a, X17a, X17b, X18a, X18b, X15a, X15b.

---

## X16a · W4 · thin · home `system-design:sd.deep-dives.postgres.more`

**Interviewer question:** "Two workers claim the same task. Show me the SQL that prevents it." "What does Read Committed do when two transactions update the same row?" (X16, DERIVED from the posting line "transactions and isolation")
**What is screened:** whether the candidate knows what each Postgres isolation level does under a write-write conflict, and can write the claim query for a queue-like table.
**A strong answer contains (all points):**
1. Read Committed (the Postgres default) takes a new snapshot per statement; a concurrent updater of the same row waits for the first transaction, then re-evaluates its WHERE clause against the updated row (`pg-iso`).
2. Repeatable Read in Postgres is snapshot isolation with no phantoms; if the row changed since the snapshot the second transaction fails with "could not serialize access due to concurrent update" (SQLSTATE 40001) and the application must retry the whole transaction.
3. Serializable adds read-write dependency tracking (SSI), can abort with 40001 and also with unique-violation errors a serial run would not have produced; the application "must be prepared to retry" (`pg-iso`).
4. A retry loop is bounded, re-reads from scratch and has no external side effect inside the transaction.
5. The claim query: `SELECT ... WHERE status='queued' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED` (or one `UPDATE ... SET status='running', owner, lease_until, attempt=attempt+1 ... WHERE id = (subquery with SKIP LOCKED) RETURNING`); the manual warns SKIP LOCKED gives "an inconsistent view of the data" and is meant for queue-like tables (`pg-select`); a crashed worker's row comes back when the lease expires and `attempt` is the fencing token for late writes.
6. Without a lock: one conditional `UPDATE ... WHERE status='queued'` and read the affected-row count, or a unique-constraint insert; the database decides the winner, not an earlier SELECT.
7. The same level name behaves differently in InnoDB (the second transaction blocks and continues from the latest row, so "read then write an absolute value" is wrong; write `n = n + 1`): name the engine in the answer.
8. Lost update versus write skew: row locks and atomic updates stop the first; the second needs a locked premise row or Serializable.
9. Follow-up "what if a task needs several rows locked": take locks in one fixed order (for example by id) so two workers cannot wait on each other (deadlock).
10. Follow-up "does the claim query scale": a partial index on the queued rows (`WHERE status='queued'`) keeps the scan short while most rows are finished; `NOWAIT` is the alternative to `SKIP LOCKED` when the caller wants an error instead of skipping.
**Coverage:**
1. taught: `system-design:hi-mock-airbnb-wallet-08-dive-two-withdrawals` (UPDATE takes the row lock, the second waits for the first commit, Postgres Read Committed re-checks the WHERE against the latest row, so `ready_to_use >= 50000` is false and 0 rows update); also `system-design:hi-c-sd-postgres-n21-isolation-levels` (per-statement snapshot), `system-design:hi-c-sd-gopuff-x11-serializable-retry` (waits for the row lock)
2. taught: `system-design:hi-sdx-cont-rr-dialects` (40001, retry loop), `system-design:hi-c-sd-postgres-n21-isolation-levels` (no phantoms in PG Repeatable Read)
3. mentioned: `system-design:hi-c-sd-gopuff-b02-ssi-and-claim`, `system-design:hi-sdx-cont-2pl-ssi` (SSI aborts, application retries); the extra unique-violation error is absent
4. taught: `system-design:hi-c-sd-gopuff-x11-serializable-retry` (capture 40001, retry whole transaction, cap the retries, no external effects)
5. taught: `system-design:hi-c-sd-postgres-b04-locks-queues`, `system-design:hi-c-sd-flash-sale-b02-hot-row-and-skip-locked` (the "inconsistent view" warning, no ordering guarantee), `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing` (lease columns, attempt as fencing token)
6. taught: `python:craft-atomic-claim-check-then-act-4-db-primitives`, `system-design:hi-c-sd-gopuff-x11-serializable-retry`
7. taught: `system-design:hi-sdx-cont-rr-dialects`
8. taught: `system-design:hi-sdx-cont-write-anomalies`, `system-design:hi-c-sd-postgres-n20-lock-vs-serializable`
9. taught: `system-design:hi-c-sd-gopuff-x11-serializable-retry` (multi-item row locks in the same order, for example sorted by id, to avoid crossed waits)
10. mentioned: `system-design:hi-c-sd-postgres-n08-partial` (partial index for a subset); its use on a claim query and `NOWAIT` are absent
**Write these (points no card teaches):** 10 as one extra paragraph inside the card below (partial index on queued rows, `NOWAIT` versus `SKIP LOCKED`; manual `pg-select`). 3 (the unique-violation abort at Serializable) as the last line of one short card "what the second writer does at each level" (wait-and-re-evaluate at Read Committed, taught by `hi-mock-airbnb-wallet-08`, so one line that links it; 40001 at Repeatable Read; 40001 or unique violation at Serializable), facts from `pg-iso` (https://www.postgresql.org/docs/current/transaction-iso.html); read the page before writing the sentences.
**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-cont-rr-dialects`, `system-design:hi-c-sd-postgres-b04-locks-queues`, `system-design:hi-c-sd-gopuff-x11-serializable-retry`, `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing`, `system-design:hi-mock-airbnb-wallet-08-dive-two-withdrawals`
**Known problems in cited cards (report, do not fix):** none found; `hi-c-sd-flash-sale-b02` quotes the SKIP LOCKED caveat correctly.
**Requires:** none · **Evidence:** `agent_questions.md` X16, `pg-iso`, `pg-select`

---

## X16b · W4 · thin · home `system-design:sd.deep-dives.postgres.more`

**Interviewer question:** "Tell me about the query that fell over at 10x traffic." (the posting line, X16) "Your query was fine at 1x. What can make it fall over at 10x?" (DERIVED)
**What is screened:** a method for finding and fixing a slow query (index, plan, pagination), not a list of tricks.
**A strong answer contains (all points):**
1. Triage first: is it one statement or everything? Find the top statement by total time, do not add indexes blindly.
2. Composite index order: equality columns first, then the range or sort column; only the leftmost prefix is usable; the query pattern can override raw selectivity.
3. Covering index (`INCLUDE`) so the query never touches the table; partial index for the "ready" subset; every index costs on every write.
4. Read a plan: `EXPLAIN (ANALYZE, BUFFERS)`; Seq Scan versus Index Scan; estimated rows versus actual rows; buffers hit versus read.
5. Why a fine query falls over at 10x: the planner flips plan as statistics or selectivity change; a sort spills to disk; lock waits behind a long transaction; the connection limit (see X16c).
6. N+1: one query per row of the first result; count queries as a function of nesting, fix with a batched `IN` / join.
7. Keyset pagination instead of OFFSET, with a unique tie-break key.
8. Update-heavy hot rows bloat under MVCC; a long transaction stops cleanup.
9. Verify the fix: compare plan and timing before and after, on production-shaped data.
**Coverage:**
1. taught: `bagu:bagu-slow-sql-triage-1-path` (one query slow versus all slow; tools are MySQL's, the method is general)
2. taught: `system-design:hi-c-sd-db-indexing-n13-composite`, `system-design:hi-c-sd-postgres-x01-index-design`, `system-design:hi-c-sd-scaling-reads-n14-slow-queries`
3. taught: `system-design:hi-c-sd-postgres-n07-covering`, `system-design:hi-c-sd-postgres-n08-partial`
4. mentioned: `system-design:hi-c-sd-db-indexing-b03-py-index-miss` (read `EXPLAIN ANALYZE`: Index Scan versus Seq Scan, estimated versus actual rows), `system-design:hi-c-sd-postgres-b05-keyset`, `bagu:bagu-slow-sql-triage-3-index-slow` (MySQL `EXPLAIN ANALYZE`); `BUFFERS` and the other plan nodes (joins, sort, hash) are absent
5. mentioned: `bagu:bagu-slow-sql-triage-3-index-slow` (optimizer picks a wrong index on stale statistics, filesort), `system-design:hi-c-sd-postgres-b05-keyset` (stale statistics, run ANALYZE), `bagu:bagu-isolation-levels-6-long-txn` (lock waits behind a long transaction); a sort spilling past `work_mem` to temporary files is taught for the mechanism by `under-the-hood:uth-storage-query-exec-2-external-sort` (not tied to "fine at 1x, falls over at 10x"); the Postgres plan flip is absent
6. mentioned: `system-design:hi-c-sd-api-design-x05-n-plus-one` (the arithmetic, in a GraphQL resolver); the ORM lazy-load form is absent
7. taught: `system-design:hi-c-sd-api-design-b01-keyset`, `system-design:hi-c-sd-postgres-b05-keyset`, `bagu:bagu-deep-pagination-1-offset-keyset`
8. taught: `system-design:hi-c-sd-postgres-b01-mvcc-vacuum`, `system-design:hi-c-sd-flash-sale-b02-hot-row-and-skip-locked`
9. taught: `low-level-design:performance-measure-query-plan`, `bagu:bagu-leftmost-index-failure-5-verify`
**Write these (points no card teaches):** 4 (how to read one Postgres plan: node types and `BUFFERS`; the Seq Scan and estimate-versus-actual part is already in `hi-c-sd-db-indexing-b03-py-index-miss`, do not repeat it; one worked example), 5 (one worked story of a 1x-fine query at 10x: plan flip, sort spill, lock wait; numbers computed, not invented), 6 (ORM N+1 with the query count). Facts from the Postgres manual pages for EXPLAIN and the planner statistics; neither is in the research (open fact 6). In story 5 the sort-spill step links `uth-storage-query-exec-2-external-sort` instead of re-teaching it.
**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-postgres-x01-index-design`, `system-design:hi-c-sd-postgres-b05-keyset`, `bagu:bagu-slow-sql-triage-1-path`, `bagu:bagu-slow-sql-triage-3-index-slow`
**Known problems in cited cards (report, do not fix):** the triage cards (`bagu-slow-sql-triage-*`) are MySQL-only; no Postgres triage card exists, so a Postgres question gets MySQL tools.
**Requires:** none · **Evidence:** `agent_questions.md` X16

---

## X16c · W4 · thin · home `system-design:sd.deep-dives.postgres.more`

**Interviewer question:** "Your connection pool is exhausted at 100 concurrent operations." (X16, DERIVED from Mercor's Contracts post, which lists MongoDB pool exhaustion)
**What is screened:** whether the candidate connects pool exhaustion to a request that holds a connection while waiting on something slow.
**A strong answer contains (all points):**
1. Mechanism: each request borrows a connection and keeps it while it waits on vendors; with pool size N the N+1-th request queues, then times out; callers retry and make it worse.
2. Arithmetic: instances x pool size against the database's maximum connections (Postgres connections are processes; default max is 100); size the pool to the database's cores, not to the number of app instances.
3. Transaction-level pooling (PgBouncer) gives the highest reuse and breaks session state (`SET`, session advisory locks, `LISTEN`, SQL-level `PREPARE`).
4. Keep external calls out of the transaction: claim in a short transaction, call the vendor outside any transaction with an idempotency key, record the result in a second short transaction; reconcile the stuck ones.
5. Or go asynchronous: a queue and workers with bounded concurrency, backpressure at the door.
6. Detect it: pool wait time, connections idle in a transaction; server-side timeouts for idle-in-transaction and for whole transactions.
7. The client side of the vendor call has its own pool: one reused HTTP client, separate connect and read timeouts.
8. A deadline propagates down the chain so downstream work stops when the caller has given up.
9. Follow-up "what should the 101st request see": acquiring a connection has its own short timeout and fails fast with a clear error (or 503 with `Retry-After`) instead of queueing without bound.
**Coverage:**
1. mentioned: `bagu:bagu-spike-10x-4-scale-limits` (instances x pool size against the database limit, new connections queue and are refused); the "holds a connection while waiting on a vendor" mechanism is only implied
2. taught: `system-design:hi-c-sd-postgres-b02-pooling`, `bagu:bagu-spike-10x-4-scale-limits`
3. taught: `system-design:hi-c-sd-postgres-b02-pooling`
4. taught: `python:craft-external-call-outside-the-lock-5-scales-no-http-in-transaction`, `bagu:bagu-isolation-levels-6-long-txn` ("事务内不调远程服务")
5. taught: `system-design:hi-x-async-pipeline-backpressure-1-common`, `system-design:hi-sdx-arch-sync-chain`
6. mentioned: `system-design:hi-c-sd-postgres-b01-mvcc-vacuum` (its 2026 note names `transaction_timeout` and `idle_in_transaction_session_timeout`); pool wait time as the signal is absent
7. taught: `python:httpx-reuse-client-split-timeouts-status-map`
8. mentioned: `system-design:hi-c-sd-api-design-b04-grpc-deadline` (deadline travels down the call chain)
9. absent (`httpx-reuse-client-split-timeouts-status-map` has a pool-wait timeout for the HTTP client, not for the database pool; `system-design:hi-x-admission-control-queue-*` was not read for this)
**Write these (points no card teaches):** 9 as a closing paragraph of the card below. 1 and 6 as one card "the pool is exhausted: how to tell, why, and the fixes in order" (mechanism with a computed example: 100 concurrent operations x 100 s of vendor wait against a pool of 20; signals; fixes 4 and 5 by name, not restated).
**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-postgres-b02-pooling`, `bagu:bagu-spike-10x-4-scale-limits`, `python:craft-external-call-outside-the-lock-5-scales-no-http-in-transaction`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X16a · **Evidence:** `agent_questions.md` X16; Mercor's Contracts post (pool exhaustion named)

---

## X16d · W3 · thin · home `system-design:more.doc-vs-kv`

**Interviewer question:** "Familiarity with at least one NoSQL or key-value store and when it's the right choice." (posting) "Why a document store for this?" "What would you put in Kafka versus a table?" (DERIVED; Mercor's post names MongoDB and Kafka)
**What is screened:** choosing a store by access pattern and naming what is given up.
**A strong answer contains (all points):**
1. Choose by access pattern: known key-based access, very high write volume, flexible documents, cache with TTL; relational is the default.
2. What you give up: joins, multi-row transactions, ad hoc queries, secondary access paths.
3. Document store: locality is bought with whole-document rewrites; keep documents small; never an unbounded embedded array.
4. Normalise first, denormalise the hot path when reads prove it.
5. MongoDB specifically: when its model fits (heterogeneous nested records), and what to check (multi-document transactions, write and read concern, client pool size, schema validation).
6. Kafka versus a table: a log keeps events for replay by independent consumers and has no per-message ack, retry or dead letter; a table holds current state, constraints and queries; the table with `SKIP LOCKED` is a fair work queue at moderate throughput, Kafka when volume or fan-out grows.
**Coverage:**
1. taught: `system-design:hi-c-sd-key-technologies-n04-nosql`, `system-design:hi-sdx-fu-bitly-nosql-by-access-pattern`, `system-design:hi-sdx-nosql-key-value-fit`, `bagu:bagu-nosql-selection-1-types-olap`
2. taught: `system-design:hi-sdx-nosql-key-value-fit`, `system-design:hi-c-sd-core-concepts-n04-data-modeling` (NoSQL requires the queries up front)
3. taught: `system-design:hi-sdx-nosql-document-locality-cost`
4. taught: `system-design:hi-c-sd-core-concepts-n04-data-modeling`
5. absent (`bagu:bagu-nosql-selection-1-types-olap` names MongoDB as a document store in one line and asks "evaluate migrating orders from MySQL to MongoDB"; nothing on its transaction, concern or pool settings)
6. taught: `system-design:hi-sdx-q-log-vs-broker-queue`, `system-design:hi-sdx-q-when-async-is-wrong`, `system-design:hi-c-sd-postgres-b04-locks-queues` (the boundary line: moderate throughput, otherwise Kafka)
**Write these (points no card teaches):** 5, one card "MongoDB: when it is the right store and what to verify", facts from the MongoDB manual (not in the research; open fact 3).
**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-key-technologies-n04-nosql`, `system-design:hi-sdx-nosql-key-value-fit`, `system-design:hi-sdx-nosql-document-locality-cost`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** none · **Evidence:** `agent_questions.md` X16, section 6 (posting line on NoSQL)

---

## X14a · W4 · thin · home `system-design:more.online-migration-ladder`

**Interviewer question:** "Rename a column on a 2 TB table with no downtime." "Change a column's type while old and new code run side by side." (X14, DERIVED; the posting line is "handled the schema migration that couldn't take downtime")
**What is screened:** expand-contract as a sequence of separately deployable, reversible steps, with a safe backfill.
**A strong answer contains (all points):**
1. Expand-contract: add the new column or table, write to both, backfill, move reads, stop writing the old, drop the old; each step is its own deploy and each can be rolled back.
2. Why the in-place change is dangerous: a table rewrite, long locks, and the old code version that is still running during the deploy.
3. Removing a column: first make the code ignore it (the library's `ignored_columns`), deploy, then drop in a later migration (`strongmig`).
4. Backfill: batches by primary-key range (not OFFSET), throttled by replica lag, resumable from a checkpoint, idempotent (`WHERE new IS NULL`), outside the DDL transaction; open dual write or change-data-capture before the backfill starts so nothing is missed.
5. Verify before switching reads: compare counts, checksums, a sample; the old path stays authoritative until the data proves the new one.
6. Online schema-change tools for MySQL (gh-ost, pt-online-schema-change: shadow table and replay, atomic rename); `ALGORITHM=INSTANT` for some column adds.
7. Contract last, only after the rollback window closes.
**Coverage:**
1. taught: `system-design:hi-c-sd-data-modeling-b02-schema-migration` (six steps), `cdn-content:delivery-compatibility-expand-contract`, `system-design:hi-sdx-mig-four-phase-vs-one-shot`
2. taught: `system-design:hi-c-sd-data-modeling-b02-schema-migration` (rewrite, long locks), `cdn-content:delivery-compatibility-version-skew` (old and new running together)
3. absent (`delivery-compatibility-expand-contract` removes write then read, but nothing says "make the application ignore the column before dropping it")
4. taught: `system-design:hi-fix-resumable-job-03-backfill-and-bulk-email` (key ranges not OFFSET, `WHERE currency IS NULL`, replica-lag pause, dual write first), `system-design:hi-c-sd-change-data-capture-x03-migration-order` (CDC before backfill, upsert by key)
5. taught: `system-design:hi-sdx-mig-four-phase-vs-one-shot` (dual-read check), `system-design:hi-c-sd-change-data-capture-x03-migration-order` (counts, checksums, sample, rollback plan)
6. taught: `bagu:bagu-count-ddl-1-count-online-ddl`, `system-design:hi-c-sd-data-modeling-b02-schema-migration`
7. taught: `cdn-content:delivery-compatibility-expand-contract` ("rollback windows close"), `cdn-content:delivery-rollback-state`
**Write these (points no card teaches):** 3 (one short card: ignore, deploy, then drop; the library table `strongmig`). Fold it into the Postgres card of X14b so the writer opens the source once.
**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-data-modeling-b02-schema-migration`, `system-design:hi-sdx-mig-four-phase-vs-one-shot`, `system-design:hi-fix-resumable-job-03-backfill-and-bulk-email`, `bagu:bagu-count-ddl-1-count-online-ddl`
**Known problems in cited cards (report, do not fix):** `hi-c-sd-data-modeling-b02-schema-migration` says adding a column with a constant default is metadata-only "in newer versions" without naming the version and does not mention `NOT NULL`; X14b fills that.
**Requires:** none · **Evidence:** `agent_questions.md` X14, `strongmig`

---

## X14b · W4 · missing · home `system-design:more.online-migration-ladder`

**Interviewer question:** "Add a NOT NULL column with a default to a hot table." (X14, DERIVED) and the "indexes and safe migrations" line of the posting.
**What is screened:** Postgres-specific safe forms and the lock queue.
**A strong answer contains (all points):**
1. Why DDL is dangerous: it needs a strong table lock; if a long transaction holds a conflicting lock the DDL waits, and every later query on the table queues behind the DDL (the lock queue); set a short lock timeout and retry.
2. A new column with a constant default is a metadata change in recent Postgres versions; a volatile default rewrites the table, so add the column without a default, set the default, then backfill in batches (`strongmig`).
3. Setting NOT NULL: add a check constraint `NOT VALID`, validate it in a separate migration, then set NOT NULL (`strongmig`).
4. Indexes: `CREATE INDEX CONCURRENTLY`, outside a DDL transaction; an interrupted build leaves an invalid index to drop.
5. Foreign keys and check constraints: add `NOT VALID`, then `VALIDATE` in a separate migration.
6. A column type change rewrites the table: use expand-contract (X14a), never in place.
7. Backfills are batched, throttled, run outside the DDL transaction (X14a point 4).
8. Follow-up "add a unique constraint to a hot table": build a unique index `CONCURRENTLY` first, then attach it as the constraint, so no long lock is taken (`strongmig`, manual).
9. Follow-up "and removing an index": drop it `CONCURRENTLY` as well, outside a transaction (manual page for DROP INDEX; read before writing).
**Coverage:**
1. mentioned: `bagu:bagu-count-ddl-1-count-online-ddl` and `bagu:bagu-isolation-levels-6-long-txn` and `bagu:bagu-slow-sql-triage-1-path` (the same queue, with MySQL metadata locks and `lock_wait_timeout`); the Postgres lock names and `lock_timeout` are absent
2. mentioned: `system-design:hi-c-sd-data-modeling-b02-schema-migration` (constant default is metadata-only in newer Postgres); volatile default and the three-step form are absent
3. absent
4. mentioned: `low-level-design:debugging-data-repair-rules-before-constraint` (states that PostgreSQL `CREATE INDEX CONCURRENTLY` cannot run inside a transaction) and the "延伸" line of `lcp-reservation-service-data-repair` (use it online, separate migration); the invalid index left by an interrupted build is absent
5. absent
6. taught: `system-design:hi-c-sd-data-modeling-b02-schema-migration` (changing a type mostly rewrites the table), X14a
7. taught: `system-design:hi-fix-resumable-job-03-backfill-and-bulk-email`
8. absent
9. absent
**Write these (points no card teaches):** 8 and 9 inside card (iii). 1 (Postgres lock queue and `lock_timeout`; `hi-c-sd-postgres-b01-mvcc-vacuum` only names `lock_timeout` in one clause), 2, 3, 4, 5 as three cards: (i) the lock queue and the timeout, (ii) add column and NOT NULL, (iii) indexes and constraints; each with the unsafe form, why, the safe form. Facts from `strongmig` (https://github.com/ankane/strong_migrations) and the Postgres manual pages for ALTER TABLE and CREATE INDEX; version thresholds (fast default, NOT NULL via a validated check) must be read from the manual (open fact 2).
**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-data-modeling-b02-schema-migration`, `bagu:bagu-count-ddl-1-count-online-ddl`, `low-level-design:debugging-data-repair-rules-before-constraint`
**Known problems in cited cards (report, do not fix):** the whole online-DDL set is MySQL-flavoured (`bagu:bagu-count-ddl-1`, `bagu-slow-sql-triage-1`); the system-design card is generic.
**Requires:** X14a · **Evidence:** `agent_questions.md` X14, `strongmig`

---

## X14c · W4 · thin · home `system-design:more.online-migration-ladder`

**Interviewer question:** "You must replace a service in a week with zero regressions. How do you prove parity?" (X14, DERIVED from Mercor's Contracts rewrite)
**What is screened:** a rewrite run like a migration: old code kept, per-tenant routing, parity evidence, an exit criterion.
**A strong answer contains (all points):**
1. Analysis before code: map every endpoint and every external dependency and what happens when each is down; hold the API contract and the schema frozen to cut risk (Mercor's post: two days of analysis and no product code first).
2. Keep the old implementation; route per company, user or project through a feature flag; one flag flip reverts.
3. Fall back to the old implementation when the new one raises, and log it (Mercor's `route_to_api`-style decorator); the fallback exists for the rollout window and is removed afterwards, because an untested fallback rots (the trade-off with `hi-sdx-rel-avoid-fallback`).
4. Parity tooling: replay the same requests through both paths and compare at three levels: API responses, database state, vendor-call behaviour.
5. No-op dry run: in comparison mode the new path must not call vendors or write; mirror traffic must not double the load on dependencies.
6. Rollout metrics and the exit criterion are written before starting: parity mismatch rate, fallback rate, p99 latency, error budget; the ramp is driven by evidence, not a timer.
7. Rollback covers state, not only code.
8. Retire the flag, the fallback and the old code on a date.
9. Follow-up "during comparison, which side is authoritative, and how do you triage mismatches": the old path answers the caller; the new path runs on a copy or rolled-back transaction; mismatches are classified (expected nondeterminism such as timestamps and generated ids, versus a real defect) before the rate is read.
**Coverage:**
1. absent (`system-design`/`sr-craft` say "migrate in stages"; nothing about mapping every dependency's failure behaviour or freezing contract and schema); `sr-craft:src-rewrite-vs-refactor` is mentioned for "run the rewrite like a migration"
2. taught: `sr-craft:src-migrations` (flag controls scope), `cdn-content:delivery-flags-kill-switch-scope` (independent of deploy, scoped by tenant, safe fallback)
3. absent
4. mentioned: `cdn-content:delivery-shadow-divergence` (compare normalised decisions with point-in-time inputs, classify expected nondeterminism), `payments:pay-platform-testing-shadow-canary` (shadow ledger entries compared with production); the three-level recipe is absent
5. taught: `cdn-content:delivery-shadow-side-effects` (a copy that can change production state is a second writer), `cdn-content:delivery-shadow-capacity` (mirroring can double load), `python:craft-dry-run-on-a-copy-1-predict-with-the-real-function` (the same function on a copy)
6. mentioned: `cdn-content:delivery-canary-ramp-guardrail` (advance on evidence and predeclared guardrails, hold or roll back), `ai-interview:aiq-shadow-canary` (launch thresholds fixed beforehand, automatic rollback when a key metric crosses; written for a model, not a service); mismatch rate and fallback rate as the named metrics and "define the exit criterion first" are absent
7. taught: `cdn-content:delivery-rollback-state`
8. taught: `cdn-content:delivery-flags-lifecycle`, `sr-craft:src-migrations`
9. mentioned: `cdn-content:delivery-shadow-divergence` (classify expected nondeterminism), `cdn-content:delivery-shadow-side-effects` (the copy must not write); "old path authoritative, new on a rolled-back copy" as one rule is absent
**Write these (points no card teaches):** 9 folded into card (ii). 1, 3, 4, 6, as three cards: (i) the rewrite playbook (analysis, frozen contract and schema, flag-routed fallback, with the fallback-rot trade-off), (ii) parity replay at three levels with dry run, (iii) exit criteria and metrics. Facts: the research X14 and `mc-contracts` (named example with the publisher's numbers; the numbers themselves belong to unit `industry`).
**Existing cards to read first (do not duplicate):** `sr-craft:src-migrations`, `cdn-content:delivery-shadow-divergence`, `cdn-content:delivery-shadow-side-effects`, `cdn-content:delivery-canary-ramp-guardrail`, `system-design:hi-sdx-rel-avoid-fallback`
**Known problems in cited cards (report, do not fix):** `system-design:hi-sdx-rel-avoid-fallback` argues against "primary failed, switch to backup logic", while the rewrite playbook wants a fallback to the old path; the new card must say why a time-boxed, exercised fallback is acceptable. The `cdn-content:delivery-*` cards are written for a cache fleet; the parity ideas transfer but the examples do not.
**Requires:** X14a · **Evidence:** `agent_questions.md` X14, `mc-contracts`

---

## X44a · W3 · covered · home `bagu:b.mq.no-duplicate` (kafka nodes `consumer.offset-commit`, `eos.transactions`)

**Interviewer question:** "A consumer commits offsets before it finishes the work and crashes. What is lost?" "Is exactly-once real?" (X44, DERIVED from the posting line "queues and event streams")
**What is screened:** at-most-once versus at-least-once from commit order, and what "exactly once" really means.
**A strong answer contains (all points):**
1. Commit before processing is at-most-once: the message is lost on a crash; commit after processing is at-least-once: duplicates after a crash.
2. Consumers must therefore be idempotent: a dedupe row in the same transaction as the business write, or a conditional update.
3. Kafka's own documentation says many systems claim exactly-once and "it is important to read the fine print": the idempotent producer (producer id and sequence number) removes duplicates caused by producer retries only; transactions make a consume-transform-produce loop atomic inside Kafka; external side effects are not covered; the application sending the same business message twice is not deduplicated.
4. Exactly-once delivery is impossible on an unreliable network; what systems offer is effectively-once processing: at-least-once plus deduplication.
5. Real duplicates come from lost acks, lease expiry (two consumers at once), a rebalance between processing and commit, and human replays.
**Coverage:**
1. taught: `bagu:bagu-no-loss-4-consumer`, `kafka:kafka-consumer-commit-offset-duplicate-vs-loss`, `kafka:kafka-consumer-auto-commit-duplicate-window`
2. taught: `bagu:bagu-no-duplicate-1-idempotent-consumer`, `bagu:bagu-outbox-3-idempotent-consumer`
3. taught: `kafka:kafka-eos-idempotent-pid-sequence-dedup`, `kafka:kafka-eos-idempotent-limit-app-level-duplicate-send`, `kafka:kafka-eos-transactions-external-side-effects-not-covered`, `bagu:bagu-no-duplicate-1-idempotent-consumer` (EOS boundary)
4. taught: `system-design:hi-sdx-q-exactly-once-delivery-myth`
5. taught: `system-design:hi-sdx-q-redelivery-causes`, `kafka:kafka-consumer-rebalance-listener-commit-before-revoke`
**Write these (points no card teaches):** none.
**Existing cards to read first (do not duplicate):** `bagu:bagu-no-duplicate-1-idempotent-consumer`, `system-design:hi-sdx-q-exactly-once-delivery-myth`, `kafka:kafka-eos-transactions-external-side-effects-not-covered`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** none · **Evidence:** `agent_questions.md` X44 (Kafka design documentation)

---

## X44b · W2 · covered · home `bagu:a.mq.ordering` (kafka node `consumer.groups-rebalance`)

**Interviewer question:** "How do you choose a partition key so per-job events stay ordered?" "A consumer group rebalances mid-batch. What happens to the work?" (X44, DERIVED)
**What is screened:** ordering domain, key skew, rebalance duplicates.
**A strong answer contains (all points):**
1. Ordering holds only within a partition; the key chooses the partition, so the key defines the ordering domain; global order means one partition.
2. Adding partitions changes key-to-partition mapping and breaks ordering for in-flight keys.
3. A very large key skews one partition; a custom partitioner or a finer key isolates it.
4. Producer retries can reorder unless idempotence is on (in-flight at most 5).
5. A consumer that hands messages to a thread pool loses the order; route by key to fixed single-thread queues; or make the consumer safe against out-of-order messages with versions or a state machine.
6. A rebalance revokes partitions; work not yet committed is processed again by the new owner; commit in the revoke callback; cooperative rebalancing moves only the partitions that change owner; static membership avoids a rebalance on restart; exceeding the poll interval also evicts a consumer.
**Coverage:**
1. taught: `bagu:bagu-ordering-1-same-key`
2. taught: `bagu:bagu-ordering-2-partition-change`
3. taught: `kafka:kafka-producer-custom-partitioner-hotkey-isolation`
4. taught: `bagu:bagu-ordering-3-producer-retry`
5. taught: `bagu:bagu-ordering-4-consumer-thread`, `bagu:bagu-ordering-5-version-other`
6. taught: `kafka:kafka-consumer-rebalance-listener-commit-before-revoke`, `kafka:kafka-consumer-eager-vs-cooperative-rebalance`, `kafka:kafka-consumer-static-membership-avoids-rebalance`, `kafka:kafka-consumer-max-poll-interval-ms-purpose`, `bagu:bagu-rebalance-1-why-stuck`
**Write these (points no card teaches):** none.
**Existing cards to read first (do not duplicate):** `bagu:bagu-ordering-1-same-key`, `bagu:bagu-rebalance-1-why-stuck`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X44a · **Evidence:** `agent_questions.md` X44

---

## X44c · W3 · covered · home `bagu:b.mq.dlq-retry` (kafka nodes `consumer.seek-and-replay`, `monitoring.lag-e2e`)

**Interviewer question:** "How do you replay 30 days of events safely?" (X44, DERIVED) with the poison-message and lag follow-ups.
**What is screened:** dead-letter design, safe replay, the first metric to watch, an event schema contract.
**A strong answer contains (all points):**
1. A poison message must not block the partition: a bounded local retry, retry topics with growing delay, then a dead-letter topic with the failure context, an alert and a replay after the fix.
2. You cannot skip a failed message and commit a later offset: the committed offset means "everything before it is done"; two workable patterns are a retry topic and a pause with a local buffer.
3. Safe replay: a new consumer group (offsets are per group), start from an offset found by timestamp, write to a new target, throttle (quotas) so live consumers keep their cache and disk, check retention covers the window, and make the processing idempotent so replayed events do not repeat external effects.
4. Lag is the first metric: normalise by rate (a fixed count threshold means different things on different partitions), look at per-partition spread, and separate producer surge from slow consumption from a stuck partition.
5. Schema contract: a registry with a compatibility mode (backward by default; upgrade order consumers first), safe changes are optional fields with defaults, and 90-day-old bytes must still decode.
**Coverage:**
1. taught: `bagu:bagu-dlq-retry-1-dlq-design`, `python:craft-retry-backoff-dead-letter-4-dead-letter-is-a-record`, `system-design:hi-c-sd-long-running-tasks-n11-dlq`
2. taught: `kafka:kafka-reliability-consumer-retry-patterns`
3. taught: `system-design:hi-sdx-q-log-backfill-reprocess`, `kafka:kafka-consumer-offsetsfortimes-seek-mechanism`, `kafka:kafka-consumer-seek-use-cases`, `system-design:hi-sdx-q-redelivery-causes` (replays are one of the redelivery causes, so dedupe must absorb them), `payments:pay-correctness-webhooks-events-ordering-replay` (replay needs idempotent handlers)
4. taught: `kafka:kafka-reliability-consumer-lag-metric`, `kafka:kafka-monitoring-lag-threshold-per-partition-problem`, `bagu:bagu-backlog-2-diagnose`
5. taught: `system-design:hi-sdx-arch-registry-compat-order`, `kafka:kafka-producer-avro-writer-reader-schema-compatibility`
**Write these (points no card teaches):** none.
**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-q-log-backfill-reprocess`, `kafka:kafka-reliability-consumer-retry-patterns`, `bagu:bagu-dlq-retry-1-dlq-design`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X44a, X44b · **Evidence:** `agent_questions.md` X44

---

## X13d · W5 · thin · home NEW `system-design:more.fu-async-handler-framework`

**Interviewer question:** "Vendors run at two nines of reliability with aggressive rate limits and wrong status codes. What do you wrap them in?" (X13, DERIVED from Mercor's Contracts post)
**What is screened:** a layered answer to an unreliable dependency, not "add retries".
**A strong answer contains (all points):**
1. The arithmetic: hard dependencies multiply availability; a vendor at 99% caps the request at 99% at best; move the vendor out of the critical path (asynchronous, cached, degradable).
2. Retry only transient errors on idempotent operations, with exponential backoff and jitter, a budget, no stacked retries across layers.
3. Rate limits: obey `Retry-After`; a per-vendor outbound limiter (token bucket) so you stay below the vendor's limit; client-side adaptive throttling.
4. A circuit breaker per vendor: three states, minimum sample, failure rate, probe count; 4xx is not a failure.
5. A bulkhead per vendor so one slow vendor cannot take the shared pool.
6. Graceful degradation: park the work as "waiting on vendor", serve what can be served, fall back only on a path that is exercised.
7. Wrong status codes: classify each vendor response in an adapter by status, body and behaviour into your own taxonomy (success, retryable, permanent, outcome unknown); never let vendor codes leak into the core; unknown shapes default to "outcome unknown", not "success".
8. A timeout is an unknown outcome: pending row first, query by reference or retry with the same idempotency key, reconcile.
9. A slow vendor is worse than a dead one (gray failure): outlier detection and deadlines.
10. Per-vendor observability: success rate, latency, breaker state, retry count.
11. Follow-up "how do you test the wrappers": a fake vendor that can return a 200 with an error body, a 429 with `Retry-After`, a slow response, a timeout after the side effect happened, and a duplicate; assert the adapter's class for each.
**Coverage:**
1. taught: `system-design:hi-sdx-rel-slo-dependency-ceiling`, `system-design:hi-sdx-arch-sync-chain`
2. taught: `bagu:bagu-retry-1-what-to-retry`, `bagu:bagu-retry-2-backoff-jitter`, `bagu:bagu-retry-3-why-not-unlimited`, `bagu:bagu-retry-4-layered-retry-budget`
3. taught: `system-design:hi-sdx-rel-server-backoff` (Retry-After, client adaptive throttle with its formula), `system-design:hi-pt-notification-system-scale-7-vendor-limits` (a token bucket per third-party provider inside the gateway; backlog pushes back to the channel queue instead of being dropped); only the arithmetic of one vendor limit shared by many workers is not stated (see Write)
4. taught: `bagu:bagu-breaker-1-three-states`, `system-design:hi-x-downstream-protection-1-mechanism`, `python:craft-generation-token-stale-detection-1-breaker-gen` (late results)
5. taught: `bagu:bagu-bulkhead-1-pool-vs-semaphore`, `system-design:hi-x-downstream-protection-4-pitfalls` (per-endpoint concurrency)
6. taught: `system-design:hi-sdx-rel-avoid-fallback`, `bagu:bagu-breaker-1-three-states` (fallback on open)
7. mentioned: `python:craft-dependency-direction-consumer-owns-interface-4-anti-corruption` (an adapter translates names, codes and exceptions), `python:httpx-reuse-client-split-timeouts-status-map` (statuses mapped to own exceptions); classification by body and behaviour, and "unknown defaults to outcome unknown" are absent
8. taught: `system-design:hi-x-unknown-outcome-and-reconciliation-1-mechanism`, `system-design:hi-mock-airbnb-wallet-09-dive-vendor-unknown`
9. taught: `system-design:hi-sdx-rel-gray-failure`
10. mentioned: `system-design:hi-sdx-ob-canonical-log` (external-call time as a field of one wide line); per-vendor dashboards absent
11. absent
**Write these (points no card teaches):** 7 (the vendor adapter: classify by status, body and behaviour; a table of the four classes; examples with a 200 carrying an error body and a 5xx meaning success; the fake-vendor test list of point 11 as its last block), plus one line of arithmetic for point 3 (a vendor limit of L per second shared by W workers is L/W each, or one shared limiter) inside the same card. Point 10 is covered once by a field list inside the adapter card, not a separate card.
**Existing cards to read first (do not duplicate):** `bagu:bagu-retry-4-layered-retry-budget`, `bagu:bagu-breaker-1-three-states`, `system-design:hi-x-downstream-protection-1-mechanism`, `system-design:hi-sdx-rel-server-backoff`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X44a (for "idempotent") · **Evidence:** `agent_questions.md` X13, `mc-contracts`

---

## X13b · W4 · thin · home NEW `system-design:more.fu-async-handler-framework`

**Interviewer question:** "Where does idempotency live in a handler?" (X13, DERIVED from `mc-contracts`)
**What is screened:** whether idempotency is a contract of the handler (not the caller) and how concurrent deliveries are handled.
**A strong answer contains (all points):**
1. Duplicates reach a handler from three places: a retry, a duplicate queue event, a redelivered webhook; so the check lives inside the handler, first.
2. The handler contract (Mercor's post: a base class named `EventExecution`): `should_execute()` answers "has this already happened?", `execute()` returns a typed result `ok`, `fail` or `skip`, optionally with a retry schedule; one declared intent per operation, no side effects hidden in the call stack.
3. `should_execute` reads its truth from the handler's own effect record or from the vendor; two concurrent deliveries race, so the claim is a unique constraint or a conditional write, never read-then-act.
4. The result is stored and replayed; a business rejection is a result too; the same key with different input is an error.
5. If the owner fails before producing a result the key is released and waiters are woken.
6. The retry schedule is part of the result, so retry policy is not scattered in the handler body; transient versus permanent errors are separate exception classes.
7. Observability by default: the base class emits outcome, duration and retry history for every handler and stamps job, contractor and company ids on every log line; the dashboard exists before the first endpoint ships.
8. A boring design: small files, flat call stacks, an application-layer queue and retry; a workflow engine is added only when a concrete need (compensation, long waits, audit) appears.
9. A handler that exhausts its retries produces a dead-letter record with context, and an operator can replay it.
10. A stale executor (lease expired, still running) is rejected by a fencing token on its write.
11. Follow-up "how do you test a handler's idempotency": run every handler twice with the same input and assert one effect and one result; run two deliveries concurrently; kill it between the effect and the result record.
**Coverage:**
1. taught: `system-design:hi-sdx-q-redelivery-causes`, `bagu:bagu-idempotency-design-1-why-natural`
2. absent (no card describes a handler base class with a should-execute / typed-result contract; `python:craft-command-event-fact-4-frozen-envelope` is about a frozen notification envelope and its idempotency key granularity)
3. taught: `python:craft-atomic-claim-check-then-act-1-check-then-act`, `python:craft-atomic-claim-check-then-act-4-db-primitives`, `system-design:hi-x-idempotency-keys-1-mechanism` (atomic claim, in-progress state)
4. taught: `python:craft-idempotency-key-stores-result-2-store-rejection-and-fingerprint`, `system-design:hi-x-idempotency-keys-4-pitfalls`
5. taught: `python:craft-idempotency-key-stores-result-4-owner-failure-release`
6. mentioned: `vercel-deck:vcl-wf-retry-idempotency` (a fatal-error class versus a retry-after class), `python:craft-retry-backoff-dead-letter-2-transient-vs-permanent` (the channel declares transient errors with its own exception class); the schedule travelling inside the result is absent
7. mentioned: `system-design:hi-sdx-ob-canonical-log` (what one wide line contains); "emitted by the framework for every handler, ids on every line, dashboard first" is absent
8. taught: `system-design:hi-c-sd-multi-step-processes-n13-when-not-to`, `system-design:hi-c-sd-multi-step-processes-x09-overkill`, `system-design:hi-c-sd-multi-step-processes-n12-when-to-use`
9. taught: `python:craft-retry-backoff-dead-letter-4-dead-letter-is-a-record`, `system-design:hi-c-sd-long-running-tasks-n11-dlq`
10. taught: `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing`, `python:craft-generation-token-stale-detection-1-breaker-gen`
11. absent
**Write these (points no card teaches):** 11 as the last block of card (i). 2, 7, 6. Two cards: (i) the handler contract (`should_execute` / `execute` with a typed result and a retry schedule) with a runnable Python sketch and the concurrent-delivery race closed by a unique key; (ii) observability by default for handlers (what the framework emits, ids on every line, build the dashboard first). Facts: `mc-contracts` (Mercor's post is a named example; it does not say whether `should_execute` reads its own record or the vendor: open fact 7).
**Existing cards to read first (do not duplicate):** `python:craft-idempotency-key-stores-result-1-claim-run-store`, `python:craft-atomic-claim-check-then-act-4-db-primitives`, `python:craft-retry-backoff-dead-letter-2-transient-vs-permanent`, `system-design:hi-x-idempotency-keys-1-mechanism`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X13d, X44a · **Evidence:** `agent_questions.md` X13, `mc-contracts`

---

## X13c · W3 · thin · home NEW `system-design:more.fu-async-handler-framework`

**Interviewer question:** "A bulk update touches 30 records sequentially, assumes success and returns 200. What is wrong?" (X13, DERIVED from `mc-contracts`; the PracHub bank also lists "Code Review: Partial Failure in a Java Payment Method That Charges Then Records", title only)
**What is screened:** honest-state APIs: partial success is reported, not hidden.
**A strong answer contains (all points):**
1. What breaks: record 17 fails, 16 are done and 14 are not; the 200 tells the client everything worked; the client (or an operator) retries the whole batch and re-applies the first 16; nobody knows which records are in which state.
2. Return a result per item with a stable item id and a status; the client retries only the failed items; a batch status code of 200 versus 207 versus 202 must say what it means.
3. Decide the semantics: all-or-nothing in one transaction when the batch is small and in one database, otherwise best effort with an explicit per-item report; the batch size has a limit in the contract.
4. Large batches go asynchronous: 202 with a job, progress, per-item results fetchable later.
5. The system always knows which operations are in flight, partial or failed: an explicit state per item and a sweeper for stuck ones.
6. Each item is idempotent, so a retried batch is safe.
7. If a partial batch must be undone, compensation is per item and its own failures are reported.
**Coverage:**
1. mentioned: `ai-eng:aie-batch-api-design` (partial failure in a batch job: record which items succeeded and failed, retry only the failed ones); the synchronous bulk endpoint that returns 200 and hides record 17 is absent
2. mentioned: `low-level-design:api-parameters-batch` (each item succeeds or fails independently; batch limit in the contract; written for tool arguments, not HTTP status codes)
3. mentioned: `low-level-design:api-parameters-batch` (limit in the contract), `low-level-design:problems-movie-booking-all-or-nothing-hold` (all-or-nothing under one lock, and why a partial hold is worse; in-process, not a database or HTTP batch), `system-design:hi-c-sd-postgres-n26-acid-ac` (atomicity in one transaction); best-effort with a per-item report as the alternative is absent
4. taught: `system-design:hi-c-sd-long-running-tasks-x02-sync-report`, `system-design:hi-fix-resumable-job-02-restart-and-unique-key` (chunk state, attempts, a bad chunk fails alone and alerts)
5. taught: `system-design:hi-x-entity-state-machine-1-mechanism`, `system-design:hi-x-unknown-outcome-and-reconciliation-1-mechanism`
6. taught: `system-design:hi-x-idempotency-keys-1-mechanism`, `system-design:hi-fix-resumable-job-02-restart-and-unique-key` (a unique key absorbs overlap)
7. taught: `python:craft-order-side-effects-by-reversibility-4-saga-pairs`, `python:craft-error-boundaries-and-failure-taxonomy-6-compensation-and-http` (compensation failure is reported as residue)
**Write these (points no card teaches):** 1, 2, 3, one card "bulk endpoints: report partial success". Check the HTTP semantics of 207 Multi-Status and 202 in the standard before writing (open fact 8).
**Existing cards to read first (do not duplicate):** `low-level-design:api-parameters-batch`, `system-design:hi-c-sd-long-running-tasks-x02-sync-report`, `system-design:hi-fix-resumable-job-02-restart-and-unique-key`
**Known problems in cited cards (report, do not fix):** `api-parameters-batch` is framed for model tool calls ("模型要比较五个城市"), so its per-item rule is not found by someone looking for HTTP bulk updates.
**Requires:** X13b · **Evidence:** `agent_questions.md` X13, section 8 (bank title)

---

## X13a · W5 · thin · home NEW `system-design:more.fu-async-handler-framework`

**Interviewer question:** "A hire request synchronously touches company data, IAM permissions, referral checks, payment readiness, onboarding steps, background-check status and several vendors. It times out at 100 concurrent operations. Redesign." (X13, DERIVED from `mc-contracts`; the posting line is "designed the retry logic that made a flaky dependency invisible")
**What is screened:** the full answer: diagnose, make side effects asynchronous, keep state honest, use one execution framework.
**A strong answer contains (all points):**
1. Diagnose: a serial chain of hard dependencies; availability multiplies, latency adds.
2. Users and operators retry on timeout while the backend is still mid-operation; partial successes stack up; every retry needs idempotency and an "in progress" state.
3. Connections held while waiting on vendors exhaust the database pool (X16c).
4. Restructure: API, validation, database with core reads and writes O(1); the endpoint persists the intent, returns in about 100 ms with an id, and every side effect runs in the background.
5. What stays synchronous: only what the caller needs in order to continue.
6. Durable per-operation state and a sweeper for stuck operations.
7. One execution framework (X13b) with the vendor wrappers (X13d) and the bulk semantics (X13c), instead of per-endpoint code.
8. Map every endpoint and dependency first and freeze the contract and the schema (X14c point 1).
9. Constraints decide the tool: with a Kafka migration in flight and no workflow engine a boring application-layer design wins; say when you would add a workflow engine.
10. Say how you will measure the result: failure rate over async operations, request latency, and the share of engineering time spent on manual triage (toil).
11. An assembled answer in speaking order for a 10-minute slot: problem restated with numbers, diagnosis, redesign in three layers, the handler contract, the vendor wrappers, rollout and parity, how to measure.
12. Follow-up "how do you know it now holds at 100 concurrent operations": load test at and above that concurrency against a fake vendor with injected failures; watch pool wait, queue depth, oldest pending operation and the failure rate of async operations.
**Coverage:**
1. taught: `system-design:hi-sdx-arch-sync-chain`, `system-design:hi-sdx-rel-slo-dependency-ceiling`
2. taught: `system-design:hi-c-sd-long-running-tasks-n12-duplicates` (user clicks again; the work itself must be idempotent), `system-design:hi-x-idempotency-keys-1-mechanism` (an "in progress" state)
3. mentioned: `bagu:bagu-spike-10x-4-scale-limits`; X16c writes the card
4. taught: `system-design:hi-c-sd-long-running-tasks-x02-sync-report`, `system-design:hi-c-sd-long-running-tasks-x10-id-not-payload`, `system-design:hi-fix-ack-point-04-say-it-and-202`
5. taught: `system-design:hi-sdx-q-when-async-is-wrong`
6. taught: `system-design:hi-c-sd-multi-step-processes-n02-single-server` (state in the database; what that alone still lacks), `system-design:hi-x-unknown-outcome-and-reconciliation-1-mechanism`
7. absent (written by X13b, X13c, X13d)
8. absent (written by X14c)
9. taught: `system-design:hi-c-sd-multi-step-processes-n13-when-not-to`, `system-design:hi-c-sd-multi-step-processes-x09-overkill`, `system-design:hi-c-sd-multi-step-processes-n12-when-to-use`
10. mentioned: `sr-craft:src-eliminating-toil` (what toil is and how to measure it); tying it to an async rewrite is absent
11. absent
12. absent (the pieces exist: `hi-sdx-ob-canonical-log` for signals; no card ties a load test with injected vendor failures to this redesign)
**Write these (points no card teaches):** 11 only, with 12 as its closing step: one assembled spoken answer for this prompt in the format of the `system-design` "mock" and "fix" cards (the point order, what is said at each step, the numbers computed); points 7 and 8 are written by X13b/c/d and X14c and this card links to them; point 10 is one line inside the assembled card.
**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-arch-sync-chain`, `system-design:hi-c-sd-long-running-tasks-x02-sync-report`, `system-design:hi-fix-ack-point-04-say-it-and-202`, `system-design:hi-c-sd-multi-step-processes-n13-when-not-to`
**Known problems in cited cards (report, do not fix):** `hi-fix-ack-point-04-say-it-and-202` is written for a notification service; its 202 reasoning transfers but the examples do not.
**Requires:** X16c, X14c, X13b, X13c, X13d · **Evidence:** `agent_questions.md` X13, `mc-contracts`

---

## X17a · W3 · thin · home `system-design:more.architecture` (existing, cards `hi-sdx-arch-*`)

**Interviewer question:** "How do you add a required field?" "You have a synchronous endpoint that now takes minutes. Change it without breaking clients." (X17, DERIVED; posting: "versioning, contracts, and backward compatibility")
**What is screened:** compatibility rules, deprecation with evidence, and sync-to-async migration without breaking old callers.
**A strong answer contains (all points):**
1. Rule: adding an optional field or parameter with a default is safe; adding a required field, renaming, removing, tightening validation or changing behaviour breaks; readers ignore unknown fields.
2. Adding a required field: add it optional first with a server default, measure which callers still omit it, then enforce it in a new version.
3. Version only when you must: additive changes first; URI, header or date versioning each cost a maintained version.
4. Deprecation: warn, forward to the new form, publish a date, count calls per caller, delete when the count is zero.
5. Consumer-driven contract tests run in the provider's CI.
6. Sync to async without breaking callers: the old route keeps its meaning; the new behaviour is opt-in (a new route, a version, or an explicit request header) returning 202 and a status resource; old callers are migrated by evidence.
7. Protobuf: field numbers are identity, never reused, `reserved` for deleted ones; new fields get defaults.
8. Event schemas: BACKWARD / FORWARD / FULL decide the upgrade order; only optional fields with defaults are safe.
9. Pick the protocol by the situation: REST default, gRPC for internal and typed services, GraphQL for flexible reads.
10. Follow-up "how do clients learn an endpoint is going away": a published date plus the standard `Deprecation` and `Sunset` response headers, and a per-caller count of remaining calls (read the current RFCs before writing header details; open fact 8).
**Coverage:**
1. taught: `low-level-design:api-evolution-breaking-or-not`
2. mentioned: `system-design:hi-sdx-arch-expand-contract-api` (parallel change, usage by caller), `low-level-design:api-evolution-version-vs-additive`; "required field" as the worked case is absent
3. taught: `system-design:hi-sdx-arch-api-evolution`, `system-design:hi-c-sd-api-design-n17-versioning`, `low-level-design:api-evolution-version-vs-additive`
4. taught: `low-level-design:api-evolution-deprecation`, `system-design:hi-sdx-arch-expand-contract-api` (per-caller telemetry, "不靠群发公告")
5. taught: `test-release:tr-strategy-integration-pact`, `system-design:hi-sdx-arch-expand-contract-api`
6. mentioned: `system-design:hi-c-sd-long-running-tasks-x02-sync-report` (the new async design); how old callers are kept working is absent
7. taught: `system-design:hi-sdx-protobuf-tag-rules`, `system-design:hi-c-sd-api-design-b04-grpc-deadline`
8. taught: `system-design:hi-sdx-arch-registry-compat-order`, `kafka:kafka-producer-avro-writer-reader-schema-compatibility`
9. taught: `system-design:hi-sd-api-design-1-protocol-choice`, `system-design:hi-sd-api-design-5-rpc-grpc`
10. mentioned: `low-level-design:api-evolution-deprecation` (warn, forward, date, count callers); the two header fields are absent (grep for `Sunset` over the vault finds nothing)
**Write these (points no card teaches):** 10 as one paragraph of the card below. 6 (one card: change a synchronous endpoint to asynchronous without breaking callers; the opt-in forms and how to prove nobody depends on the old one), plus the worked "add a required field" sequence of point 2 as the example inside the same card.
**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-arch-expand-contract-api`, `system-design:hi-sdx-arch-api-evolution`, `low-level-design:api-evolution-breaking-or-not`
**Known problems in cited cards (report, do not fix):** `system-design:hi-c-sd-api-design-n17-versioning` advises "in the interview choose URL versioning and do not expand" and notes many solutions skip versioning, while `hi-sdx-arch-api-evolution` says additive-only first and `/v2` is a last resort; for a posting that lists "versioning, contracts, backward compatibility" the second answer is the one to give.
**Requires:** none · **Evidence:** `agent_questions.md` X17

---

## X17b · W3 · thin · home `system-design:sd.core-concepts.api-design.beyond`

**Interviewer question:** "Design the API for starting an eval run and fetching its results." "Idempotency for POST: how?" (X17, DERIVED)
**What is screened:** a complete long-running-job API: resources, idempotency, pagination, errors, quotas.
**A strong answer contains (all points):**
1. Resource model: `POST /eval-runs` returns 202 with a `Location` and a run id; `GET /eval-runs/{id}` returns status (queued, running, succeeded, failed, cancelled), progress counts and the pinned inputs; results are a sub-resource; cancel is an explicit action.
2. `Idempotency-Key` on the creating POST: the first request's status and body are saved and replayed; the same key with different content is an error; concurrent same-key requests wait or get 409; keys expire after a documented period (`stripe-idem`).
3. Results: keyset-cursor pagination with a unique tie-break, filter before limit, large artefacts as object-store links, partial results while running, results immutable once complete.
4. Errors: stable machine-readable codes, a retryable flag, 429 with `Retry-After` and rate-limit headers.
5. Completion: polling for short runs, webhook or push or mail for long ones.
6. The request pins versions (dataset version, task set, agent and model configuration) and the response echoes them, so a result can be reproduced.
7. Cost and quota at submission: per-tenant limits, an estimate shown and confirmed before an expensive run.
8. Follow-up "what does cancel do to a running job": cancel is cooperative and idempotent, the run ends in a terminal `cancelled` state, partial results already written stay readable and are labelled partial, cancelling a finished run returns its final state.
**Coverage:**
1. mentioned: `system-design:hi-c-sd-long-running-tasks-x02-sync-report` (task id, pending, 202, status endpoint, object-store link, state machine), `system-design:hi-fix-ack-point-04-say-it-and-202` (`Location`, status list); cancel and pinned inputs are absent
2. taught: `system-design:hi-c-sd-api-design-n11-idempotency-key`, `system-design:hi-c-sd-api-design-x09-idempotency-edge`, `low-level-design:api-error-contract-idempotent-replay`, `python:craft-idempotency-key-stores-result-2-store-rejection-and-fingerprint`
3. mentioned: `system-design:hi-c-sd-api-design-b01-keyset`, `system-design:hi-c-sd-api-design-x06-pagination-choose`, `system-design:hi-c-sd-long-running-tasks-x12-notify-result`; partial results and immutability are absent
4. taught: `low-level-design:api-error-contract-retryable`, `system-design:hi-c-sd-api-design-n16-error-envelope`, `low-level-design:hi-c-lld-rate-limiter-b04-http-semantics`
5. taught: `system-design:hi-c-sd-long-running-tasks-x12-notify-result`, `system-design:hi-sdx-api-webhook-vs-polling`
6. absent
7. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-runner` (estimated cost and time shown before submission, pause beyond 120% of the estimate); the API-level quota is absent
8. absent (searched cancel / 取消 over long-running-tasks, resumable-job, retry-key and fix cards; hits are about retries or notifications, none define cancel semantics of a job)
**Write these (points no card teaches):** 1 and 8 (the full resource model as one assembled card, including cancel and its semantics), 3 (partial results, immutability), 6 (pinned versions echoed). Two cards: the resource model and the pinning plus results contract.
**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-long-running-tasks-x02-sync-report`, `system-design:hi-c-sd-api-design-x09-idempotency-edge`, `low-level-design:api-error-contract-retryable`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X17a, X13c · **Evidence:** `agent_questions.md` X17; `stripe-idem`

---

## X18a · W3 · thin · home `system-design:more.api-grpc-webhook`

**Interviewer question:** "Build a webhook delivery system" (a 48-hour take-home: register endpoints, deliver events reliably, handle retries, expose a status API; reported for OpenAI, not Mercor; snippet-level evidence, X18, `openai-webhook`). Mercor's post names "redelivered webhook" as a failure its handlers must tolerate.
**What is screened:** at-least-once delivery with isolation, signing and an operator's view.
**A strong answer contains (all points):**
1. At-least-once, never exactly-once; the receiver deduplicates by event id.
2. Endpoint registry with a secret and a state (active, degraded, disabled) per endpoint.
3. Transactional outbox: the event is written in the same transaction as the business change; a relay publishes it; the consumer is idempotent.
4. Backoff with jitter over a horizon; response semantics (2xx success, 3xx failure, 4xx and 5xx retried, 429 and 503 honour `Retry-After`, 410 disables).
5. After the horizon: failed state, bulk and single resend, a pull API by cursor for what the receiver missed.
6. HMAC signature over timestamp plus raw body, replay window, key rotation, constant-time compare.
7. Per-endpoint concurrency cap, circuit breaker, slow start after recovery; a global queue would let one slow endpoint block all.
8. Ordering is not guaranteed; carry a version; order only per entity if asked.
9. A status API and an attempt log (per attempt: status code, duration, response snippet); metrics: oldest pending delivery, success rate per endpoint.
10. Payload versioning: events are versioned and additive.
11. SSRF protection for registered URLs.
12. The receiving side: verify, write to an inbox table, acknowledge fast, process later.
13. Retry timing lives in the delivery table with a scheduler, not in delay messages.
**Coverage:**
1. taught: `system-design:hi-pt-tt-merchant-webhook-delivery-2-at-least-once`, `system-design:hi-tt-tt-merchant-webhook-delivery`
2. mentioned: `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout` (Endpoint rows, a Delivery per endpoint), `system-design:hi-pt-tt-merchant-webhook-delivery-6-isolation` (degraded state); the registry's fields are absent
3. taught: `system-design:hi-x-transactional-outbox-1-common`, `bagu:bagu-outbox-2-relay-at-least-once`, `bagu:bagu-outbox-3-idempotent-consumer`, `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout`
4. taught: `system-design:hi-pt-tt-merchant-webhook-delivery-4-backoff`, `bagu:bagu-retry-2-backoff-jitter`
5. taught: `system-design:hi-pt-tt-merchant-webhook-delivery-11-fallback-pull`, `system-design:hi-c-sd-long-running-tasks-n11-dlq`
6. taught: `system-design:hi-pt-tt-merchant-webhook-delivery-9-signature`, `payments:pay-correctness-webhooks-events-signature`
7. taught: `system-design:hi-pt-tt-merchant-webhook-delivery-6-isolation`, `system-design:hi-pt-tt-merchant-webhook-delivery-7-slow-start`, `system-design:hi-x-downstream-protection-4-pitfalls`
8. taught: `system-design:hi-pt-tt-merchant-webhook-delivery-8-ordering`, `payments:pay-correctness-webhooks-events-ordering-replay`
9. mentioned: `system-design:hi-pt-tt-merchant-webhook-delivery-11-fallback-pull` (console shows each attempt's status and duration), `system-design:hi-sdx-outbox-relay-lag` (oldest unsent age as the staleness signal); a status API contract is absent
10. mentioned: `system-design:hi-sdx-arch-registry-compat-order` (compatibility modes for event schemas); payload versioning for webhooks is absent
11. taught: `bagu:bagu-webhook-ssrf-1-merchant-url`, `system-design:hi-pt-tt-merchant-webhook-delivery-10-ssrf`
12. taught: `payments:pay-correctness-webhooks-events-dedup-inbox`
13. taught: `system-design:hi-pt-tt-merchant-webhook-delivery-5-timer-table`
**Write these (points no card teaches):** 9 and 10 as one card "the operator's view of webhook delivery: status API, attempt log, payload versions"; 2 folded into it as the endpoint record's fields. The runnable drill is D19 (unit `x-sched`, leaf DR-e).
**Existing cards to read first (do not duplicate):** `system-design:hi-tt-tt-merchant-webhook-delivery`, `system-design:hi-pt-tt-merchant-webhook-delivery-6-isolation`, `system-design:hi-pt-tt-merchant-webhook-delivery-11-fallback-pull`, `system-design:hi-sdx-api-webhook-vs-polling`
**Known problems in cited cards (report, do not fix):** the evidence that this is asked at all is low (a search-result summary of two posts, not opened; Mercor evidence is one line in its post); keep the leaf at W3.
**Requires:** X44a, X13b · **Evidence:** `agent_questions.md` X18, `openai-webhook`, `outbox`

---

## X18b · W2 · missing · home `system-design:more.api-grpc-webhook`

**Interviewer question:** in the live review of the take-home, a senior engineer asks "why SQLite?" and "what would production use?" (X18, `openai-webhook`; snippet only)
**What is screened:** whether the candidate can say what a prototype's storage choice hides and what changes in production.
**A strong answer contains (all points):**
1. Name the choice honestly: SQLite was a single-file store with one writer, enough for the take-home and for tests with no server.
2. What changes in production: a server database (Postgres) with a claim query that skips locked rows, leases and attempt counters, a partitioned delivery table, several worker processes; Kafka or a queue when volume or fan-out grows.
3. What you would add with more time: per-endpoint circuit breaker, status and attempt API, dead-letter handling and replay tool, metrics on oldest pending delivery.
4. How you tested it: an injected clock, a fake endpoint that fails on demand, signature tests, a crash-and-restart test.
**Coverage:**
1. absent (`under-the-hood:uth-storage-wal-mvcc-1-write-ahead` says SQLite WAL writers append to the log and checkpoint at 1000 pages, but not the single-writer rule or what it means for a delivery worker pool)
2. mentioned: `system-design:hi-c-sd-postgres-b04-locks-queues` (the table queue and where it stops), `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing` (leases and fencing in a table)
3. absent
4. absent (the drill D19 tests are listed in `x-sched` DR-e; no concept card says how to test a delivery system)
**Write these (points no card teaches):** 1, 3, 4 as one card "from take-home to production: what changes for a webhook sender". SQLite's concurrency facts come from the SQLite documentation (not in the research; open fact 5).
**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-postgres-b04-locks-queues`, `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X18a, X16a · **Evidence:** `agent_questions.md` X18

---

## X15a · W3 · thin · home NEW `system-design:more.dataset-versioning-copy-api`

**Interviewer question:** "Design an API that copies a dataset together with its tasks, model responses and grades." (Mercor technical screen, May 2026, `prac-m-screen`; the page text stops at the clause; X15) And the bank title "Design a Project-to-Contractor Matching System" (`prac-m-guide`; title only, see open fact 4).
**What is screened:** treating a copy of millions of rows as a job with snapshot semantics, not a loop in a request handler.
**A strong answer contains (all points):**
1. Clarify first: what is copied (tasks, responses, grades), what gets a new identity, who may copy (permissions on source and target), the size (millions of rows), whether the copy must be editable independently.
2. The copy is a job: `POST /datasets/{id}/copies` returns 202 with a job id and a `Location`; status by polling; idempotent by key.
3. Copy semantics: a snapshot or pointer copy plus a new identity (copy on write) unless independent editing is required; immutable versions make a pointer copy cheap; large artefacts stay in object storage and are referenced, not copied.
4. Read the source at one snapshot (a version or a timestamp) so concurrent writes cannot tear the copy.
5. Chunked, resumable: a job table and a chunk table, keyset cursor, a unique key per copied row so a retried chunk is harmless, progress counts; the copy is `incomplete` and invisible in listings until the last chunk commits.
6. Protect the primary: batch size, rate limit, replica reads, pause on replication lag.
7. Authorisation is checked at job time on both sides, not only when the request was accepted.
8. Failure and cancel: cleanup of a partial copy; an explicit cancel; a failed chunk fails alone and alerts.
**Coverage:**
1. absent
2. taught: `system-design:hi-c-sd-long-running-tasks-x02-sync-report`, `system-design:hi-fix-ack-point-04-say-it-and-202`, `system-design:hi-c-sd-api-design-n11-idempotency-key`
3. mentioned: `python:craft-read-only-views-and-snapshots-5-scales-copy-on-write` (copy on write, a new immutable version published by one reference swap), `system-design:hi-sdx-lakehouse-expire-delete` (snapshots reference immutable data files; a delete writes a new snapshot); the dataset-copy form is absent
4. mentioned: `system-design:hi-c-sd-postgres-n21-isolation-levels` (a Repeatable Read snapshot for the whole transaction), `system-design:hi-sdx-lakehouse-expire-delete` (time travel by snapshot); copying at a pinned dataset version is absent
5. taught: `system-design:hi-fix-resumable-job-01-job-and-chunk-tables`, `system-design:hi-fix-resumable-job-02-restart-and-unique-key`, `system-design:hi-c-sd-api-design-b01-keyset` ("incomplete until the last chunk commits" is the only part not stated; see Write)
6. taught: `system-design:hi-fix-resumable-job-03-backfill-and-bulk-email` (pace in rows per second, pause when replica lag passes 5 s), `system-design:hi-x-async-pipeline-backpressure-1-common`
7. absent
8. mentioned: `system-design:hi-fix-resumable-job-02-restart-and-unique-key` (a bad chunk is marked failed after three attempts and alerts); partial-copy cleanup and cancel are absent
**Write these (points no card teaches):** 1, 3, 4, 7, 8, two cards: (i) the dataset copy API as one assembled answer (clarifying questions, 202 job, snapshot at a pinned version, copy on write versus deep clone, what is re-identified); (ii) the copy job's life cycle (incomplete until done, authorisation at job time, cancel and cleanup). The chunk mechanics are taught; the card links `hi-fix-resumable-job-01/02` and does not repeat them. The runnable part is drill D16 (unit `x-sched`).
**Existing cards to read first (do not duplicate):** `system-design:hi-fix-resumable-job-01-job-and-chunk-tables`, `system-design:hi-fix-resumable-job-02-restart-and-unique-key`, `system-design:hi-fix-resumable-job-03-backfill-and-bulk-email`, `system-design:hi-c-sd-long-running-tasks-x02-sync-report`
**Known problems in cited cards (report, do not fix):** `hi-fix-resumable-job-01` is written for a notification campaign; its freeze-the-audience step (a snapshot table with a dense sequence) is the same idea as reading a dataset at one version, but the card does not say so.
**Requires:** X17b · **Evidence:** `agent_questions.md` X15, `prac-m-screen`

---

## X15b · W3 · missing · home NEW `system-design:more.dataset-versioning-copy-api`

**Interviewer question:** "A grader was wrong. Which stored scores are now invalid, and how do you find them?" (X15, DERIVED) with "model the entities: datasets, tasks, responses, grades".
**What is screened:** a data model whose versions and lineage make a correction a query, not an investigation.
**A strong answer contains (all points):**
1. Entities: dataset (versioned), task (immutable versions with a content hash), response or trajectory (model, agent, seed, pointer to the transcript), grade (grader id and version, rubric version, score, timestamp).
2. Foreign keys carry versions; a change is a new version row, never an update of history; a copy is a pointer copy plus a new identity.
3. The lineage query: grades carry the grader version, so "every grade made by grader version v" is an indexed query; derived aggregates (leaderboards, reports) are recomputed from the grades, or marked stale, never patched by hand; re-grading writes new rows linked to the ones they supersede.
4. Index and page the invalidation query (grader version, created time) with a keyset cursor.
5. The re-grade is a resumable idempotent job.
6. Content hashes give task identity, deduplication and cache keys.
7. Follow-up "how big is the damage and what do you do first": count the affected grades and the leaderboards derived from them with a read-only query before any re-grade; stop publishing the affected aggregates; re-grade the highest-impact first.
**Coverage:**
1. mentioned: `ai-eng:aie-golden-set-build` (record data, rubric, judge prompt and sampling parameters so evaluations stay comparable), `ml-system-design:msd-llm-platform-eval-platform-agent-runner` (per-trial record: variant, task version, image hash, cost, duration, exit reason)
2. mentioned: `system-design:hi-x-append-only-ledger-1-mechanism` (append-only, correct by writing a reversing entry, never edit); versioned foreign keys are absent
3. mentioned: `system-design:hi-x-append-only-ledger-1-mechanism` (derived balance recomputed from the log), `system-design:hi-sdx-lineage-recompute` (lineage lets a lost partition be recomputed from its inputs); the grader-version lineage query and `supersedes` are absent
4. mentioned: `system-design:hi-c-sd-api-design-b01-keyset`, `system-design:hi-c-sd-postgres-x01-index-design`
5. taught: `system-design:hi-fix-resumable-job-03-backfill-and-bulk-email`
6. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-runner` (environment images cached by content hash)
7. absent
**Write these (points no card teaches):** 7 inside card (ii). 1, 2, 3, one card each for (i) the entity model with versions and hashes (a schema, keys, indexes) and (ii) "a grader was wrong": the lineage query, stale marking, re-grade as new rows. Facts: the research X15 design reasoning (marked as the researcher's own, not a source); the writer states it as a design, not as Mercor's.
**Existing cards to read first (do not duplicate):** `system-design:hi-x-append-only-ledger-1-mechanism`, `ml-system-design:msd-llm-platform-eval-platform-agent-runner`, `ai-eng:aie-golden-set-build`, `system-design:hi-fix-resumable-job-03-backfill-and-bulk-email`
**Known problems in cited cards (report, do not fix):** `ai-eng:aie-golden-set-build` holds the only mention of versioning evaluation data, as one line; no card models grades.
**Requires:** X15a · **Evidence:** `agent_questions.md` X15

---

## Table

| leaf | weight | status | home | cards to write (estimate) |
|---|---|---|---|---|
| X16a | 4 | thin | `system-design:sd.deep-dives.postgres.more` | 1 |
| X16b | 4 | thin | `system-design:sd.deep-dives.postgres.more` | 3 |
| X16c | 4 | thin | `system-design:sd.deep-dives.postgres.more` | 1 |
| X16d | 3 | thin | `system-design:more.doc-vs-kv` | 1 |
| X14a | 4 | thin | `system-design:more.online-migration-ladder` | 0 (point 3 folded into the X14b card) |
| X14b | 4 | missing | `system-design:more.online-migration-ladder` | 3 |
| X14c | 4 | thin | `system-design:more.online-migration-ladder` | 3 |
| X44a | 2 | covered | `bagu:b.mq.no-duplicate` | 0 |
| X44b | 2 | covered | `bagu:a.mq.ordering` | 0 |
| X44c | 3 | covered | `bagu:b.mq.dlq-retry` | 0 |
| X13d | 5 | thin | NEW `system-design:more.fu-async-handler-framework` | 2 |
| X13b | 4 | thin | NEW `system-design:more.fu-async-handler-framework` | 2 |
| X13c | 3 | thin | NEW `system-design:more.fu-async-handler-framework` | 1 |
| X13a | 5 | thin | NEW `system-design:more.fu-async-handler-framework` | 1 |
| X17a | 3 | thin | `system-design:more.architecture` | 1 |
| X17b | 3 | thin | `system-design:sd.core-concepts.api-design.beyond` | 2 |
| X18a | 3 | thin | `system-design:more.api-grpc-webhook` | 1 |
| X18b | 2 | missing | `system-design:more.api-grpc-webhook` | 1 |
| X15a | 3 | thin | NEW `system-design:more.dataset-versioning-copy-api` | 2 |
| X15b | 3 | missing | NEW `system-design:more.dataset-versioning-copy-api` | 2 |

Cards to write, total: 27 (X14a's point 3 is folded into an X14b card). Weights follow the rank list in `agent_questions.md` section 7: X13 rank 5 (Mercor's own rewrite, may be asked by the team that wrote it), X16 and X14 rank 7 (named in the posting), X15 and X17 rank 13, X18 rank 20, X44 rank 23. Wrong answers on X13 and X14 cost most because they are stories the candidate is expected to have lived.

## Proposed new nodes (ready to paste)

```yaml
# skeleton/system-design.yaml  (root-level under `more`, sibling of more.online-migration-ladder; two spaces of indent)
  - id: more.fu-async-handler-framework
    title: 异步事件处理框架与外部依赖可靠性（Idempotent Handler Framework, Vendor Reliability Wrappers）
    summary: 把同步长链路改成异步：处理器契约（先判断是否已执行、再返回带类型的结果）、逐条报告的批量接口、对不可靠供应商的适配与限流熔断、默认可观测，以及 10 分钟完整答法。
  - id: more.dataset-versioning-copy-api
    title: 评测数据集的版本、血缘与复制接口（Dataset Versioning, Lineage, Copy API）
    summary: 数据集、任务、模型回答与评分的版本化模型；评分器出错后怎么查出失效的分数；把一个数据集连同任务、回答和评分复制出来的异步接口与可恢复的复制任务。
    requires: [more.online-migration-ladder]
```

No other skeleton changes: every other home above is an existing node (`sd.deep-dives.postgres.more`, `more.online-migration-ladder`, `more.doc-vs-kv`, `more.architecture`, `sd.core-concepts.api-design.beyond`, `more.api-grpc-webhook`, `b.mq.no-duplicate`, `a.mq.ordering`, `b.mq.dlq-retry`; verified in `skeleton/system-design.yaml`, `skeleton/bagu.yaml`, `skeleton/kafka.yaml`).

## Open facts (the research lacks these; do not guess)

1. The numbers of Mercor's Contracts rewrite (10,000x capability, 75x reliability, under 0.4% failures, KTLO from over 60% to about 0, 100 ms) are the publisher's own, re-read by the verifier from a text mirror; they are for the `industries` branch and not for any card of this unit.
2. Postgres version thresholds for the safe forms (constant default as a metadata change, `NOT NULL` through a validated check constraint, `CREATE INDEX CONCURRENTLY` rules, behaviour of an invalid index) are not in the research beyond the `strongmig` table; the writer reads the Postgres manual pages for ALTER TABLE and CREATE INDEX before writing a version number.
3. MongoDB specifics (multi-document transactions, write and read concern, client pool settings, schema validation) are not in the research or the vault; read the MongoDB manual before X16d point 5. Mercor's post names MongoDB pool exhaustion but gives no configuration.
4. "Design a Project-to-Contractor Matching System" is a bank title only (`prac-m-guide`); no prompt text exists, so no leaf maps it. The May 2026 screen's dataset-copy prompt (X15a) is paraphrase that stops at the clause.
5. SQLite's concurrency model (single writer, WAL) is not in the research or the vault (X18b point 1).
6. `EXPLAIN (ANALYZE, BUFFERS)` node reading, planner statistics and `work_mem` spills are not in the research (X16b points 4 and 5).
7. Whether Mercor's `should_execute` reads the handler's own effect record or the vendor is not stated in the post; the card must present both as options (X13b point 3).
8. HTTP semantics of 207 Multi-Status versus 202 for bulk endpoints, and the standing of the `Deprecation` and `Sunset` response headers, are not in the research (X13c, X17a).
9. The Kafka documentation page cited for X44 (https://kafka.apache.org/42/design/design/) was read by the research on 2026-12-18; the cards cited in X44a were written earlier, so a writer who changes a Kafka default (for example `enable.idempotence`, `session.timeout.ms`) reads the current page first.

## Check log

Pass 1 (this file). Opened and read the question and the answer of every card cited; counted coverage from the Coverage lists (recount below). Skeleton homes checked in `skeleton/system-design.yaml` (`sd.deep-dives.postgres.more` line 1570, `more.online-migration-ladder`, `more.doc-vs-kv`, `more.architecture`, `more.api-grpc-webhook`, `sd.core-concepts.api-design.beyond`, root `more` section), `skeleton/bagu.yaml` (`b.mq.no-duplicate`, `a.mq.ordering`, `b.mq.dlq-retry`) and `skeleton/kafka.yaml` (`consumer.offset-commit`, `consumer.groups-rebalance`, `consumer.seek-and-replay`, `eos.transactions`, `monitoring.lag-e2e`); the two NEW ids `more.fu-async-handler-framework` and `more.dataset-versioning-copy-api` are free and follow the style of `more.fu-*`.

Not done on purpose: no web; the facts of `mc-contracts`, `strongmig`, `pg-iso`, `pg-select` come from `agent_questions.md` (verified by the research's verifier for the Mercor post; the other three were read by the research, not re-opened here). Drills D15, D16, D18, D19 are not repeated (unit `x-sched`, leaf DR-e). X19 (orchestrators) is unit `x-sched`; X18 point 3's outbox card set is shared with the `x-sched` outbox drill.

Pass 2 (independent checker, 2026-12-18). Method: re-read the five research families (`agent_questions.md` X13-X18, X44, section 5 drills, section 6 posting lines) against the leaves; opened the cards behind the five points the writer was least sure of; searched the vault in English and Chinese for every `absent` and `mentioned` point; confirmed every home id in `skeleton/system-design.yaml`, `skeleton/bagu.yaml`, `skeleton/kafka.yaml`; confirmed `EventExecution` and `route_to_api` are in the research file.

Writer's doubtful judgements, all five kept:
- X16a point 1 stays `mentioned`: `hi-c-sd-postgres-n21-isolation-levels` only says each statement sees data committed before it began; `hi-c-sd-gopuff-x11-serializable-retry` says a conflicting update waits for the row lock under Read Committed but never says the WHERE clause is re-checked on the new row version.
- X13b point 2 stays `absent`: `python:craft-command-event-fact-4-frozen-envelope` was read in full; it is a frozen notification envelope and a key granularity, no `should_execute` / typed-result contract. Searches for `should_execute`, `typed result`, handler base class, "ok / fail / skip" found nothing in python, system-design, sr-craft, low-level-design or bagu cards.
- X14c point 4 stays `mentioned`: `delivery-shadow-divergence` teaches comparing normalised decisions and classifying expected nondeterminism; `pay-platform-testing-shadow-canary` teaches shadow ledger rows; neither names the three levels (responses, database state, vendor calls).
- X17b point 1 stays `mentioned`: `hi-c-sd-long-running-tasks-x02-sync-report` and `hi-fix-ack-point-04-say-it-and-202` teach 202, `Location`, status states and an object-store link; cancel, results as a sub-resource and pinned inputs are in no card (searched cancel / 取消 across the long-running and job cards).
- X13d point 7 stays `mentioned`: `craft-dependency-direction-...-4-anti-corruption` teaches the adapter translating codes and exceptions and warns that mapping every failure to one exception loses retryable versus not; classifying by body and "unknown defaults to outcome unknown" are not there.

Changes:
1. X13d point 3: `mentioned` -> `taught`. `system-design:hi-pt-notification-system-scale-7-vendor-limits` teaches a token bucket per third-party provider with backlog pushed back to the channel queue; `hi-sdx-rel-server-backoff` teaches `Retry-After` and the client adaptive throttle formula. Only a one-line arithmetic of a shared vendor limit remains, folded into the adapter card (Write list changed).
2. X16b point 4: added `hi-c-sd-db-indexing-b03-py-index-miss` (Index Scan versus Seq Scan, estimated versus actual rows); remaining gap narrowed to `BUFFERS` and other plan nodes. Point 5: noted `under-the-hood:uth-storage-query-exec-2-external-sort` teaches the sort spill past `work_mem`; the plan flip stays absent. Write list for X16b narrowed accordingly (no duplicate of b03).
3. X14c point 6: added `ai-interview:aiq-shadow-canary` (launch thresholds fixed beforehand, automatic rollback), still `mentioned`.
4. X13c point 3: added `low-level-design:problems-movie-booking-all-or-nothing-hold` and `system-design:hi-c-sd-postgres-n26-acid-ac` as `mentioned` support.
5. Follow-up points added (obvious second and third questions): X16a 9 (lock ordering, `taught` by `hi-c-sd-gopuff-x11-serializable-retry`) and 10 (partial index on queued rows, `NOWAIT`); X16c 9 (pool acquire timeout, fail fast); X14b 8 (unique index `CONCURRENTLY` then attach as constraint); X14c 9 (old path authoritative, mismatch triage); X13d 11 (fake-vendor test list); X13b 11 (how to test handler idempotency); X13a 12 (load test with injected vendor failures); X17a 10 (`Deprecation` and `Sunset` headers; none in the vault); X15b 7 (size the damage before re-grading).
6. Counts recomputed by script: 164 points, 100 taught, 64 to write.

Checked, no change: all 14 skeleton homes exist with the stated ids (`more.fu-async-handler-framework` and `more.dataset-versioning-copy-api` are correctly NEW under `more`; the existing `more.fu-*` nodes are per-problem follow-up nodes, so the NEW titles differ in style but the ids follow it). No `Mercor asks` wording in any leaf; Mercor appears only as a named example. Completeness: no family, prompt or strong-answer item of X13-X18 or X44 in `agent_questions.md` was dropped; the failure-story numbers of X13 are deliberately left to unit `industry`. The PracHub title "Design a Project-to-Contractor Matching System" has no prompt text and stays in open facts. Not verified (no web): pg-iso, strongmig and Kafka doc claims, taken from the research file.

Pass 3 (independent checker, 2026-12-18). Method: opened every card behind the five least-sure points, re-grepped the vault in English and Chinese (lock_timeout, NOT VALID, CONCURRENTLY, ignored_columns, BUFFERS, work_mem, SQLite, Sunset, 207, MongoDB, write concern, NOWAIT, pool wait, cancel, partial failure, lineage, grader, N+1, should_execute, EventExecution), re-read the research-assigned families against the leaves, confirmed no company talk in any leaf (Mercor appears only as a named example with the publisher's wording) and that all home ids exist as listed in Pass 1/2.

The five doubtful points:
- X16a point 1: UPGRADED to `taught`. `system-design:hi-mock-airbnb-wallet-08-dive-two-withdrawals` says the UPDATE takes the row lock, the second waits, and Postgres READ COMMITTED re-checks the WHERE on the latest row (the example reaches 0 rows). Write list narrowed to point 3's unique-violation line and point 10.
- X13b point 2: confirmed `absent`. `craft-command-event-fact-4-frozen-envelope` is an envelope; `should_execute` and `EventExecution` occur nowhere in `vault/`.
- X14c point 4: confirmed `mentioned`. `delivery-shadow-divergence` and `pay-platform-testing-shadow-canary` compare decisions or shadow ledger rows; neither names API response, database state and vendor-call levels.
- X17b point 1: confirmed `mentioned`; cancel and pinned inputs are in no card. Added point 8 (cancel semantics) as an explicit absent point because the interviewer's second question is what cancel does.
- X13d point 7: confirmed `mentioned`. The anti-corruption card only warns that one mapped exception loses retryable-versus-not; classification by body and "unknown = outcome unknown" are not taught.

Other changes:
1. X14b point 4: `absent` -> `mentioned` (`debugging-data-repair-rules-before-constraint` states CONCURRENTLY cannot run in a transaction); invalid-index remainder stays to write. Point 1 note: `lock_timeout` is named in one clause of `hi-c-sd-postgres-b01-mvcc-vacuum`, not taught.
2. X14b: added follow-up point 9 (drop an index concurrently), absent; folded into card (iii).
3. X13c point 1: `absent` -> `mentioned` (`ai-eng:aie-batch-api-design`, partial failure of a batch job).
4. X17b: added point 8 (cancel semantics).
5. X18b point 1: remainder explained (WAL fact exists, single-writer rule does not).
6. Counts recomputed: 166 points, 101 taught, 65 to write.

Checked, no change: X44a-c all `taught` claims for the Kafka and bagu cards were spot-opened by Pass 2 and not re-opened here beyond ids; X16d point 5 (MongoDB) still absent after searching MongoDB, write concern, 写关注 across the vault (hits are k8s and unrelated); X17a point 10 `Sunset` still absent; X16b point 4 `BUFFERS` still absent (only buffer-pool cards); X18a, X15a, X15b unchanged. No family, section or verbatim prompt of X13-X18, X44 was found missing from the unit file.
