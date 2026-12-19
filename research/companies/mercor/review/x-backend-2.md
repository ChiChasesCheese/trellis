# x-backend part 2 review (verifier)

Cards on disk: 18 (all reported ids found under vault/domains/system-design/cards/premium; no unreported new card in the three new nodes or the two existing nodes).

## Coverage

| Leaf | Point | Card |
|---|---|---|
| X13d | 7 adapter classes, body and behaviour, unknown by default | hi-sdx-fah-vendor-adapter-classify |
| X13d | 3 limit L shared by W workers (50/10 = 5 each, or one limiter) | hi-sdx-fah-vendor-wrappers-answer |
| X13d | 10 per-vendor signals | adapter-classify (Staff), wrappers-answer step 8 |
| X13d | 11 fake-vendor tests | hi-sdx-fah-vendor-fake-tests |
| X13b | 2, 6 contract, typed result with retry_in | hi-sdx-fah-handler-contract-code, hi-sdx-fah-idempotency-in-handler-answer |
| X13b | 7 observability by default | hi-sdx-fah-handler-observability |
| X13b | 11 idempotency test list | hi-sdx-fah-idempotency-in-handler-answer (follow-up) |
| X13c | 1, 2, 3 partial success, 207/202, semantics | hi-sdx-fah-bulk-partial-success |
| X13a | 11, 12, 10 assembled answer, proof, measure | hi-sdx-fah-hire-redesign-answer, hi-sdx-fah-hire-redesign-proof |
| X17a | 6, 2, 10 | hi-sdx-arch-sync-to-async-compat |
| X17b | 1, 8, 3 | hi-c-sd-api-design-b05-eval-run-resources |
| X17b | 6, 3 (partial, immutable), 7 quota | hi-c-sd-api-design-b06-eval-run-pinning-results |
| X18a | 9, 10, 2 | hi-sdx-api-webhook-operator-view |
| X18b | 1, 3, 4 | hi-sdx-api-webhook-takehome-to-prod |
| X15a | 1, 3, 4 | hi-sdx-dcp-copy-api-answer |
| X15a | 7, 8 | hi-sdx-dcp-copy-job-lifecycle |
| X15b | 1, 2 | hi-sdx-dcp-entity-model |
| X15b | 3, 7 | hi-sdx-dcp-grader-was-wrong |

## Findings

hi-sdx-fah-hire-redesign-answer | wrong | step 1 said each operation takes about 100 s (arrival 1/s, pool cap 0.2/s) while the Staff line used 8 x 2 s = 16 s per hire and 50 workers: two inconsistent scenarios | rewrote step 1 on one declared assumption (16 s per hire holding a connection, pool 20): 100/16 = 6.25 per s arrival, 20/16 = 1.25 per s cap, queue +5 per s; Staff line now 6.25 x 16 = 100 execution slots, I/O bound, capped by vendor limit. All recomputed.
hi-sdx-dcp-grader-was-wrong | wrong | output line [('m1',1.0),('m2',0.75)] came from data not shown on the card and was not reproducible; with 7 v2 + 3 v3 grades it cannot be derived | wrote the example data on the card (v2 scores 0.0, v3 scores 0.5, 5 responses per model), reran in sqlite: before [m1 0.0, m2 0.3], after [m1 1.0, m2 0.7], 17 rows, second run unchanged.
hi-sdx-dcp-grader-was-wrong | wrong | text claimed idempotence by unique key (response_id, grader_version) but no such index existed and the plain INSERT would double-supersede on a rerun | named the unique index (response_id, grader_id, grader_version) and used INSERT OR IGNORE; verified rerun adds no rows.
hi-sdx-dcp-copy-api-answer | style | follow-up had "所以...所以" stutter | tightened.
hi-sdx-arch-sync-to-async-compat | unverified -> verified | Deprecation/Sunset/Prefer claims | fetched RFC 9745 (Sunset MUST NOT be earlier than deprecation; Deprecation date as @unix), RFC 7240 (servers MUST ignore unrecognised preferences; respond-async defined). Brownout stays general practice, worded as an option. No change needed.
hi-sdx-fah-bulk-partial-success | unverified | 207 default body XML, 202 | consistent with RFC 4918 and 9110 as the writer logged; JSON-in-207 is stated as common practice to write into the contract. No change.
hi-sdx-api-webhook-takehome-to-prod | verified | SQLite WAL single writer, same host, SQLITE_BUSY | consistent with sqlite.org/wal; Postgres claims (SKIP LOCKED, partitions, partial index) are standard and not run here. Delivery code reran: succeeded [1.13, 3.69, 7.06] / failed.
hi-sdx-api-webhook-operator-view | weak (accepted) | design is the writer's own; marked as design, W3 leaf with low evidence | no change.
all code | verified | ran contract+race (4 runs: ['ok','skip'] 1), observability line, adapter+fake vendor (ok 1 / ok 1), webhook schedule, grader SQL | pass.
numbers | verified | 0.99^5 = 0.951, 35.3 h, 7.2 h, 3^3 = 27, 18M rows, 900 s, 3.6 GB, 24M tokens, 72 USD | all recomputed; assumptions are labelled as assumptions on the cards.

## Gate

validate 0 errors (no warning names these cards); plain_style ok; phone_diagrams ok (5 folders); check_mermaid 16/16; card_len --over 800 prints nothing; term_order has no terms.yaml for system-design (n/a). Company mention is the anonymised dated "published rewrite" example only.

DONE
