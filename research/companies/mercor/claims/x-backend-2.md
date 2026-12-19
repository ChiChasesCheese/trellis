# x-backend-2 claims (system-design cards, general knowledge)
card id | claim | basis
hi-sdx-fah-idempotency-in-handler-answer | handler base class EventExecution, should_execute / execute with ok, fail, skip and optional retry schedule; named as example of one company's published rewrite (2026-05) | agent_questions.md X13 (mc-contracts, https://www.mercor.com/blog/when-volume-grew-10x-in-a-month-and-we-had-one-week-to-fix-it/, read 2026-12-18 by research)
hi-sdx-fah-idempotency-in-handler-answer | claim by unique-key insert; lease on running row; fencing token; test list (run twice, concurrent, kill between effect and result) | own design; agent_questions.md X13 point 11
hi-sdx-fah-handler-contract-code | code and output ['ok','skip'] 1 | scratchpad xb2/c2b.py run 8 times 2026-12-18, assertions pass
hi-sdx-fah-handler-observability | emit-by-default base class, ids on every line, dashboard before first endpoint (example company) | agent_questions.md X13 observability bullet (mc-contracts)
hi-sdx-fah-handler-observability | code output line | scratchpad xb2/c3b.py run
hi-sdx-fah-handler-observability | three dashboard questions (in flight, partial, silent failure) | agent_questions.md X13 prompt "no structured visibility..."; metric design is own reasoning
hi-sdx-fah-vendor-wrappers-answer | 0.99^5 = 0.951; 43200 min x 0.049 = 35.3 h; 7.2 h per 99% vendor; 3^3 = 27; 50/10 = 5 | python3 recomputed
hi-sdx-fah-vendor-wrappers-answer | layered list (retry, token bucket, breaker, bulkhead, degrade, adapter, unknown outcome) | agent_questions.md X13 points; existing vault cards
hi-sdx-fah-vendor-adapter-classify | four classes, classify by body and behaviour, unknown by default | agent_questions.md X13 ("classify errors by body and by behaviour"); the vendor quirks in the table are hypothetical and labelled so
hi-sdx-fah-vendor-adapter-classify | code and test | scratchpad xb2/c5b.py, run
hi-sdx-fah-vendor-fake-tests | FakeVendor with timeout after effect; call() looks up before resend | scratchpad xb2/c5final.py run, output ok 1 / ok 1
hi-sdx-fah-bulk-partial-success | 207 Multi-Status gives status for multiple independent operations, default body XML, may be used for partial success; 202 accepted not completed | https://www.rfc-editor.org/rfc/rfc4918.txt sections 11.1 and 13; https://www.rfc-editor.org/rfc/rfc9110.txt 15.3.3 (fetched 2026-12-18). LEAST SURE: the claim that APIs commonly use 207 with JSON is general knowledge, not from the RFC
hi-sdx-fah-bulk-partial-success | 16 done + 1 failed + 13 not attempted = 30; code output 200 29 / 207 [17] / 200 30 | python3; scratchpad xb2/c6.py run
hi-sdx-fah-hire-redesign-answer | Little's law 100/100 = 1 per s; 20/100 = 0.2 per s; 1 - 0.2 = 0.8; 20/0.01 = 2000; 8 x 2 = 16 s, 50/16 = 3.1 | python3. Pool 20, 10 ms hold, 8 steps x 2 s are stated assumptions (LEAST SURE: scenario numbers)
hi-sdx-fah-hire-redesign-answer | rollout line: map endpoints and dependencies, freeze contract and schema, flag-routed fallback to old path, parity replay at three levels | agent_questions.md X14 (mc-contracts); company numbers (10,000x etc.) deliberately left out (open fact 1)
hi-sdx-fah-hire-redesign-proof | load test with injected vendor failures, four signals, example thresholds (p99 200 ms, 0.5 percent, 5 min) | own design; thresholds are labelled examples (LEAST SURE)
hi-sdx-arch-sync-to-async-compat | Deprecation header is a Date in structured-field syntax written @unix-seconds; Sunset not earlier than Deprecation; headers are hints; deprecation does not change resource behaviour | https://www.rfc-editor.org/rfc/rfc9745.txt sections 2, 4, 5 (fetched 2026-12-18); Sunset: https://www.rfc-editor.org/rfc/rfc8594.txt (HTTP-date)
hi-sdx-arch-sync-to-async-compat | Prefer: respond-async lets server return 202; servers ignoring Prefer proceed synchronously | https://www.rfc-editor.org/rfc/rfc7240.txt 4.1 (fetched 2026-12-18); the "ignore" part is general HTTP knowledge (unrecognised preferences are ignored); LEAST SURE
hi-sdx-arch-sync-to-async-compat | brownout as a way to find hidden callers | general practice, not from a file read
hi-c-sd-api-design-b05-eval-run-resources | idempotency key semantics: first status and body saved, mismatch error, 24 h minimum retention | agent_questions.md X17 / stripe-idem (https://docs.stripe.com/api/idempotent_requests, read by research 2026-12-18)
hi-c-sd-api-design-b05-eval-run-resources | resource model, cancel semantics (cooperative, idempotent, partial results kept) | agent_questions.md X17 and unit leaf X17b point 8; own design
hi-c-sd-api-design-b06-eval-run-pinning-results | 800 x 30,000 = 24,000,000 tokens; 24 x 3 = 72 USD (price per million tokens is an assumption) | python3
hi-c-sd-api-design-b06-eval-run-pinning-results | pin dataset version, task hash, agent config, model version, grader version, seed; echo in response | own design (research X15/X17 reasoning marked as researcher's own)
hi-sdx-api-webhook-operator-view | entity fields, status API shape, 1 KB response snippet, payload versioning | own design; agent_questions.md X18 (status API and attempt log, payload versioning, 410 disables). Low-medium confidence evidence
hi-sdx-api-webhook-takehome-to-prod | SQLite WAL: readers and writer concurrent, only one writer at a time (one WAL file), all processes on same host, queries may return SQLITE_BUSY | https://www.sqlite.org/wal.html (fetched 2026-12-18)
hi-sdx-api-webhook-takehome-to-prod | delivery schedule code output succeeded [1.13, 3.69, 7.06] / failed | scratchpad xb2/c18b.py run (random.Random(1))
hi-sdx-dcp-copy-api-answer | 2,000,000 + 8,000,000 + 8,000,000 = 18,000,000 rows; /20,000 per s = 900 s = 15 min; x200 B = 3.6 GB | python3; row counts and 200 B are assumptions (LEAST SURE)
hi-sdx-dcp-copy-api-answer | pointer copy over immutable version rows, content-hash references for blobs, mapping table for deep copy | agent_questions.md X15 design reasoning (researcher's own, not a source); stated on the card as a design
hi-sdx-dcp-copy-job-lifecycle | conditional UPDATE to ready only when no chunk is not done | sqlite3 run: rowcount 0 then 1 (scratchpad); Postgres not run (no server on host)
hi-sdx-dcp-copy-job-lifecycle | authorisation at job time, cancel flag checked per chunk, cleanup by target id | own design; unit leaf X15a points 7, 8
hi-sdx-dcp-entity-model | DDL | sqlite3 executescript ran without error
hi-sdx-dcp-grader-was-wrong | lineage query by (grader_id, grader_version), supersedes_id, leaderboard excludes superseded rows; output [('m1', 0.5), ('m2', 0.5)] -> 7 affected -> [('m1', 1.0), ('m2', 0.75)] | scratchpad xb2/c15b.py run with sqlite
hi-sdx-dcp-grader-was-wrong | size the damage before re-grading, stop publishing, highest impact first | agent_questions.md X15 follow-up; own design
DONE 18 cards
