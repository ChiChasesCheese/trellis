"""Leaves, part 4: P Python practical coding, TS low-weight TypeScript reading, V Vercel facts, Y system design, H behavioural."""
from skillmap_lib import L

LEAVES = []
A = LEAVES.append

# ---------------------------------------------------------------- P
A(L("P1", "P", "Live coding: fan out N async calls with a concurrency limit, per-call timeout, partial failure handling and clean cancellation.", 5, "covered", ["T4"],
    ["asyncio.TaskGroup (3.11) cancels siblings when one fails; gather runs on and returns the first exception unless return_exceptions=True: pick on purpose",
     "Semaphore bounds in-flight calls; asyncio.timeout or wait_for per call (wait_for waits for the cancel to finish before raising)",
     "Cancellation raises CancelledError at the next await; re-raise it after cleanup, never swallow it",
     "Blocking libraries go through to_thread; do not call them on the event loop",
     "Return a result object per call (ok/error) so the loop above can decide"],
    ["low-level-design:concurrency-asyncio-gather-taskgroup", "python:taskgroup-cancels-siblings-on-error-gather-does-not", "python:paginated-fetch-semaphore-plus-retry-pattern", "low-level-design:concurrency-depth-asyncio-cancel", "python:wait-for-timeout-cancels-and-waits"],
    "Five cards cover gather versus TaskGroup, semaphore plus retry, timeout and cancellation.", "—", "", "JD R1 'Deep Python experience is a great fit'"))

A(L("P2", "P", "Live coding: a retry helper with exponential backoff, jitter, Retry-After and an error classifier, testable without sleeping.", 5, "covered", ["P1"],
    ["Retry only retryable classes; honour Retry-After when given; backoff base*2^n capped, with full or decorrelated jitter",
     "Inject the sleep function and the random source so tests are instant and repeatable",
     "Respect an overall deadline, not only a count; return the last error with attempts attached",
     "Idempotency: only retry calls that are safe to repeat"],
    ["low-level-design:errors-retry-backoff-jitter", "python:craft-retry-backoff-dead-letter-3-clock-not-sleep", "python:craft-retry-backoff-dead-letter-5-across-problems-and-scales", "low-level-design:api-error-contract-retryable"],
    "Four cards.", "—", "", "inference"))

A(L("P3", "P", "Live coding: call an HTTP API from Python with httpx or aiohttp. What do you configure and what do you test?", 4, "missing", ["P1"],
    ["One reusable async client (connection pooling), not one per request; context manager closes it",
     "Separate connect, read and total timeouts; limits on connections; raise_for_status then map status to your error classes",
     "Stream large or long responses (iterate lines or chunks) rather than reading the body",
     "Test with a mock transport or recorded responses, never the real network",
     "Auth headers from a credential provider, not hard-coded"],
    [],
    "No card on a Python HTTP client; python:asyncio.streams-protocols has no cards.", "python:asyncio.streams-protocols", "", "inference"))

A(L("P4", "P", "Live coding: parse a streamed model response (SSE or newline-delimited JSON) where chunks split frames mid-way, and assemble tool-call arguments.", 5, "missing", ["P3", "U1"],
    ["Keep a buffer; split on the frame delimiter; carry the incomplete tail to the next chunk; handle a final frame without trailing newline",
     "Parse 'data:' lines, skip comments and keep-alives, stop at [DONE]; tolerate unknown event types",
     "Tool-call arguments arrive as JSON text deltas: concatenate per call id, parse only when complete (or use a tolerant partial parser for previews)",
     "Properties to test: chunk boundaries at every byte position give the same result; malformed frame does not crash the stream"],
    [],
    "No card on incremental stream parsing; closest are generic input-parsing cards.", "code-core:input.structured", "A likely practical exercise for streaming work.", "inference; aisdk-stream (2026-12-15)"))

A(L("P5", "P", "Live coding: a tiny durable step runner. Steps record results in a journal so a crashed run resumes without redoing completed work.", 5, "covered", ["D3", "P2"],
    ["Journal keyed by (run id, step index or name) holding input hash and result, written atomically before moving on",
     "On start, replay: a step with a recorded result returns it; the first missing step executes",
     "Detect non-determinism: if the call sequence differs from the journal, fail loudly",
     "Side effects use idempotency keys derived from run id and step",
     "Tests: crash after each step (inject failure), restart, assert each effect happened exactly once"],
    ["python:craft-append-only-log-derived-state-5-scales-event-sourcing", "python:craft-idempotency-key-stores-result-1-claim-run-store", "ai-eng:aie-durable-execution-checkpoint-design", "code-core:cc-model-idem-replay-no-second-row"],
    "Append-only log, idempotency key and checkpoint-design cards cover each piece; assembling them is the exercise.", "—", "", "JD D2"))

A(L("P6", "P", "Live coding: read a large log file, group errors by fingerprint, and report top groups with counts and first/last seen.", 4, "covered", ["P1"],
    ["Stream the file; parse each line defensively (skip malformed lines but count them)",
     "Fingerprint: strip numbers, ids, hex, timestamps and quoted values, keep the shape; hash it",
     "Group with a dict of counters plus first/last timestamp and one example; memory stays bounded by distinct fingerprints",
     "Top-k with a heap; time buckets for rate changes; deterministic output order"],
    ["test-release:tr-triage-signatures-compute", "code-core:cc-input-lp-optional-trailing-field", "code-core:cc-verification-edge-duplicate-and-out-of-order"],
    "Signature computation, input-protocol and edge-case cards cover the parts.", "—", "", "JD D1; inference"))

A(L("P7", "P", "Live coding: parse and validate structured model output into typed objects, and retry with the validation error as feedback.", 4, "covered", ["F3", "P2"],
    ["Parse at the boundary into a frozen dataclass or pydantic model; reject unknown or out-of-range fields",
     "On failure, build a short error message listing the field and the rule, append it to the conversation, retry up to a small limit",
     "Never let an unvalidated dict flow into business logic"],
    ["python:craft-validated-construction-5-parse-dont-validate", "python:craft-validated-construction-1-validate-in-post-init"],
    "Two cards on parse-don't-validate and construction-time validation; the retry-with-feedback step is in F3 and T6.", "—", "", "inference"))

A(L("P8", "P", "Live coding: test an agent loop with no network, no sleeping and deterministic randomness.", 4, "covered", ["T3"],
    ["Inject the model client, clock and random source; do not patch globals",
     "Scripted fake model: a list of responses (including tool-call turns) consumed in order; Mock side_effect with a sequence does the same",
     "Assert on the tool calls made and the final transcript; one test per failure branch (unknown tool, bad args, step limit)",
     "Keep a small number of real-model smoke tests outside CI"],
    ["python:craft-seams-for-testing-4-inject-not-patch", "python:test-mock-side-effect-vs-return-value", "python:test-mock-assert-called-once-vs-any-call"],
    "Seam-injection and mock cards cover the technique.", "—", "", "inference"))

A(L("P9", "P", "Live coding: run tasks with dependencies in parallel (a tool or step DAG), detecting cycles.", 3, "covered", ["P1"],
    ["Kahn's algorithm with in-degrees to get ready tasks; run ready tasks concurrently up to a limit; when a task finishes decrement dependants",
     "Report a concrete cycle, not just 'cycle exists'; on a failure cancel only dependants",
     "Keep the scheduler a pure function over state so it can be tested without threads"],
    ["python:craft-dependency-graph-cycle-detection-1-kahn-and-the-concrete-cycle", "python:craft-dependency-graph-cycle-detection-5-across-problems-and-scales", "code-core:cc-algorithms-topological-longest-path"],
    "Three cards.", "—", "", "inference"))

A(L("P10", "P", "Live coding: keep a message list within a token budget.", 3, "missing", ["C1"],
    ["Count tokens with the model's tokenizer or a safe overestimate; reserve room for the output and tool definitions",
     "Pin the system prompt and the task goal; drop or summarise oldest tool results first, keep the latest turns whole",
     "Never split a tool call from its result; keep message pairs consistent or the API rejects the request",
     "Property test: output never exceeds the budget and always starts with the pinned messages"],
    [],
    "No card on message-window trimming.", "python:craft.patterns", "", "inference"))

A(L("P11", "P", "Model a run's lifecycle as a state machine: queued, running, waiting for approval, succeeded, failed, cancelled.", 3, "covered", ["D5"],
    ["Transition table as data: which event moves which state to which; illegal transitions raise",
     "Terminal states are final; cancel is allowed from any non-terminal state",
     "Persist state with a version to reject stale updates (generation token)"],
    ["low-level-design:hi-c-lld-patterns-n10-state-machine", "python:craft-transition-table-state-machine-3-three-encodings"],
    "State-machine and transition-table cards.", "—", "", "inference"))

A(L("P12", "P", "Live coding: count hits per key over time and return the total in a window; then a rate limiter. Say what happens at the window boundary.", 5, "covered", ["P1"],
    ["Clarify first: what is a hit, what is a window, are timestamps ordered, one key or many, memory limit",
     "Structures: deque of timestamps per key (exact, memory grows with traffic), fixed buckets per second (bounded, approximate at edges), token bucket with lazy refill (no background thread); evict idle keys",
     "Fixed window lets up to 2N through across a boundary; sliding window or token bucket does not",
     "Inject the clock so tests do not sleep; discuss concurrent callers (lock or atomic counter) and complexity per call",
     "Build the second function on the first without a rewrite: this is the one coding prompt reported for Vercel (CATALOG V1, snippet-level evidence)"],
    ["low-level-design:problems-rate-limiter-token-bucket-lazy-refill", "low-level-design:amz-rate-limiter-token-bucket-code", "low-level-design:problems-rate-limiter-fixed-window-boundary-burst", "low-level-design:problems-rate-limiter-used-is-the-seam", "code-core:cc-chrono-windows-denied-not-recorded"],
    "Five cards cover algorithms, boundary burst and the seam; reported prompt at Vercel.", "—", "Highest-confidence Vercel-specific coding family.", "CATALOG V1 (2 snippet reports, 2025-07 and 2026-03)"))

A(L("P13", "P", "Live coding: a cache with TTL expiry and LRU eviction, then a task queue with concurrency limits and retries.", 4, "covered", ["P2"],
    ["Hash map plus ordering structure (OrderedDict or doubly linked list) for O(1) get and evict; TTL checked lazily on access with an injected clock",
     "Bounded containers: every map needs an exit (size cap, expiry, eviction)",
     "Single flight: concurrent misses for the same key share one fetch",
     "Queue: worker pool with a semaphore, backpressure when full, retry with backoff, dead-letter after the limit"],
    ["python:craft-bounded-containers-every-dict-has-an-exit-5-across-problems-and-scales", "python:craft-single-flight-coalescing-5-across-problems-and-scales", "low-level-design:problems-thread-pool-backpressure-semaphore-not-queue-maxsize", "python:paginated-fetch-semaphore-plus-retry-pattern"],
    "Four cards cover bounded containers, single flight, backpressure and semaphore plus retry.", "—", "", "SEO prep sites repeat these for Vercel (CATALOG V1); low confidence"))

# ---------------------------------------------------------------- TS (low weight)
A(L("TS1", "TS", "Read AI SDK code written in TypeScript: generateText, streamText, tool definitions with zod schemas, async iteration. Map each to Python.", 2, "missing", ["T2", "P1"],
    ["generateText returns when done; streamText returns an async iterable of parts; a tool is { description, inputSchema (zod), execute }",
     "zod schema is the same job as a pydantic model: validate arguments and produce the JSON schema sent to the model",
     "async/await and Promise.all map to asyncio.gather; try/catch with typed narrowing maps to except",
     "Hold at reading level; the JD asks for strong TypeScript, so ask the recruiter whether a coding round may be done in Python (open question)"],
    [],
    "Chi's scope: TypeScript syntax not drilled; no cards.", "vercel:ai-sdk.reading-typescript", "JD R1: 'strong TypeScript skills. Deep Python experience is a great fit too'.", "JD R1; aisdk-agents (2026-12-15)"))

A(L("TS2", "TS", "How is a chat endpoint wired in Next.js: a route handler returning a streamed response, and a client hook consuming it?", 2, "missing", ["U1", "TS1"],
    ["Route handler calls streamText and returns the UI message stream as an SSE response",
     "Client hook (useChat) keeps messages as typed parts and renders by part type",
     "Server holds secrets and tools; the client never sees credentials",
     "Chi has built this shape in AikiCard: reuse as the example"],
    [],
    "Chi's scope: low weight.", "vercel:ai-sdk.reading-typescript", "", "aisdk-stream (2026-12-15)"))

# ---------------------------------------------------------------- V (Vercel facts)
A(L("V1", "V", "What do you know about Vercel Agent?", 5, "missing", ["I1", "K1", "G4"],
    ["Public beta on Pro and Enterprise: Chat (dashboard and Slack), Code Review, Security Review (triggered by push events, so it also covers direct and force pushes to production), Investigations, Installation (analyses a repo and opens a PR adding Vercel products), Flag cleanup (PR that removes a flag, never merges)",
     "Uses project, deployment, log, metric, config, usage and repository context; read-only by default; uses sandboxes to reproduce issues and validate generated code",
     "Billing: provider token rates at no markup plus a Vercel token rate of $0.25 per million tokens for Code Review and Investigations; Investigations need Observability Plus and agent billing",
     "The job posting says the team is unifying these into one agent across dashboard, CLI, Slack; adds multi-step reasoning, sandboxed code execution, real actions; the support agent and conversational code generation are also in scope",
     "Not public in anything read: models used, the investigation loop's tools and prompts, eval method, how skills reach the agent, support-agent internals"],
    [],
    "Vercel-only knowledge; no card.", "vercel:agent.product", "Likely opening question: what have you used or read?", "agent, agent-inv, agent-pr, agent-perm, blog-agent (read 2026-12-15); JD About"))

A(L("V2", "V", "What do you know about Vercel Sandbox, concretely?", 5, "missing", ["S2", "S6"],
    ["Firecracker microVM per sandbox, dedicated kernel, Linux images (default vercel/sandbox/universal with Node LTS and Python 3.14; Ubuntu, Arch or your own OCI image in Vercel Container Registry); root and sudo (Docker, FUSE, VPN work)",
     "SDKs: JavaScript (@vercel/sandbox) and Python (vercel.sandbox, async); CLI 'sandbox'; auth by Vercel OIDC token or access token",
     "Persistent by default (auto snapshot on stop), snapshots, Drives (persistent storage, up to 4 per sandbox), tags, lifecycle webhooks, Secure Compute static IPs, 19 regions (default iad1), multi-agent isolation with a Linux user per agent",
     "Firewall with credential brokering (see S3, S4); limits and prices in S5",
     "Vercel runs a public $1 million security challenge on the boundary; hardware side channels are acknowledged"],
    [],
    "Vercel-only knowledge.", "vercel:platform.sandbox", "", "sbx, sbx-concepts, sbx-sec (read 2026-12-15)"))

A(L("V3", "V", "What do you know about Vercel Workflows and the Workflow SDK?", 5, "missing", ["D2", "D5", "D6"],
    ["Open-source Workflow SDK ('use workflow' and 'use step' directives); Vercel Workflows is the managed service: Functions run code, Queues dispatch steps, managed persistence stores the event log",
     "Four primitives: workflow, step, sleep (no compute while waiting), hook (wait for external event or webhook)",
     "Python support in beta (vercel-workflow package) with @wf.workflow and @wf.step decorators; also adapters to run elsewhere (Postgres World) and a local world for development",
     "Limits and behaviour in D3, D6, D7; each run is pinned to one region and one deployment by default; usage billed on events, data written and data retained",
     "WorkflowAgent (AI SDK) runs the agent loop inside a workflow so model and tool calls are steps"],
    [],
    "Vercel-only knowledge.", "vercel:platform.workflows", "Python beta matters for Chi.", "wf, wf-con (read 2026-12-15)"))

A(L("V4", "V", "How does the AI SDK's agent loop terminate, and what can you change between steps?", 4, "missing", ["T3", "T8"],
    ["Loop ends when the model returns something other than tool calls, a called tool has no execute function, a tool call needs approval, or a stop condition fires",
     "stopWhen: step-count (ToolLoopAgent default 20, with a warning if it cuts off), named tool called, or custom function over steps (token or cost sums); generateText and streamText stop after one step unless set",
     "prepareStep runs before each step and may change model, active tools, tool choice, messages (pruning) or reasoning for that step only",
     "stoppedBy reports why (model, stop-condition, tool-without-execute, approval); a 'done' tool without execute plus required tool choice forces a clean exit",
     "runtimeContext (shared server state) and per-tool toolsContext (credentials, scopes) keep secrets out of the prompt"],
    [],
    "Vercel-only knowledge; maps onto T3, T8.", "vercel:ai-sdk.agent-loop", "", "aisdk-loop, aisdk-agents (read 2026-12-15)"))

A(L("V5", "V", "What is eve, and how does it relate to the Vercel Agent?", 3, "missing", ["V3", "T11", "C4"],
    ["Open-source framework for agents defined as files in an agent/ directory: instructions.md, tools/*.ts (zod input, optional needsApproval), skills/*.md (loaded when the topic comes up), subagents/, channels/ (HTTP, Slack, Discord, Teams, GitHub, Linear), schedules/ (cron), connections/ (MCP or OpenAPI with brokered auth)",
     "Runtime: each session is a workflow (durable, approvals pause without compute), sandbox per agent (Vercel Sandbox in production), OpenTelemetry spans, defineEval scripts run locally, on a deployment or in CI",
     "Vercel built its own 'super agent' with it; whether the Vercel Agent team uses eve internally is not stated in anything read",
     "Use as a reference design for the unified agent: skills, subagents, channels and approvals are the same concepts as the job posting"],
    [],
    "Vercel-only knowledge.", "vercel:agent.eve", "", "blog-eve (read 2026-12-15); wf FAQ"))

A(L("V6", "V", "What can an agent read from Vercel's observability, and how?", 4, "missing", ["I4", "C2"],
    ["Data: runtime and request logs, function invocations, CDN requests, external API requests, middleware, AI Gateway requests, build diagnostics, ISR, queues, custom metrics; most metrics, longer retention and latency breakdown need Observability Plus",
     "Agent-friendly access: CLI commands return JSON (vercel logs requests --query 'httpStatus:500' --json, vercel curl --trace, vercel metrics schema, vercel alerts, vercel monitors); docs and knowledge-base search from the terminal; an Observability MCP exists at project level",
     "Event accounting: one request can create several events (CDN, middleware, function, external API, gateway) counted per team",
     "Retention periods and rate limits for programmatic access were not found on the pages read"],
    [],
    "Vercel-only knowledge.", "vercel:platform.observability", "", "obs, alerts (read 2026-12-15)"))

# ---------------------------------------------------------------- Y (system design)
A(L("Y1", "Y", "Design a production-investigation agent: an anomaly alert fires, and within minutes the customer sees a root-cause analysis.", 5, "missing", ["I1", "R4", "C2", "D2", "S1", "G4", "E5", "O2"],
    ["Trigger and eligibility: alert event to a queue; dedupe per alert; only Medium/High severity; per-team opt-in and billing check; manual re-run",
     "Run: a durable workflow per investigation; tools for logs, metrics, deployments, config diffs, repo reads; read-only credentials scoped to the team; optional sandbox to reproduce",
     "Loop: budgeted steps, hypothesis and evidence recorded, fingerprint-first log queries; stop on conclusion, budget or no progress",
     "Output: streamed to the alert page, summary with cited evidence, confidence, next steps; follow-up chat continues the same session",
     "Safety and ops: injection from log content, secret redaction, cost per run, trace of every step, feedback and evals from replayed incidents",
     "Scale questions: thousands of simultaneous alerts, shared baselines, per-team rate limits"],
    [],
    "No end-to-end design card; ingredients are in the leaves listed under requires.", "ml-system-design:genai.chat-assistant", "The role's main design problem.", "JD D1, D2; agent-inv"))

A(L("Y2", "Y", "Design an AI code-review bot used on millions of pull requests.", 5, "thin", ["K3", "K4", "E4", "D2"],
    ["Ingest: GitHub App webhooks, signature check, idempotency by delivery id, queue, one durable run per PR head sha, cancel superseded runs",
     "Review: assemble context (diff, surrounding code, tests, conventions, production signals), review in slices, validate candidate fixes in a sandbox, rank and cap comments",
     "Post: inline comments and summary, link to fixes, edit rather than duplicate on re-run; respect GitHub rate limits",
     "Safety: untrusted code, no secrets in the review sandbox, fork handling, per-repo opt-in and exclusions",
     "Cost and quality: per-PR budget and token accounting, precision metrics, feedback from resolved and dismissed comments"],
    ["system-design:hi-qb-github-cicd-workflow", "system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout"],
    "CI platform and webhook-delivery designs share infrastructure with the bot; the review-specific design is missing.", "ml-system-design:genai.chat-assistant", "", "agent-pr; JD About"))

A(L("Y3", "Y", "Design a sandbox service that runs untrusted code for thousands of customers' agents.", 5, "thin", ["S2", "S3", "S4", "S5", "S6", "S7"],
    ["Control plane (API, auth, quotas, scheduling, metering) and host fleet running microVMs; image and snapshot store; warm pool to cut start time",
     "Per-sandbox network namespace, egress proxy enforcing policy, credential brokering, lifecycle webhooks",
     "Lifecycle: create, run, stop, snapshot, resume, expire; timeouts; garbage collection; idempotent APIs",
     "Capacity: allocation-rate limits that ramp, per-tenant concurrency, fair scheduling, bin-packing; failure of a host drains and reschedules",
     "Observability and billing: CPU and memory per sandbox, active CPU metering, abuse detection"],
    ["system-design:hi-pt-coding-contest-platform-4-sandbox", "system-design:hi-qb-coding-contest-platform", "system-design:hi-sdx-fu-job-scheduler-peak-and-fairness"],
    "Judge-sandbox design exists for a contest platform; microVM fleet, snapshots, egress control and metering are not covered.", "ml-system-design:llm-platform", "JD B4.", "sbx (2026-12-15)"))

A(L("Y4", "Y", "Design a durable workflow engine for long-running agents.", 4, "covered", ["D2", "D3", "D5", "D6", "D7"],
    ["Start API writes a run record and enqueues; workers execute workflow code deterministically and dispatch each step through a queue; results append to an event log",
     "Resume by replay; timers and hooks as persisted waits; at-least-once steps with idempotency",
     "Pin runs to a code version and a region; handle history growth; cancellation",
     "Observability per run; retention and encryption of recorded data; access controls on run data"],
    ["system-design:hi-sd-temporal-6-architecture", "system-design:hi-c-sd-temporal-b02-history-limit", "system-design:hi-c-sd-temporal-x06-bottleneck", "system-design:hi-c-sd-multi-step-processes-n09-temporal-deployment"],
    "Temporal architecture, history limits and bottleneck cards teach the design.", "—", "", "wf (2026-12-15)"))

A(L("Y5", "Y", "Design one agent that works in the dashboard, Slack and the CLI.", 5, "missing", ["U4", "U6", "G4", "D1", "O1"],
    ["Core agent service with sessions, durable runs, tools, a shared permission and approval service, and a trace store",
     "Surface adapters: dashboard (page context, session history), Slack (thread context, identity linking, async ack), CLI (non-interactive output, device-flow auth)",
     "Streaming transport per surface; resumable streams; status updates",
     "One conversation model; hand-off between surfaces; per-surface capabilities",
     "Rollout: flags, canary by team, shared evals across surfaces"],
    [],
    "No card; eve's channel design is a reference.", "ml-system-design:genai.chat-assistant", "JD About.", "JD About; blog-eve"))

A(L("Y6", "Y", "The agent must pick up new skills at runtime without a redeploy and load each only where needed. Design the infrastructure.", 5, "missing", ["C4", "C5", "C3", "G2", "E7", "Y5"],
    ["Store: skills as versioned, immutable artifacts (SKILL.md plus files) in object storage or a database, published through a pipeline that validates format, size limits and tests",
     "Index: name, description, scope tags (surface, product area, team entitlements) always cheap to load; body loaded on activation by a load_skill tool or by deterministic rules when the task type is known",
     "Scope: per session, per subagent, per surface; granting a skill may grant tools, which go through the same permission checks",
     "Reliability: activation is the weak point (Vercel's own eval: skills not invoked in 56% of default runs), so combine descriptive routing, explicit triggers and an always-on index for critical knowledge",
     "Cache: skills added mid-run change the prefix; append at the end or fix the set per run to keep caching",
     "Safety and governance: review and signing, treat skill text as untrusted when third party, kill switch, per-skill evals and canary rollout, trace which skills influenced each answer",
     "Everything here is design reasoning from the job posting's one line; no Vercel source describes their implementation"],
    [],
    "Missing end to end; relevant ideas are in C4, C5, G2 and E7.", "vercel:agent.skills-runtime", "Named in the JD duties.", "JD D5; skills-spec, blog-agentsmd (2026-12-15); inference"))

A(L("Y7", "Y", "Design an evaluation pipeline for agents: tasks, trials, graders, trace storage and CI gates.", 4, "thin", ["E1", "E3", "E7", "E8"],
    ["Task store with instruction, environment image or snapshot, verifier and reference solution; variants for model or prompt",
     "Runner executes trials concurrently in fresh sandboxes; captures transcripts and artefacts; caps cost",
     "Graders: code assertions first, rubric judges calibrated to humans; per-constraint reward",
     "Reports: success rate, pass@k, pass^k, cost per success, per-task and per-slice views; compare variants with confidence intervals",
     "CI gate with noise-aware thresholds; production failures flow in as new tasks"],
    ["ml-system-design:msd-llm-platform-eval-platform-overview", "ml-system-design:msd-llm-platform-eval-platform-scoring-compare", "ml-system-design:msd-llm-platform-eval-platform-testing"],
    "Cards design a model-evaluation platform; trial isolation, agent graders and trace storage for agents are not discussed.", "ml-system-design:llm-platform.eval-platform", "", "blog-evals (2026-12-15)"))

A(L("Y8", "Y", "Design an LLM gateway with routing, fallback, budgets and observability.", 3, "covered", ["O4"],
    ["Unified API, auth and tenancy; endpoint selection by capability, health and cost; retries and fallbacks with classification",
     "Budgets and rate limits per key, team and project; reject when exceeded; streaming pass-through with cancellation",
     "Logs and metrics per attempt with attribution"],
    ["ml-system-design:msd-llm-platform-gateway-routing-overview", "ml-system-design:msd-llm-platform-gateway-routing-endpoint-picker", "ai-eng:aie-gateway-fallback-design", "ai-eng:aie-gateway-responsibilities"],
    "Four cards.", "—", "", "gw (2026-12-15)"))

A(L("Y9", "Y", "Design a support agent that resolves most customer issues without a human.", 4, "thin", ["R5", "Q3", "G4"],
    ["Intake from chat or email; classify intent and risk; retrieve from docs, past tickets and the customer's own project data through scoped tools",
     "Answer with citations or take a bounded action; confidence and policy gates decide to resolve or escalate with a summary",
     "Learning loop: corrections and re-opened tickets to evals and docs",
     "Metrics: resolution without human, wrong-answer rate, escalation quality, cost per resolution"],
    ["ml-system-design:msd-genai-chat-assistant-safety", "ml-system-design:msd-genai-rag-hybrid-rerank"],
    "Chat-assistant safety and RAG cards cover parts; the support workflow and policy gates are not covered.", "ml-system-design:genai.chat-assistant", "JD About.", "JD About"))

A(L("Y10", "Y", "Design the tool and skill set that teaches the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS.", 5, "missing", ["T5", "T10", "C4", "V6", "B1", "N4", "G3"],
    ["Read tools first: list and inspect deployments, build logs, runtime logs and request logs with filters, metrics queries, domain and DNS records, project settings and environment variable names without values, recent changes",
     "Typed tools for risky or structured operations; a thin command-line tool (Vercel CLI with JSON output) for exploration; docs and knowledge-base search as retrieval",
     "Skills as procedures: diagnose a 500, fix a failing build, check a domain misconfiguration, explain a cost spike; each loaded when the task type matches",
     "Writes (redeploy, env change, rollback) behind plan approval; mapping to the user's own permissions",
     "Evaluate each skill with replayed cases; keep tool outputs bounded; version tool schemas",
     "Reasoned from the job posting; no source describes the team's actual tool list"],
    [],
    "No card; depends on Vercel-specific knowledge (V6, B1, N4) plus tool design.", "vercel:agent.skills-runtime", "JD D3 verbatim.", "JD D3; obs, deploy, dns (2026-12-15); inference"))

A(L("Y11", "Y", "Design a coding or background agent that takes a task, works for hours in the cloud and opens a PR.", 4, "missing", ["S6", "D1", "K5", "C1", "T11"],
    ["Task intake (Slack, dashboard, CLI) creates a durable run and a persistent sandbox from a repo snapshot",
     "Agent loop inside the sandbox harness with tools: shell, files, tests, search; context management for hours of work (notes, compaction, subagents)",
     "Checkpoint state (git commits, progress file) so a crash or timeout resumes; budgets for steps, time and cost",
     "Network and credential policy; PR creation by a separate narrow channel; human review before merge",
     "Observability and evals on task success; cost per task"],
    [],
    "No card for this design; ingredients are in the leaves listed.", "ml-system-design:genai.chat-assistant", "CATALOG A7 (REP only).", "CATALOG A7; sbx; eve (2026-12-15)"))

A(L("Y12", "Y", "Design the build and deploy pipeline of a platform like Vercel: git push to live URL, build cache, build-log streaming.", 4, "thin", ["B1", "D2", "S5"],
    ["Webhook to queue to build scheduler with per-team concurrency and a branch queue that skips superseded builds",
     "Isolated build container per build; cache restored by content key (lockfile, framework); artifacts uploaded to object storage and CDN; deployment record created immutable",
     "Promotion by alias switch; rollback is repointing; progressive release optional",
     "Build logs streamed by chunked append log, fan-out to viewers over SSE, retained per policy",
     "Failure handling: timeouts (45 minutes), retries only for infrastructure errors, clear user-facing errors"],
    ["system-design:hi-qb-github-cicd-workflow", "test-release:tr-ci-build-systems-incremental-wrong", "test-release:tr-ci-pipeline-design-stages"],
    "CI platform design and build-system cards cover most; deployment aliasing and log streaming at scale are thin. Reported only by SEO guides (CATALOG V4).", "system-design:qb.sd.github-cicd-workflow", "", "CATALOG V4 (SEO only, low); builds, deploy (2026-12-15)"))

# ---------------------------------------------------------------- H (behavioural, low weight)
A(L("H1", "H", "Tell me about a time you moved into a new technology or domain and did well.", 3, "covered", [],
    ["Pick the AI move: from payments backend to LLM apps (AikiCard on Next.js and Vercel; trellis as a Python CLI plus pipeline and a TypeScript site)",
     "Show the learning method: build to learn, read primary sources, ship something measurable, get feedback",
     "Quantify the result and what you would do differently",
     "JD frames this as the main hiring criterion: 'we hire for how quickly you learn'"],
    ["narrative:nr-amz-lp05", "narrative:nr-amz-r3-full", "career:car-learning-vs-earning"],
    "Learn-and-be-curious and the Aiki story cards exist.", "—", "Behavioural is not a focus (Chi).", "JD R2"))

A(L("H2", "H", "What is the difference between a demo and an agent that works reliably in production? Give an example.", 3, "thin", ["T8", "E3"],
    ["Demo: happy path, one run, hand-picked input; production: long tail, concurrency, cost, abuse, partial failure",
     "Evidence of reliability: eval suite on real traces, pass^k, budgets, approvals, monitoring, rollbacks",
     "Own example: tie to a payments system that had to be correct under retries (idempotency, reconciliation) and to your own AI product's evals if you have any"],
    ["ai-literacy:ail-agents-reliability-challenge", "narrative:nr-amz-lp02"],
    "Reliability challenge exists; a personal example with numbers has to be prepared in narrative.", "narrative:bank.why-here", "JD B1.", "JD B1"))

A(L("H3", "H", "Why Vercel, why agents, and what do you want to own on this team?", 2, "thin", [],
    ["Tie to the work: deploy-time context is a rare advantage for an agent (logs, builds, runtime), and the problem mixes infra, product and AI",
     "Be specific about a part you would own first (investigation quality, review precision, durable runtime)",
     "Ask questions that show you read the product docs (what evidence does the investigation cite, how are skills versioned)"],
    ["career:car-green-red-flags"],
    "One card on questions to ask; the answer must be written for this company.", "narrative:bank.why-here", "", "inference"))

A(L("H4", "H", "How do you operate at senior or staff scope: ambiguity, ownership, influence?", 2, "covered", [],
    ["Define the problem before the solution; own outcomes end to end including on-call",
     "Posting pay band is labelled 'Staff level IC and above' for San Francisco; level is not being raised with the recruiter (Chi), but expect a staff-flavoured bar",
     "Use stories with decisions and numbers that survive follow-ups"],
    ["career:car-senior-to-staff-decide", "narrative:nr-amz-lp02", "narrative:nr-amz-s1-relp"],
    "Staff-scope principle and ownership stories exist.", "—", "", "JD pay note (read 2026-12-15)"))
