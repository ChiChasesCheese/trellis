# Unit `coding`: Python practical coding: python, code-core, low-level-design

Nodes you own: every node whose id starts with `python:`, `code-core:`, `low-level-design:` (and only those).
Leaves to fill: 9. Points to teach: 22.

## P1 · W5 · thin · home `python:asyncio.gather-wait-timeout`

**Interviewer question:** Live coding: fan out N async calls with a concurrency limit, per-call timeout, partial failure handling and clean cancellation.

**A strong answer contains (all points):**
- asyncio.TaskGroup (3.11) cancels siblings when one fails; gather runs on and returns the first exception unless return_exceptions=True: pick on purpose
- Semaphore bounds in-flight calls; asyncio.timeout or wait_for per call (wait_for waits for the cancel to finish before raising)
- Cancellation raises CancelledError at the next await; re-raise it after cleanup, never swallow it
- Blocking libraries go through to_thread; do not call them on the event loop
- Return a result object per call (ok/error) so the loop above can decide

**Points no card teaches yet (write these):**
- *mentioned*: Return a result object per call (ok/error) so the loop above can decide

**Existing cards to read first (do not duplicate):** `low-level-design:concurrency-asyncio-gather-taskgroup` `python:taskgroup-cancels-siblings-on-error-gather-does-not` `python:paginated-fetch-semaphore-plus-retry-pattern` `low-level-design:concurrency-depth-asyncio-cancel` `python:wait-for-timeout-cancels-and-waits` `low-level-design:concurrency-asyncio-never-block-loop`

**Requires:** T4 · **Evidence:** JD R1 'Deep Python experience is a great fit'

## P4 · W5 · thin · home `code-core:input.structured`

**Interviewer question:** Live coding: parse a streamed model response (SSE or newline-delimited JSON) where chunks split frames mid-way, and assemble tool-call arguments.

**A strong answer contains (all points):**
- Keep a buffer; split on the frame delimiter; carry the incomplete tail to the next chunk; handle a final frame without trailing newline
- Parse 'data:' lines, skip comments and keep-alives, stop at [DONE]; tolerate unknown event types
- Tool-call arguments arrive as JSON text deltas: concatenate per call id, parse only when complete (or use a tolerant partial parser for previews)
- Properties to test: chunk boundaries at every byte position give the same result; malformed frame does not crash the stream

**Points no card teaches yet (write these):**
- *mentioned*: Keep a buffer; split on the frame delimiter; carry the incomplete tail to the next chunk; handle a final frame without trailing newline
- *absent*: Tool-call arguments arrive as JSON text deltas: concatenate per call id, parse only when complete (or use a tolerant partial parser for previews)
- *absent*: Properties to test: chunk boundaries at every byte position give the same result; malformed frame does not crash the stream

**Existing cards to read first (do not duplicate):** `llm-inference:li-stack-openai-api-sse-stream-format` `bagu:bagu-tcp-keepalive-sticky-1-keepalive-framing`

**Requires:** P3, U1 · **Evidence:** inference; aisdk-stream (2026-12-15)

## P5 · W5 · thin · home `python:craft.patterns.append-only-log-derived-state`

**Interviewer question:** Live coding: a tiny durable step runner. Steps record results in a journal so a crashed run resumes without redoing completed work.

**A strong answer contains (all points):**
- Journal keyed by (run id, step index or name) holding input hash and result, written atomically before moving on
- On start, replay: a step with a recorded result returns it; the first missing step executes
- Detect non-determinism: if the call sequence differs from the journal, fail loudly
- Side effects use idempotency keys derived from run id and step
- Tests: crash after each step (inject failure), restart, assert each effect happened exactly once

**Points no card teaches yet (write these):**
- *absent*: Detect non-determinism: if the call sequence differs from the journal, fail loudly
- *absent*: Tests: crash after each step (inject failure), restart, assert each effect happened exactly once

**Existing cards to read first (do not duplicate):** `python:craft-idempotency-key-stores-result-1-claim-run-store` `ai-eng:aie-durable-execution-checkpoint-design` `low-level-design:lcp-tool-call-agent-reflection-irreversible-restart`

**Known problems in cited cards (report, do not fix):** `python:craft-append-only-log-derived-state-5-scales-event-sourcing`: Cited for the journal but teaches snapshot arrays and event sourcing concepts; a reader needs the checkpoint-design card for the step journal.; `code-core:cc-model-idem-replay-no-second-row`: Cited for idempotent replay but is about ledger output rows; replay-not-a-movement is not the durable-runner point.

**Requires:** D3, P2 · **Evidence:** JD D2

## T3 · W5 · thin · home `low-level-design:ai.agent-loop`

**Interviewer question:** Live coding: write the agent loop in Python against a model client, with two tools, a step limit and tests that need no real LLM.

**A strong answer contains (all points):**
- Skeleton: messages list; while step < max_steps: response = model(messages, tools); append the assistant message; if no tool calls: return the text
- For each tool call: look up by name, validate arguments against the schema, execute (with timeout), append a tool message with the matching call id; unknown tool or bad arguments become an error observation, not an exception
- Termination by no-more-calls, max steps, token or cost budget, or a dedicated 'finish' tool; on a limit return partial work and say it stopped
- Test with a scripted fake model that returns a fixed sequence of tool calls; assert on the message transcript, not on prose
- Keep model, tools and loop as separate seams so each can be faked (injected clock, injected model)

**Points no card teaches yet (write these):**
- *mentioned*: Skeleton: messages list; while step < max_steps: response = model(messages, tools); append the assistant message; if no tool calls: return the text
- *mentioned*: For each tool call: look up by name, validate arguments against the schema, execute (with timeout), append a tool message with the matching call id; unknown tool or bad arguments become an error observation, not an exception
- *absent*: Test with a scripted fake model that returns a fixed sequence of tool calls; assert on the message transcript, not on prose
- *mentioned*: Keep model, tools and loop as separate seams so each can be faked (injected clock, injected model)

**Existing cards to read first (do not duplicate):** `low-level-design:ai-agent-loop-stop-and-transcript` `low-level-design:ai-agent-loop-budgets` `low-level-design:lcp-tool-call-agent-contract-rules` `low-level-design:lcp-tool-call-agent-state-and-invariant` `bagu:bagu-loop-react-planning-5-write-react`

**Known problems in cited cards (report, do not fix):** `python:craft-seams-for-testing-4-inject-not-patch`: Teaches injecting a clock; fine for the seam idea but nothing about faking an LLM client.

**Requires:** T2 · **Evidence:** JD D2; inference from agent-engineer interview banks (Section B pending)

## P3 · W4 · missing · home `python:asyncio.streams-protocols`

**Interviewer question:** Live coding: call an HTTP API from Python with httpx or aiohttp. What do you configure and what do you test?

**A strong answer contains (all points):**
- One reusable async client (connection pooling), not one per request; context manager closes it
- Separate connect, read and total timeouts; limits on connections; raise_for_status then map status to your error classes
- Stream large or long responses (iterate lines or chunks) rather than reading the body
- Test with a mock transport or recorded responses, never the real network
- Auth headers from a credential provider, not hard-coded

**Points no card teaches yet (write these):**
- *absent*: One reusable async client (connection pooling), not one per request; context manager closes it
- *absent*: Separate connect, read and total timeouts; limits on connections; raise_for_status then map status to your error classes
- *mentioned*: Stream large or long responses (iterate lines or chunks) rather than reading the body
- *absent*: Test with a mock transport or recorded responses, never the real network
- *absent*: Auth headers from a credential provider, not hard-coded

**Known problems in cited cards (report, do not fix):** `python:paginated-fetch-semaphore-plus-retry-pattern`: Cited for an HTTP-client question but is an asyncio pagination pattern; it never names httpx/aiohttp, timeouts split by phase or client reuse.

**Requires:** P1 · **Evidence:** inference

## P7 · W4 · thin · home `python:craft.idioms.validated-construction`

**Interviewer question:** Live coding: parse and validate structured model output into typed objects, and retry with the validation error as feedback.

**A strong answer contains (all points):**
- Parse at the boundary into a frozen dataclass or pydantic model; reject unknown or out-of-range fields
- On failure, build a short error message listing the field and the rule, append it to the conversation, retry up to a small limit
- Never let an unvalidated dict flow into business logic

**Points no card teaches yet (write these):**
- *mentioned*: On failure, build a short error message listing the field and the rule, append it to the conversation, retry up to a small limit

**Existing cards to read first (do not duplicate):** `python:craft-validated-construction-5-parse-dont-validate` `python:craft-validated-construction-1-validate-in-post-init` `system-design:hi-sdx-ai-guardrails` `ai-eng:aie-structured-outputs-four-layers`

**Requires:** F3, P2 · **Evidence:** inference

## P8 · W4 · thin · home `python:craft.architecture.seams-for-testing`

**Interviewer question:** Live coding: test an agent loop with no network, no sleeping and deterministic randomness.

**A strong answer contains (all points):**
- Inject the model client, clock and random source; do not patch globals
- Scripted fake model: a list of responses (including tool-call turns) consumed in order; Mock side_effect with a sequence does the same
- Assert on the tool calls made and the final transcript; one test per failure branch (unknown tool, bad args, step limit)
- Keep a small number of real-model smoke tests outside CI

**Points no card teaches yet (write these):**
- *mentioned*: Assert on the tool calls made and the final transcript; one test per failure branch (unknown tool, bad args, step limit)
- *absent*: Keep a small number of real-model smoke tests outside CI

**Existing cards to read first (do not duplicate):** `python:craft-seams-for-testing-4-inject-not-patch` `python:test-mock-side-effect-vs-return-value` `python:test-mock-assert-called-once-vs-any-call` `low-level-design:ai-agent-loop-stop-and-transcript`

**Requires:** T3 · **Evidence:** inference

## P10 · W3 · thin · home `python:craft.patterns.bounded-containers-every-dict-has-an-exit`

**Interviewer question:** Live coding: keep a message list within a token budget.

**A strong answer contains (all points):**
- Count tokens with the model's tokenizer or a safe overestimate; reserve room for the output and tool definitions
- Pin the system prompt and the task goal; drop or summarise oldest tool results first, keep the latest turns whole
- Never split a tool call from its result; keep message pairs consistent or the API rejects the request
- Property test: output never exceeds the budget and always starts with the pinned messages

**Points no card teaches yet (write these):**
- *absent*: Count tokens with the model's tokenizer or a safe overestimate; reserve room for the output and tool definitions
- *mentioned*: Never split a tool call from its result; keep message pairs consistent or the API rejects the request
- *absent*: Property test: output never exceeds the budget and always starts with the pinned messages

**Existing cards to read first (do not duplicate):** `bagu:bagu-context-compression-1-budget-compact-isolate` `ai-literacy:ail-use-tool-calling-client-server-tool-choice`

**Requires:** C1 · **Evidence:** inference

## P9 · W3 · thin · home `python:craft.patterns.dependency-graph-cycle-detection`

**Interviewer question:** Live coding: run tasks with dependencies in parallel (a tool or step DAG), detecting cycles.

**A strong answer contains (all points):**
- Kahn's algorithm with in-degrees to get ready tasks; run ready tasks concurrently up to a limit; when a task finishes decrement dependants
- Report a concrete cycle, not just 'cycle exists'; on a failure cancel only dependants
- Keep the scheduler a pure function over state so it can be tested without threads

**Points no card teaches yet (write these):**
- *mentioned*: Keep the scheduler a pure function over state so it can be tested without threads

**Existing cards to read first (do not duplicate):** `python:craft-dependency-graph-cycle-detection-1-kahn-and-the-concrete-cycle` `python:craft-dependency-graph-cycle-detection-5-across-problems-and-scales`

**Known problems in cited cards (report, do not fix):** `code-core:cc-algorithms-topological-longest-path`: Cited for DAG execution but is the longest-path (earliest finish) problem, not a concurrent runner.

**Requires:** P1 · **Evidence:** inference

