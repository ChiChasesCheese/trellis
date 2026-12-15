# Task: runnable Python practice for the Vercel Agent practical-coding round

Chi practises live coding in Python (his choice; the JD prefers TypeScript but says deep Python is a fit). Agent-team
interviews ask for small stateful tools and agent plumbing, not LeetCode (`catalog/CATALOG.md` families V1, A1–A5, A16).
Each problem here is one interview-sized exercise (45–60 min), in parts that get harder, with a reference solution, an
empty starter and tests. Repo `/Users/chiserver/sessions/trellis`; kit `vault/interviews/companies/vercel/`.

Read first: the bar in `RESEARCH_TASK.md`; the model set `vault/interviews/companies/cerebras/practice/01_eval_pruning/`
(problem.md in Chinese, starter.py, solution.py, test_*.py with part markers); `vault/interviews/companies/vercel/conftest.py`
and `pytest.ini` (the `impl` fixture loads solution.py, or starter.py with `IMPL=starter`); the skill-map leaves named
below (`SKILL_MAP.md`, their "A strong answer contains" points are what the tests must check).

## Problems (two agents, four each)

**Agent A**
1. `01_agent_loop` (T3, T4, P8): an agent loop against a **scripted fake model** (a list of canned responses): tool
   registry with JSON-schema-like argument validation, tool errors returned to the model as data, results matched by
   call id, several tool calls in one turn run concurrently with per-tool timeout, stop conditions (final answer, max
   steps, repeated identical call, token budget). Part 4: assert on the transcript, not on prose.
2. `02_fan_out` (P1, P3): `asyncio` fan-out of N calls to a fake HTTP client with a concurrency limit, per-call timeout,
   retries with exponential backoff and jitter only for retryable errors (429 with `Retry-After`, 5xx, timeouts), never
   for 4xx; partial results with per-item status; cancellation of the rest when the caller cancels. Injected clock and
   random so tests do not sleep.
3. `03_stream_parser` (P4, U1): parse a streamed model response delivered in arbitrary byte chunks: SSE frames
   (`event:`/`data:`/blank-line, multi-line data, comments, `[DONE]`) and NDJSON; assemble tool-call argument deltas by
   index into complete JSON; surface a mid-stream error event; resume from the last event id.
4. `04_rate_limiter` (V1/P12, the reported Vercel coding question): a hit counter (hits in the last N seconds, then a
   total for any window), then a per-key limiter (fixed window, then sliding log or sliding counter, then token bucket),
   boundary behaviour tested, idle keys evicted, injected clock, thread-safe under concurrent callers.

**Agent B**
5. `05_durable_runner` (P5, D2, D3, D5): a tiny durable step runner: steps record results in a journal; a crashed run
   replays from the start and skips completed steps; non-determinism detection (a step sequence that changes on replay
   fails loudly); at-least-once steps get an idempotency key derived from run id + step index; `sleep` and an approval
   hook that suspends the run and resumes on an event, raced against a timeout; crash injection tests at every step.
6. `06_structured_output` (P7, F3): parse model output into typed objects (dataclasses), validate, and on failure send
   the validation error back to a fake model for at most N repairs; handle truncation (`max_tokens` stop) and refusals
   explicitly; extract JSON from fenced or chatty output without `eval`.
7. `07_dag_runner` (P9): run tasks with dependencies in parallel up to a limit; detect cycles before starting; a failed
   task cancels or skips its dependants (two policies); deterministic order of results; retries per task.
8. `08_context_budget` (P10, C2): keep a message list within a token budget: the system prompt and the last user turn
   always stay; a tool call and its result are dropped or kept together, never split; oldest turns go first; large tool
   results are replaced by a handle plus a summary line; a pluggable summariser for dropped spans.

## Rules

- `problem.md` in Chinese, self-contained (a table of terms like the model set), the parts with what each must return,
  examples, and the time limit. No company talk ("Vercel asks …"); the scenario may be an agent platform.
- `solution.py`: clear, typed, standard library only (plus `pytest`), the code Chi should be able to write in the time.
  `starter.py`: same signatures, bodies `raise NotImplementedError`.
- Tests: `test_<name>.py`, markers `part1`… and `edge` / `perf` where they fit; no sleeping (inject clocks); every point
  the leaf lists is asserted by at least one test.
- Acceptance (run it yourself): `uv run trellis kit verify_suites --co vercel "practice/0*"` shows your problems OK
  (reference green, empty starter red); `python3 scripts/plain_style.py practice/<dir>/problem.md` passes;
  `git checkout -q uv.lock` afterwards.
- Write only your four problem directories. No git, no Anki, no subagents. Resume rule: a directory that already passes
  verify_suites is skipped.
- Reply: per problem, parts and test count, which leaf points the tests assert, and the 3 things you are least sure of.
