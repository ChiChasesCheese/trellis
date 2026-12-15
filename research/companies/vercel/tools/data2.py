"""Leaves, part 2: S sandboxes, D durable execution, R retrieval, E evals, G guardrails, O observability and cost."""
from skillmap_lib import L

LEAVES = []
A = LEAVES.append

# ---------------------------------------------------------------- S
A(L("S1", "S", "Why does an agent that runs generated code need a sandbox, and what exactly are you defending against?", 5, "thin", ["T7"],
    ["Threats: generated or injected code reading secrets, calling internal services, exfiltrating data, mining or fork-bombing, escaping to the host, or touching another tenant",
     "Two layers, both required: file isolation (else a compromised agent escapes and then reaches the network) and network isolation (else it sends your SSH key out)",
     "Approval prompts alone fail through approval fatigue; a boundary where in-bounds actions run freely and out-of-bounds ones are asked about works better",
     "Multi-tenant platform adds a third threat the single-user cards do not cover: one customer's code attacking another's, and noisy-neighbour abuse"],
    ["ai-eng:aie-agent-sandbox-two-isolations", "ai-dev:aid-sandbox-permissions", "system-design:hi-pt-coding-contest-platform-4-sandbox"],
    "Three cards cover file+network isolation, permission modes and container hardening for a judge; the threat model for a service running many customers' agents is missing.",
    "ai-eng:t04.agent-sandbox-execution-environment", "JD B4 'secure multi-tenant systems'; JD D2.", "JD D2, B4; sbx-sec (2026-12-15)"))

A(L("S2", "S", "Container, gVisor, microVM: compare them as an isolation boundary for untrusted code, and say why Vercel Sandbox uses Firecracker.", 5, "thin", ["S1"],
    ["Container: namespaces (what a process sees) + cgroups (how much it uses) on the shared host kernel; one kernel bug is an escape, so not enough for hostile code",
     "gVisor: a user-space kernel intercepts syscalls, shrinking the host attack surface at a compatibility and performance cost",
     "MicroVM (Firecracker): each sandbox gets its own guest kernel on KVM with a minimal device model; the boundary is the hypervisor, boot is milliseconds, and the guest can run privileged workloads (Docker, FUSE, VPN) with sudo",
     "Remaining limit: tenants share physical hardware, so cache and timing side channels exist; Vercel says no multi-tenant platform eliminates them and mitigates with processor, kernel and hypervisor controls",
     "Trade-off to state: stronger isolation costs memory per sandbox (a kernel each) and density"],
    ["k8s:k8s-namespaces-cgroups-notes", "k8s:k8s-sandbox-runtimeclass-exam", "system-design:hi-sdx-arch-cold-start"],
    "Namespaces/cgroups and a gVisor RuntimeClass card exist; nothing explains microVMs, the dedicated-kernel argument or side channels.",
    "ai-eng:t04.agent-sandbox-execution-environment", "Likely whiteboard knowledge for this team.", "sbx-concepts, sbx-sec (read 2026-12-15)"))

A(L("S3", "S", "How do you stop untrusted code in a sandbox from exfiltrating data over the network, and where does a domain allowlist fall short?", 5, "thin", ["S2"],
    ["Modes: allow-all, deny-all (no DNS either), user-defined allowlist; an empty allowlist behaves as deny-all; policies can change on a live session (install dependencies with internet, then lock down before running untrusted code)",
     "Domain rules read the SNI of the TLS handshake; plain HTTP cannot be filtered by domain; a client can send an allowed SNI with a different Host header (domain fronting), so prefer narrow single-purpose hostnames",
     "IP allow ranges bypass domain rules and any proxy logic; allowing ranges without domains leaves DNS open for exfiltration",
     "Stronger control: terminate TLS at a proxy for chosen domains so the request itself can be inspected, rewritten, forwarded to your own proxy or answered directly (403) with ordered, first-match rules",
     "k8s NetworkPolicy is IP-based and cannot express 'only api.github.com'"],
    ["ai-eng:aie-agent-sandbox-two-isolations", "k8s:k8s-networkpolicy-notes", "ai-eng:aie-output-exfil-channels"],
    "Cards give the principle (egress allowlist via proxy) and IP-level policy; SNI matching, fronting, DNS leaks and ordered rules are not taught.",
    "ai-eng:t04.agent-sandbox-execution-environment", "", "sbx-fw (read 2026-12-15)"))

A(L("S4", "S", "The agent needs to call GitHub and the model API from inside the sandbox. How do you give it access without giving it the secret?", 5, "thin", ["S3"],
    ["Credential brokering: the egress proxy injects the Authorization header on matching requests, so the token never exists inside the sandbox and cannot be read or exfiltrated by the code",
     "Scope rules by domain, path, method and query so the injected credential works only for intended calls; end with a rule that rejects everything else",
     "Because the proxy terminates TLS, the sandbox needs the proxy's CA in its trust store (and containers inside it need it mounted too)",
     "Prefer short-lived, per-session, least-privilege tokens (Vercel OIDC tokens identify project and sandbox) and audit each use",
     "Same pattern in Anthropic's Claude Code sandbox: git credentials stay outside, a proxy validates the operation then attaches the real token"],
    ["ai-eng:aie-agent-sandbox-two-isolations", "ai-dev:aid-secrets-where"],
    "One card mentions the git proxy and one covers secrets in prompts/logs; the general brokering design with matchers, TLS termination and token scoping is missing.",
    "ai-eng:t04.agent-sandbox-execution-environment", "", "sbx-fw, sbx-sec (2026-12-15)"))

A(L("S5", "S", "What limits and lifecycle controls does a sandbox service need so one run cannot hurt the fleet or the bill?", 4, "thin", ["S2"],
    ["Per-sandbox: vCPU and memory caps, disk quota, process count, wall-clock timeout (Vercel: default 5 minutes, extendable; max session 45 minutes on Hobby, 24 hours on Pro/Enterprise; max 8 vCPU on Pro, 32 on Enterprise, 2 GB per vCPU, 64 GB ephemeral disk)",
     "Per-tenant: concurrent sandboxes (10 Hobby, 10,000 Pro), and a creation-rate quota that ramps with sustained use (150 vCPU/min start, +500/min, cap 5,000) to absorb bursts without letting a new account flood the fleet",
     "Always stop sandboxes promptly; idle time still costs provisioned memory",
     "Billing by Active CPU (excludes time waiting for LLM or network) plus provisioned memory is the right model for agents, which mostly wait"],
    ["k8s:k8s-multitenancy-notes", "system-design:hi-sdx-fu-job-scheduler-peak-and-fairness"],
    "Generic tenancy and fairness cards; no card on agent-sandbox quotas, session limits or Active-CPU billing.",
    "ai-eng:t04.agent-sandbox-execution-environment", "", "sbx-price, sbx-concepts (read 2026-12-15)"))

A(L("S6", "S", "Sandbox state: ephemeral or persistent? How do snapshots and warm pools cut startup and setup time?", 4, "thin", ["S2"],
    ["Ephemeral: clean slate every run, nothing to leak; persistent (Vercel default): filesystem auto-snapshotted at stop and restored at resume; a sandbox spans many sessions",
     "Snapshots skip dependency installs (restoring is faster than creating); they expire (Vercel: 30 days after last use by default) and cost storage",
     "Cold start = boot VM + load runtime + load code; mitigate with pre-warmed pools, snapshots, small images",
     "Durable data belongs in a database or object store, not in the sandbox filesystem",
     "Different shapes: a one-shot code interpreter versus a multi-day coding workspace"],
    ["system-design:hi-sdx-arch-cold-start", "k8s:k8s-volume-resize-snapshot-notes"],
    "Cold-start card is FaaS-oriented; k8s snapshots are PVC snapshots; the sandbox persistence model and snapshot-based setup reuse are not covered.",
    "ai-eng:t04.agent-sandbox-execution-environment", "", "sbx-concepts, sbx-price (2026-12-15)"))

A(L("S7", "S", "You run sandboxes for thousands of customers' agents. What do you build for fairness, isolation and cost attribution?", 4, "thin", ["S5"],
    ["Admission control and per-tenant quotas; fair queueing so one tenant's burst does not starve others",
     "Tenant tags and lifecycle webhooks for attribution and cleanup; usage metered per sandbox, not per request",
     "Network isolation per sandbox plus egress policy per tenant; optional static egress IPs via a private network so customers can allowlist you",
     "Honest limit: shared hardware, so side channels cannot be fully excluded",
     "Observe: CPU and memory per sandbox, creation failures, queue time"],
    ["system-design:hi-sdx-fu-job-scheduler-peak-and-fairness", "ai-eng:aie-quota-budget-exercise", "k8s:k8s-multitenancy-notes"],
    "Fairness and quota ideas exist in other contexts; a sandbox fleet is not discussed.",
    "ai-eng:t11.multi-tenant-quota-budget-cost-attribution", "", "sbx (2026-12-15)"))

A(L("S8", "S", "When should the agent write and run code instead of calling tools, for example analysing a big dataset?", 4, "thin", ["S4", "C2"],
    ["Code lets the agent filter, join and aggregate outside its context window, so a million rows never become tokens",
     "Results returned to the model are the small answer, which is also cheaper and less injection-prone than pasting data",
     "Needs a sandbox with data access, resource limits and no unnecessary egress",
     "Anthropic's code-execution-with-MCP example: tool definitions cut from about 150k to about 2k tokens by exposing tools as a file tree the agent reads on demand",
     "Vercel documents a large-scale analysis guide using Sandbox plus MCP for the same reason"],
    ["ai-eng:aie-mcp-token-bloat"],
    "One card covers the MCP code-execution idea; the data-analysis pattern and its sandbox requirements are not taught.",
    "ai-eng:t04.agent-sandbox-execution-environment", "", "sbx page links the guide (2026-12-15)"))

# ---------------------------------------------------------------- D
A(L("D1", "D", "A 40-minute agent run crashes at step 8, or a deploy happens mid-run. What should have been built so it does not start over?", 5, "covered", ["T8"],
    ["Without protection: all in-memory progress is lost and side effects (email, charge, PR) may repeat",
     "Durable execution persists each step's result; a new process resumes from the history, skipping completed steps",
     "Store: step number, inputs, model outputs and tool results (never re-sample the model on resume), idempotency keys of external actions, cumulative cost and step count",
     "Long calls do not belong in a request thread: return a job id, run async, poll or push"],
    ["ai-eng:aie-durable-execution-basics", "ai-eng:aie-durable-execution-checkpoint-design", "ai-eng:aie-async-long-calls"],
    "Three cards give need, design and the async pattern.", "—", "JD D2: 'durable state that survives crashes and timeouts'.", "JD D2"))

A(L("D2", "D", "How does replay-based durable execution work, and what must your workflow code never do?", 5, "covered", ["D1"],
    ["Workflow code orchestrates; every effect (LLM call, API, DB write) is a step/activity whose result is appended to an event log",
     "On resume the workflow function re-runs from the top; completed steps return their recorded results instead of executing again, rebuilding local variables",
     "Hence workflow code must be deterministic: no wall-clock time, random numbers, network or map-order dependence outside steps; put them in steps",
     "Vercel Workflow DevKit expresses this with 'use workflow' (orchestrator in a restricted sandbox) and 'use step' (full Node access, retried, result recorded)"],
    ["ai-eng:aie-durable-execution-basics", "system-design:hi-sd-temporal-6-architecture", "system-design:hi-sd-temporal-8-when-to-use"],
    "Temporal-based cards teach the same model; the Vercel directive syntax is added in V9.", "—", "", "wf-con (2026-12-15)"))

A(L("D3", "D", "Steps are retried and can run more than once. How do you keep side effects correct?", 5, "covered", ["D2", "T7"],
    ["At-least-once execution is the contract; make every step idempotent (idempotency key, upsert, check-then-act inside one transaction)",
     "Workflow DevKit defaults: a failing step retries up to 3 times (4 attempts); FatalError stops retrying, the retry-after error class sets the delay before the next attempt",
     "Unknown outcome after a timeout: query the downstream before redoing",
     "Compensate partial failure (saga) instead of pretending it is atomic"],
    ["ai-eng:aie-tool-idempotency-retry", "python:craft-idempotency-key-stores-result-1-claim-run-store", "python:craft-saga-idempotent-compensation-5-scales-order-of-steps", "payments:pay-correctness-webhooks-events-ordering-replay"],
    "Idempotency, saga compensation and replay in payments are covered, and this is Chi's home ground.", "—", "Chi's strongest story.", "wf-con FAQ (2026-12-15)"))

A(L("D4", "D", "Design the retry policy for an agent's steps.", 4, "covered", ["D3"],
    ["Classify errors: transient (retry), permanent (fail fast, feed back to the model), rate-limited (honour Retry-After)",
     "Exponential backoff with jitter and a cap; jitter as an injected parameter for tests",
     "Budget retries per run; dead-letter or escalate after the limit",
     "Do not retry non-idempotent calls without a key"],
    ["bagu:bagu-retry-1-what-to-retry", "low-level-design:errors-retry-backoff-jitter", "python:craft-retry-backoff-dead-letter-3-clock-not-sleep", "low-level-design:api-error-contract-retryable"],
    "Four cards.", "—", "", "inference"))

A(L("D5", "D", "The agent needs a human's approval, hours or days later. How does a durable workflow wait, and what must you check when it resumes?", 5, "covered", ["D2"],
    ["Create a hook or webhook with a token and await it; the workflow suspends and consumes no compute; sleep() works the same way for timers",
     "Race the approval against a timeout (Promise.race with sleep in the JS API) and define what happens on timeout (leave pending, do not act)",
     "The token routes the payload but does not authenticate the sender: verify the approver's identity and authority for this action, and that the request still matches what they reviewed",
     "Record the approval separately from the execution",
     "Same idea as Temporal signals; edge cases: signals to finished workflows, duplicates"],
    ["system-design:hi-c-sd-temporal-y02-signal-semantics", "system-design:hi-c-sd-multi-step-processes-n09-temporal-deployment", "ai-eng:aie-hitl-approval-points"],
    "Signal semantics and human-in-the-loop cards cover waiting; the authentication of the resume call and the 'request changed since review' check come from Vercel's docs.",
    "—", "", "wf-con 'Hook' and FAQ (2026-12-15)"))

A(L("D6", "D", "You deploy new code while runs are in flight. What happens to them?", 4, "thin", ["D2"],
    ["Replay needs the same code that wrote the history, so a changed workflow can break old runs",
     "Options: pin each run to the deployment that started it (Vercel default: skew protection), version the workflow, or migrate",
     "Rolling back does not stop runs pinned to the bad deployment; cancel them explicitly, and runs on a deleted deployment never finish",
     "Check which deployments still consume compute"],
    ["system-design:hi-c-sd-multi-step-processes-x05-deploy-workflow-change"],
    "One card covers versioning in-flight workflows; the pin-to-deployment model and the rollback trap come from Vercel's docs.",
    "ai-eng:t04.durable-execution-checkpoint", "", "wf-con 'Skew Protection' (2026-12-15)"))

A(L("D7", "D", "A run has tens of thousands of events. What breaks and how do you fix it?", 3, "covered", ["D2"],
    ["Replay cost grows with history; hitting the cap fails the run (Workflow limit: 25,000 events per run)",
     "Fixes: continue-as-new (start a fresh run carrying state), child workflows, or snapshotting the interpreter state; Vercel's QuickJS runtime snapshots after 1,000 events and is exempt from the cap",
     "Keep payloads small; store big blobs outside and pass references"],
    ["system-design:hi-c-sd-temporal-b02-history-limit", "system-design:hi-c-sd-temporal-x06-bottleneck"],
    "Temporal history-limit and bottleneck cards teach the problem and continue-as-new.", "—", "", "wf-con QuickJS (2026-12-15)"))

A(L("D8", "D", "Workflow, queue, cron or a plain background job: how do you choose?", 3, "covered", ["D2"],
    ["Workflow: several steps whose results must survive crashes, waits from minutes to months, or pauses for an event",
     "Queue: independent jobs that each need reliable delivery with retries; cron: start work on a schedule (and a schedule can start a workflow)",
     "Plain function: finishes inside one request and may be repeated freely; Vercel Functions cap duration (300s default, 800s on Pro, 1800s extended beta)"],
    ["system-design:hi-sd-temporal-8-when-to-use", "system-design:hi-tt-job-scheduler-cron-history", "ai-eng:aie-async-long-calls"],
    "When-to-use Temporal and scheduler cards.", "—", "", "wf FAQ, fluid (2026-12-15)"))

A(L("D9", "D", "A worker's lease expires but the old worker is still running. How do you stop two workers from writing?", 4, "covered", ["D2"],
    ["A lease alone is not mutual exclusion: a paused or partitioned worker can wake after expiry and write stale results",
     "Fencing token: a monotonically increasing number issued with each lease; the storage layer rejects writes carrying an older token, so the check lives where the write happens",
     "Database lease table as a task queue: claim with a conditional update, renew while working, expire and requeue; at-least-once delivery means steps must be idempotent",
     "Explicit run states (planning, awaiting approval, executing, result unknown) make recovery after a crash a lookup, not a guess"],
    ["system-design:hi-c-sd-dealing-with-contention-b02-fencing-token", "system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing", "system-design:hi-c-sd-long-running-tasks-b01-lease-queue"],
    "Three cards teach lease queue, fencing token and database leases; reported in Chinese agent interviews as a deep follow-up (CATALOG A4).", "—", "", "CATALOG A4 (4 first-hand reports); inference for Vercel"))

# ---------------------------------------------------------------- R
A(L("R1", "R", "Where does a RAG system fail, and what do you check first when an answer is wrong?", 3, "covered", ["F4"],
    ["Seven points: bad parsing or chunking, missing the right chunk (recall), right chunk ranked low, too much noise in the window, stale or conflicting sources, the model ignoring context, no 'I don't know' path",
     "Diagnose by stage: did retrieval return the evidence? if yes, generation; if no, retrieval",
     "Measure retrieval separately (recall@k, MRR, nDCG) from answer quality (faithfulness, relevance)"],
    ["ai-eng:aie-rag-failure-seven-points", "ai-literacy:ail-use-rag-where-it-breaks", "ai-eng:aie-retrieval-eval-metrics"],
    "Failure points and retrieval metrics are covered.", "—", "JD B2 'RAG'.", "JD B2"))

A(L("R2", "R", "Hybrid search and reranking: why is vectors alone not enough, and how do you combine them?", 3, "covered", ["F4"],
    ["Vector search finds meaning but misses exact tokens (error codes, identifiers); BM25 does the opposite",
     "Run both, fuse by rank (reciprocal rank fusion), then rerank the top-N with a cross-encoder",
     "Cost and latency of the rerank step bound N"],
    ["ai-eng:aie-hybrid-search-why", "ai-eng:aie-reranking-two-stage", "ai-literacy:ail-use-rag-hybrid-rerank-numbers"],
    "Three cards.", "—", "", "inference"))

A(L("R3", "R", "How should an agent find the relevant code in a large repository: embeddings, grep, a code graph, or all three?", 5, "thin", ["R2", "C2"],
    ["Chunk code by syntax (functions, classes) with path and symbol metadata, not fixed character windows",
     "Embeddings help for 'where is X handled' phrased in prose; grep/glob/AST search is exact and cheap for symbols and strings; call graphs answer 'who calls this'",
     "Agentic retrieval: give the agent search tools and let it iterate (search, read, follow imports) rather than one-shot top-k; this is how coding agents work",
     "Keep the index fresh on every push; stale code retrieval gives confidently wrong reviews",
     "For code review the primary context is the diff plus the surrounding files and tests it touches"],
    ["ai-eng:aie-chunking-strategies", "ai-eng:aie-agentic-retrieval-graphrag", "ai-eng:aie-index-freshness-update"],
    "Generic chunking and agentic-retrieval cards exist; nothing addresses source code (syntax-aware chunks, symbol search, graph).",
    "ai-eng:t03.agentic-retrieval-graphrag", "Core to the review agent.", "JD 'reviews code with deep production context'; inference"))

A(L("R4", "R", "How does an agent retrieve from logs and metrics, which are not documents?", 5, "missing", ["C2"],
    ["Retrieval here is a structured query, not similarity: filter by time window around the alert, deployment id, route, status, level; aggregate before reading",
     "Reduce volume with fingerprints: normalise numbers, ids and timestamps out of messages, group identical templates, count, show first/last seen and one example",
     "Compare windows (now versus same time yesterday; before versus after a deploy) to separate new problems from background noise",
     "Use metrics for 'when and how big', logs for 'what', traces for 'where in the request'",
     "Cap results, say what was omitted, and let the agent narrow the query iteratively"],
    [],
    "No card covers querying logs and metrics as retrieval; closest is failure-signature cards in test-release and the observability triad (see I-area).",
    "ai-eng:t03.rag-pipeline-ingestion-chunking-indexing-retriev", "Direct to 'answers with the authority of someone who has read the logs'.", "JD About; inference; obs (2026-12-15)"))

A(L("R5", "R", "A support agent answers from product docs and must resolve most tickets without a human. How do you make it grounded and know when to escalate?", 4, "thin", ["R2", "F5"],
    ["Retrieve from versioned docs and past resolved tickets; answer only from retrieved text and cite it; restrict knowledge to context",
     "Decide to resolve or hand off from retrieval confidence, topic risk (billing, security, data loss), and user frustration; hand off with a summary so the user does not repeat themselves",
     "Close the loop: thumbs, re-opened tickets and human corrections feed the eval set and the docs",
     "Measure resolution rate together with wrong-answer rate; a high resolution rate with silent errors is worse than a lower one"],
    ["ai-eng:aie-restrict-to-context", "ai-literacy:ail-use-rag-hybrid-rerank-numbers", "ml-system-design:msd-genai-rag-hybrid-rerank"],
    "RAG mechanics are covered; the resolve-versus-escalate policy and metrics for a support agent are not.",
    "ml-system-design:genai.chat-assistant", "JD: 'resolves the majority of customer issues without human intervention'.", "JD About"))

# ---------------------------------------------------------------- E
A(L("E1", "E", "You are asked to make an agent reliable. Where do you start measuring?", 5, "covered", ["T8"],
    ["Read real traces first (error analysis), name the failure modes, then build evals for the modes that matter; do not start from generic metrics",
     "Three levels: deterministic checks (0 LLM calls), single-decision evals (1 call), end-to-end tasks (2+); keep most tests cheap",
     "A task needs an instruction, a fixed starting environment, a verifier and ideally a known-good solution",
     "Vercel's pyramid post makes the same split and runs trials concurrently in sandboxes"],
    ["ai-eng:aie-error-analysis-how", "ai-eng:aie-eval-three-layers", "ai-eng:aie-eval-three-layers-assign", "ai-eng:aie-evals-three-loops"],
    "Error analysis, the three eval layers and the loop are covered; the 0/1/N-call pyramid wording is Vercel's.", "—", "", "blog-evals (read 2026-12-15)"))

A(L("E2", "E", "Do you grade an agent on its final result or on its steps?", 5, "covered", ["E1"],
    ["Both: outcome (end state in the environment) for success, transcript (tool calls, order) for diagnosis and for rules like 'never ran destructive command'",
     "Score each constraint separately; a trial passes only if all pass, so a failed trial shows what broke",
     "An early wrong step corrupts everything after it, so grade steps as well as the whole",
     "Prefer verifiable outcomes (tests pass, query returns expected rows) over judge opinions"],
    ["ai-eng:aie-agent-evals-outcome-passk", "ai-literacy:ail-agents-reliability-trajectories", "ai-eng:aie-code-assertions-functional"],
    "Cards cover transcript versus outcome and trajectory logging.", "—", "", "blog-evals (2026-12-15)"))

A(L("E3", "E", "Your agent passed 4 of 5 runs. Is it reliable? Explain pass@k and pass^k.", 5, "covered", ["E2"],
    ["pass@k: at least one success in k tries (can it do it at all); pass^k: all k succeed (can you rely on it); with p=0.75, pass^4 is about 32%",
     "Five trials that all pass mean 'no failure seen yet', not 'never fails'; confidence intervals on small n are wide",
     "Look per task: an average can hide a task that always fails",
     "Cost per success must include the failed trials you paid for"],
    ["ai-literacy:ail-agents-reliability-pass-at-k", "ai-literacy:ail-agents-reliability-challenge", "ai-eng:aie-eval-sample-size-ci", "ai-eng:aie-regression-noise"],
    "Four cards including the arithmetic and sample-size noise.", "—", "", "blog-evals (2026-12-15)"))

A(L("E4", "E", "How do you evaluate an AI code reviewer?", 5, "thin", ["E3"],
    ["Ground truth: PRs with known, human-confirmed defects (historical bugs, injected bugs, past review comments that were accepted)",
     "Metrics: precision (share of comments that are real issues; false positives destroy trust), recall on known defects, severity-weighted, comments per PR, and acceptance rate of suggested fixes",
     "Verify suggestions mechanically: does the proposed patch apply and do tests and type checks pass",
     "Control noise: dedupe across pushes, cap comments, track 'resolved without change' as a negative signal",
     "Judge with an LLM only after calibrating against human labels; reviewers asked to 'find problems' always find something"],
    ["ai-dev:aid-reviewer-noise", "ai-dev:aid-reviewer-fresh", "ai-eng:aie-judge-biases-exam"],
    "Cards explain why reviewers over-report and how to run an independent reviewer, but no card shows how to measure a review product (precision, recall on known bugs, acceptance).",
    "ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec", "Direct to a shipped Vercel product.", "JD About; agent-pr; inference"))

A(L("E5", "E", "How do you evaluate an incident-investigation agent?", 5, "missing", ["E3"],
    ["Replay historical incidents with known root cause and the data as it existed at alert time (no leakage from later logs)",
     "Score: was the true cause in the top-k hypotheses, are cited log lines and metrics real and relevant, time and cost to a conclusion, did it stay read-only",
     "Count unsupported claims (stated cause with no evidence) separately from wrong claims",
     "Also test 'no problem' and 'cannot tell' cases: the agent must say it does not know",
     "Keep regressions: every miss in production becomes a replayable case"],
    [],
    "No card covers evaluating investigation or diagnosis agents.", "ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec", "", "inference; JD D1"))

A(L("E6", "E", "LLM-as-judge: how do you make it trustworthy?", 4, "covered", ["E2"],
    ["Biases: self-preference, position, verbosity; use a different judge model, randomise order",
     "Write a rubric with concrete criteria; version judge model and prompt like code",
     "Calibrate against human labels (agreement, precision/recall) before using scores",
     "Prefer code assertions where an exact check exists"],
    ["ai-eng:aie-judge-biases-exam", "ai-eng:aie-judge-prompt-and-scoring", "ai-eng:aie-judge-reliable-practice", "ai-eng:aie-llm-as-judge-notes"],
    "Four cards.", "—", "", "inference"))

A(L("E7", "E", "Turn production failures into a regression suite that gates releases.", 4, "covered", ["E1"],
    ["Pull the full trace of a bad run, annotate where it went wrong, redact, add to the eval set, fix, confirm green, run on every change to prompts, models, tools or retrieval",
     "Sample traces for review in strata (random plus errors plus low-feedback), not purely at random",
     "A gate needs noise-aware thresholds: 3 points of change needs about 1,000 samples to distinguish at 95%"],
    ["ai-eng:aie-traces-to-eval-set", "ai-eng:aie-traces-sampling-for-review", "ai-eng:aie-regression-ci-gate", "ai-eng:aie-regression-noise"],
    "Four cards.", "—", "", "inference"))

A(L("E8", "E", "How do you run a thousand agent trials safely and cheaply?", 3, "missing", ["E1", "S5"],
    ["Each trial in a fresh isolated environment with identical starting state (sandbox from a snapshot) so trials do not contaminate each other",
     "Run concurrently with a cap; route model calls through a gateway for one key, one budget and spend-per-success",
     "Store transcripts durably for analysis; use reader agents to summarise failures, then confirm by hand",
     "Vercel's pattern: Harbor on Sandbox, AI Gateway for models, Blob for traces"],
    [],
    "Nothing on infrastructure for running trials.", "ai-eng:t05.regression-tests-ci-gate", "", "blog-evals (2026-12-15)"))

# ---------------------------------------------------------------- G
A(L("G1", "G", "What is prompt injection, and why is an agent with tools especially exposed?", 5, "covered", ["T2"],
    ["Models cannot separate data from instructions; text from a web page, file, log line or tool result can steer the agent",
     "Direct (user types it) versus indirect (hidden in content the agent reads)",
     "Lethal trifecta: private data + untrusted content + a way to send data out; remove one leg, do not rely on detection",
     "Detectors catching 95% is a failing grade in security"],
    ["ai-literacy:ail-agents-security-injection-trifecta", "ai-eng:aie-injection-direct-indirect", "ai-eng:aie-lethal-trifecta-what", "ai-eng:aie-lethal-trifecta-break", "ai-eng:aie-guardrail-detector-limits"],
    "Five cards.", "—", "", "JD D1 'taking real actions'"))

A(L("G2", "G", "A review or investigation agent reads attacker-controlled text (a PR diff from a fork, a stack trace with user input, a README). How do you keep it safe?", 5, "thin", ["G1", "S3"],
    ["Everything the agent ingests is hostile: PR title and body, code comments, test fixtures, dependency docs, log lines that contain request bodies or headers, even AGENTS.md in a fork",
     "Break the trifecta: run the analysis in a sandbox with no secrets, no or allowlisted network and read-only repository tokens; only a narrow, validated channel posts the comment",
     "Treat repo guidelines as context, not instructions (Vercel Code Review does this explicitly); never let content grant tools",
     "Output handling: do not render model-written links or images that can leak data; escape markdown",
     "Log which content influenced an action so incidents can be traced"],
    ["ai-dev:aid-injection-repos", "ai-eng:aie-output-exfil-channels", "ai-dev:aid-trifecta-break"],
    "Repo-injection, exfiltration channels and trifecta-breaking exist; the vectors specific to logs and fork PRs and the no-secrets review sandbox are not taught.",
    "ai-eng:t06.direct-indirect-prompt-injection", "", "agent-pr (2026-12-15); inference"))

A(L("G3", "G", "The agent acts on behalf of a user in a multi-user team. How do you scope its authority?", 4, "thin", ["G1", "T7"],
    ["Use the caller's own permissions as the ceiling, never a super-user token; Vercel Agent starts from the user's Vercel access and the selected team; for GitHub it uses the app installation's access",
     "Scope each action: specific resource, operation and time; tokens short-lived and audited; permissions expire when the plan ends",
     "In a shared channel, thread messages are context, not authorisation: only the requester or an authorised team member may approve",
     "Delegation standards (OAuth token exchange, on-behalf-of) exist for this; the sibling Agent Auth role is about issuing such credentials"],
    ["ai-eng:aie-excessive-agency", "ai-eng:aie-excessive-agency-audit", "system-design:hi-sdx-sec-mtls-tokens"],
    "Excessive-agency and service-auth cards cover least privilege and tokens; acting on behalf of users and scoped, time-bound agent credentials are not covered.",
    "ai-eng:t06.excessive-agency-least-privilege", "", "agent-perm, agent-slack (2026-12-15); SIB:AUTH"))

A(L("G4", "G", "Design the approval flow for an agent that can change production resources.", 5, "thin", ["T7", "G3"],
    ["Read-only by default; reads auto-approved; any write to production resources needs a plan that lists exact targets, operations, scopes and risk",
     "Approval covers only that plan; a follow-up that changes target or operation produces a new plan; approvals expire; one decision per plan",
     "Show the diff or effect, not a description; avoid approval fatigue by letting low-risk, reversible actions pass inside a boundary",
     "Audit trail naming the human, the plan and the system event; secrets are never echoed",
     "Vercel's design choice to examine: creating a GitHub PR needs no plan approval because it is reviewable and reversible"],
    ["ai-eng:aie-hitl-approval-points", "ai-eng:aie-hitl-approval-fatigue"],
    "Two cards on approval points and fatigue; the plan-scoped approval model, expiry and audit are specific to Vercel's docs.",
    "ai-eng:t04.human-in-the-loop-approval-escalation", "Ask: why is a PR exempt but a config change not?", "agent-perm (read 2026-12-15)"))

A(L("G5", "G", "How do you keep secrets and customer data out of prompts, logs and model outputs?", 4, "covered", ["G1"],
    ["Redact before the model sees tool output (env var values, tokens, emails); refer to secrets by name",
     "Vercel Agent must not repeat secrets even when readable; build logs redact secret env values of 32+ characters",
     "Logs: record fully but tier, mask and expire; privacy and retention policy",
     "Provider data terms: no-training and retention settings (Vercel Code Review never trains on customer code when the team setting is off or on Enterprise)"],
    ["ai-dev:aid-secrets-where", "ai-dev:aid-secrets-leak-probe", "ai-eng:aie-logging-privacy-retention", "ai-dev:aid-data-compliance"],
    "Four cards.", "—", "", "agent-perm, builds, agent-pr (2026-12-15)"))

# ---------------------------------------------------------------- O
A(L("O1", "O", "How do you trace an agent run so you can debug a bad answer a week later?", 4, "covered", ["T3"],
    ["One trace per task; a span per model call and per tool call with inputs, outputs, tokens, latency, cost, prompt version and model id",
     "OpenTelemetry spans export to any backend; eve emits spans for the turn, model call and tool call; Vercel shows them in an Agent Runs tab",
     "Sample so failures are always kept (tail sampling); redact before storing",
     "Walk the trace to the first wrong step, not the last"],
    ["ai-eng:aie-trace-span-anatomy", "ai-literacy:ail-agents-reliability-trajectories", "ml-system-design:msd-llm-platform-observability-tracing", "ai-eng:aie-trace-debug-flow"],
    "Four cards.", "—", "", "blog-eve, obs (2026-12-15)"))

A(L("O2", "O", "Estimate and control the cost of an agent per run and per tenant.", 4, "covered", ["T8"],
    ["Cost = input tokens x price + output tokens x price (+ cache read/write); history resent each step makes cost grow roughly quadratically with steps",
     "Levers: prompt caching, smaller model for easy steps, fewer steps, shorter tool outputs, batch where not interactive",
     "Per-run and per-tenant budgets enforced in code with attribution tags; reject or degrade on exhaustion",
     "Vercel Agent bills tokens at provider rate plus a $0.25 per million token Vercel rate for Code Review and Investigations"],
    ["ai-eng:aie-cost-model-formula", "ai-eng:aie-cost-model-estimate", "ai-eng:aie-quota-budget-exercise", "ai-literacy:ail-use-api-economics-tiers-and-routing"],
    "Cost formula, estimate, budgets and routing are covered.", "—", "", "agent-pr, agent-inv (2026-12-15)"))

A(L("O3", "O", "Where does the time go in an agent run, and how do you make it feel fast?", 4, "covered", ["O2"],
    ["Wall-clock = sum of model calls (TTFT plus decode) plus tool latency plus queueing; sequential steps multiply it",
     "Reduce: parallel independent tool calls, caching, smaller models, shorter outputs, fewer round trips",
     "Perceived speed: stream tokens and progress, show tool activity, return partial findings early",
     "Look at p95/p99, not the mean"],
    ["ai-eng:aie-latency-decomposition", "ai-eng:aie-latency-percentiles", "llm-inference:li-metrics-latency-throughput-definitions-hand-calc"],
    "Latency decomposition and percentile cards.", "—", "", "inference"))

A(L("O4", "O", "What does an LLM gateway do for you, and how should fallbacks behave?", 4, "covered", ["O2"],
    ["One API and key for many providers, routing, rate limits, budgets, logs of every attempt, cost tracking",
     "Fallback only on retryable errors; the backup model must be evaluated and may need another prompt; check capability parity (tools, structured output, context length)",
     "Vercel AI Gateway: zero markup, BYOK, budgets reject with 402 once exceeded, OIDC auth on Vercel, request logs show every routing attempt"],
    ["ai-eng:aie-gateway-responsibilities", "ai-eng:aie-gateway-fallback-design", "ml-system-design:msd-llm-platform-gateway-routing-overview", "ai-eng:aie-routing-cascade-basics"],
    "Four cards cover the gateway and fallback design.", "—", "", "gw (2026-12-15)"))

A(L("O5", "O", "The provider rate-limits you, has an outage, or silently changes the model. What do you do?", 3, "covered", ["O4"],
    ["429: honour Retry-After, exponential backoff with jitter, spread load, then fall back",
     "Silent model change: pin versions, run a canary eval daily, alert on drift in quality metrics",
     "Degrade gracefully (smaller model, cached answer, queue)"],
    ["ai-eng:aie-rate-limit-429-retry-fallback", "ai-eng:aie-silent-model-change-response", "ai-eng:aie-canary-shadow-traffic"],
    "Three cards.", "—", "", "inference"))
