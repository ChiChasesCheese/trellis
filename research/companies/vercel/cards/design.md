# Unit `design`: ml-system-design agent design problems and eval platform

Nodes you own: every node whose id starts with `ml-system-design:` (and only those).
Leaves to fill: 13. Points to teach: 40.

## K3 · W5 · thin · home `agentic-system-design:agents.code-review`

**Interviewer question:** Design the GitHub side of a PR-review bot.

**A strong answer contains (all points):**
- A GitHub App with minimal permissions; receive webhooks (opened, reopened, synchronize, ready_for_review), verify the signature, acknowledge fast, process asynchronously
- Idempotent handling by delivery id; one review run per PR head sha; cancel or supersede a run when new commits arrive
- Skip bot authors (Vercel skips Dependabot and Renovate) and drafts unless enabled; handle forks without exposing secrets
- Post as review comments on lines or a summary; respect API rate limits; incremental review of only new commits
- Link to suggested fixes rather than pushing code (Vercel links to fixes in its dashboard)

**Points no card teaches yet (write these):**
- *mentioned*: A GitHub App with minimal permissions; receive webhooks (opened, reopened, synchronize, ready_for_review), verify the signature, acknowledge fast, process asynchronously
- *absent*: Post as review comments on lines or a summary; respect API rate limits; incremental review of only new commits

**Existing cards to read first (do not duplicate):** `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout` `system-design:hi-qb-github-cicd-workflow` `system-design:hi-pt-tt-merchant-webhook-delivery-9-signature`

**Known problems in cited cards (report, do not fix):** `bagu:bagu-link-distributed-rate-limiter-1-map`: Cited for GitHub API rate limits, but it is about designing your own limiter; says nothing about consuming a provider's limit.

**Requires:** K1 · **Evidence:** agent-pr (2026-12-15)

## Y1 · W5 · missing · home `agentic-system-design:agents.investigation`

**Interviewer question:** Design a production-investigation agent: an anomaly alert fires, and within minutes the customer sees a root-cause analysis.

**A strong answer contains (all points):**
- Trigger and eligibility: alert event to a queue; dedupe per alert; only Medium/High severity; per-team opt-in and billing check; manual re-run
- Run: a durable workflow per investigation; tools for logs, metrics, deployments, config diffs, repo reads; read-only credentials scoped to the team; optional sandbox to reproduce
- Loop: budgeted steps, hypothesis and evidence recorded, fingerprint-first log queries; stop on conclusion, budget or no progress
- Output: streamed to the alert page, summary with cited evidence, confidence, next steps; follow-up chat continues the same session
- Safety and ops: injection from log content, secret redaction, cost per run, trace of every step, feedback and evals from replayed incidents
- Scale questions: thousands of simultaneous alerts, shared baselines, per-team rate limits

**Points no card teaches yet (write these):**
- *mentioned*: Trigger and eligibility: alert event to a queue; dedupe per alert; only Medium/High severity; per-team opt-in and billing check; manual re-run
- *mentioned*: Run: a durable workflow per investigation; tools for logs, metrics, deployments, config diffs, repo reads; read-only credentials scoped to the team; optional sandbox to reproduce
- *mentioned*: Loop: budgeted steps, hypothesis and evidence recorded, fingerprint-first log queries; stop on conclusion, budget or no progress
- *absent*: Output: streamed to the alert page, summary with cited evidence, confidence, next steps; follow-up chat continues the same session
- *mentioned*: Safety and ops: injection from log content, secret redaction, cost per run, trace of every step, feedback and evals from replayed incidents
- *absent*: Scale questions: thousands of simultaneous alerts, shared baselines, per-team rate limits

**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-et-04-grouping` `ai-eng:aie-durable-execution-basics` `ai-eng:aie-agent-loop-stop-budget` `ai-eng:aie-hitl-approval-points`

**Requires:** I1, R4, C2, D2, S1, G4, E5, O2 · **Evidence:** JD D1, D2; agent-inv

## Y10 · W5 · thin · home `agentic-system-design:agents.platform-toolset`

**Interviewer question:** Design the tool and skill set that teaches the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS.

**A strong answer contains (all points):**
- Read tools first: list and inspect deployments, build logs, runtime logs and request logs with filters, metrics queries, domain and DNS records, project settings and environment variable names without values, recent changes
- Typed tools for risky or structured operations; a thin command-line tool (Vercel CLI with JSON output) for exploration; docs and knowledge-base search as retrieval
- Skills as procedures: diagnose a 500, fix a failing build, check a domain misconfiguration, explain a cost spike; each loaded when the task type matches
- Writes (redeploy, env change, rollback) behind plan approval; mapping to the user's own permissions
- Evaluate each skill with replayed cases; keep tool outputs bounded; version tool schemas
- Reasoned from the job posting; no source describes the team's actual tool list

**Points no card teaches yet (write these):**
- *mentioned*: Read tools first: list and inspect deployments, build logs, runtime logs and request logs with filters, metrics queries, domain and DNS records, project settings and environment variable names without values, recent changes
- *mentioned*: Skills as procedures: diagnose a 500, fix a failing build, check a domain misconfiguration, explain a cost spike; each loaded when the task type matches
- *mentioned*: Evaluate each skill with replayed cases; keep tool outputs bounded; version tool schemas
- *absent*: Reasoned from the job posting; no source describes the team's actual tool list

**Existing cards to read first (do not duplicate):** `ai-eng:aie-tool-side-effect-tiers` `ai-eng:aie-tool-function-calling` `ai-eng:aie-tool-failure-modes` `ai-dev:aid-skills` `ai-eng:aie-hitl-approval-points`

**Requires:** T5, T10, C4, V6, B1, N4, G3 · **Evidence:** JD D3; obs, deploy, dns (2026-12-15); inference

## Y2 · W5 · thin · home `agentic-system-design:agents.code-review`

**Interviewer question:** Design an AI code-review bot used on millions of pull requests.

**A strong answer contains (all points):**
- Ingest: GitHub App webhooks, signature check, idempotency by delivery id, queue, one durable run per PR head sha, cancel superseded runs
- Review: assemble context (diff, surrounding code, tests, conventions, production signals), review in slices, validate candidate fixes in a sandbox, rank and cap comments
- Post: inline comments and summary, link to fixes, edit rather than duplicate on re-run; respect GitHub rate limits
- Safety: untrusted code, no secrets in the review sandbox, fork handling, per-repo opt-in and exclusions
- Cost and quality: per-PR budget and token accounting, precision metrics, feedback from resolved and dismissed comments

**Points no card teaches yet (write these):**
- *mentioned*: Review: assemble context (diff, surrounding code, tests, conventions, production signals), review in slices, validate candidate fixes in a sandbox, rank and cap comments
- *absent*: Post: inline comments and summary, link to fixes, edit rather than duplicate on re-run; respect GitHub rate limits
- *mentioned*: Cost and quality: per-PR budget and token accounting, precision metrics, feedback from resolved and dismissed comments

**Existing cards to read first (do not duplicate):** `system-design:hi-qb-github-cicd-workflow` `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout` `system-design:hi-pt-tt-merchant-webhook-delivery-9-signature` `ai-dev:aid-reviewer-noise` `sr-craft:src-code-review-goals` `system-design:hi-pt-coding-contest-platform-4-sandbox` `ai-eng:aie-quality-vs-business-metrics`

**Requires:** K3, K4, E4, D2 · **Evidence:** agent-pr; JD About

## Y3 · W5 · thin · home `agentic-system-design:agents.sandbox-service`

**Interviewer question:** Design a sandbox service that runs untrusted code for thousands of customers' agents.

**A strong answer contains (all points):**
- Control plane (API, auth, quotas, scheduling, metering) and host fleet running microVMs; image and snapshot store; warm pool to cut start time
- Per-sandbox network namespace, egress proxy enforcing policy, credential brokering, lifecycle webhooks
- Lifecycle: create, run, stop, snapshot, resume, expire; timeouts; garbage collection; idempotent APIs
- Capacity: allocation-rate limits that ramp, per-tenant concurrency, fair scheduling, bin-packing; failure of a host drains and reschedules
- Observability and billing: CPU and memory per sandbox, active CPU metering, abuse detection

**Points no card teaches yet (write these):**
- *mentioned*: Control plane (API, auth, quotas, scheduling, metering) and host fleet running microVMs; image and snapshot store; warm pool to cut start time
- *absent*: Per-sandbox network namespace, egress proxy enforcing policy, credential brokering, lifecycle webhooks
- *mentioned*: Lifecycle: create, run, stop, snapshot, resume, expire; timeouts; garbage collection; idempotent APIs
- *absent*: Observability and billing: CPU and memory per sandbox, active CPU metering, abuse detection

**Existing cards to read first (do not duplicate):** `system-design:hi-pt-coding-contest-platform-4-sandbox` `system-design:hi-qb-coding-contest-platform` `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness` `system-design:hi-qb-github-cicd-workflow`

**Requires:** S2, S3, S4, S5, S6, S7 · **Evidence:** sbx (2026-12-15)

## Y5 · W5 · missing · home `agentic-system-design:agents.multi-surface`

**Interviewer question:** Design one agent that works in the dashboard, Slack and the CLI.

**A strong answer contains (all points):**
- Core agent service with sessions, durable runs, tools, a shared permission and approval service, and a trace store
- Surface adapters: dashboard (page context, session history), Slack (thread context, identity linking, async ack), CLI (non-interactive output, device-flow auth)
- Streaming transport per surface; resumable streams; status updates
- One conversation model; hand-off between surfaces; per-surface capabilities
- Rollout: flags, canary by team, shared evals across surfaces

**Points no card teaches yet (write these):**
- *absent*: Core agent service with sessions, durable runs, tools, a shared permission and approval service, and a trace store
- *absent*: Surface adapters: dashboard (page context, session history), Slack (thread context, identity linking, async ack), CLI (non-interactive output, device-flow auth)
- *absent*: Streaming transport per surface; resumable streams; status updates
- *absent*: One conversation model; hand-off between surfaces; per-surface capabilities
- *absent*: Rollout: flags, canary by team, shared evals across surfaces

**Requires:** U4, U6, G4, D1, O1 · **Evidence:** JD About; blog-eve

## Y6 · W5 · thin · home `agentic-system-design:agents.skill-runtime`

**Interviewer question:** The agent must pick up new skills at runtime without a redeploy and load each only where needed. Design the infrastructure.

**A strong answer contains (all points):**
- Store: skills as versioned, immutable artifacts (SKILL.md plus files) in object storage or a database, published through a pipeline that validates format, size limits and tests
- Index: name, description, scope tags (surface, product area, team entitlements) always cheap to load; body loaded on activation by a load_skill tool or by deterministic rules when the task type is known
- Scope: per session, per subagent, per surface; granting a skill may grant tools, which go through the same permission checks
- Reliability: activation is the weak point (Vercel's own eval: skills not invoked in 56% of default runs), so combine descriptive routing, explicit triggers and an always-on index for critical knowledge
- Cache: skills added mid-run change the prefix; append at the end or fix the set per run to keep caching
- Safety and governance: review and signing, treat skill text as untrusted when third party, kill switch, per-skill evals and canary rollout, trace which skills influenced each answer
- Everything here is design reasoning from the job posting's one line; no Vercel source describes their implementation

**Points no card teaches yet (write these):**
- *absent*: Store: skills as versioned, immutable artifacts (SKILL.md plus files) in object storage or a database, published through a pipeline that validates format, size limits and tests
- *absent*: Scope: per session, per subagent, per surface; granting a skill may grant tools, which go through the same permission checks
- *mentioned*: Safety and governance: review and signing, treat skill text as untrusted when third party, kill switch, per-skill evals and canary rollout, trace which skills influenced each answer

**Existing cards to read first (do not duplicate):** `ai-dev:aid-skills` `bagu:bagu-tool-calling-mcp-4-mcp-fc-skills` `ai-eng:aie-prompt-caching-ordering` `ai-dev:aid-supply-chain`

**Requires:** C4, C5, C3, G2, E7, Y5 · **Evidence:** JD D5; skills-spec, blog-agentsmd (2026-12-15); inference

## R5 · W4 · thin · home `agentic-system-design:agents.support`

**Interviewer question:** A support agent answers from product docs and must resolve most tickets without a human. How do you make it grounded and know when to escalate?

**A strong answer contains (all points):**
- Retrieve from versioned docs and past resolved tickets; answer only from retrieved text and cite it; restrict knowledge to context
- Decide to resolve or hand off from retrieval confidence, topic risk (billing, security, data loss), and user frustration; hand off with a summary so the user does not repeat themselves
- Close the loop: thumbs, re-opened tickets and human corrections feed the eval set and the docs
- Measure resolution rate together with wrong-answer rate; a high resolution rate with silent errors is worse than a lower one

**Points no card teaches yet (write these):**
- *mentioned*: Decide to resolve or hand off from retrieval confidence, topic risk (billing, security, data loss), and user frustration; hand off with a summary so the user does not repeat themselves
- *absent*: Close the loop: thumbs, re-opened tickets and human corrections feed the eval set and the docs
- *absent*: Measure resolution rate together with wrong-answer rate; a high resolution rate with silent errors is worse than a lower one

**Existing cards to read first (do not duplicate):** `ai-eng:aie-restrict-to-context` `ai-literacy:ail-use-rag-hybrid-rerank-numbers`

**Known problems in cited cards (report, do not fix):** `ml-system-design:msd-genai-rag-hybrid-rerank`: Retrieval design for document QA, not support-agent grounding or escalation; marginal for this leaf.

**Requires:** R2, F5 · **Evidence:** JD About

## Y11 · W4 · thin · home `agentic-system-design:agents.background-coding`

**Interviewer question:** Design a coding or background agent that takes a task, works for hours in the cloud and opens a PR.

**A strong answer contains (all points):**
- Task intake (Slack, dashboard, CLI) creates a durable run and a persistent sandbox from a repo snapshot
- Agent loop inside the sandbox harness with tools: shell, files, tests, search; context management for hours of work (notes, compaction, subagents)
- Checkpoint state (git commits, progress file) so a crash or timeout resumes; budgets for steps, time and cost
- Network and credential policy; PR creation by a separate narrow channel; human review before merge
- Observability and evals on task success; cost per task

**Points no card teaches yet (write these):**
- *absent*: Task intake (Slack, dashboard, CLI) creates a durable run and a persistent sandbox from a repo snapshot
- *mentioned*: Agent loop inside the sandbox harness with tools: shell, files, tests, search; context management for hours of work (notes, compaction, subagents)
- *mentioned*: Network and credential policy; PR creation by a separate narrow channel; human review before merge
- *mentioned*: Observability and evals on task success; cost per task

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-coding-agents-challenge` `ai-literacy:ail-agents-coding-agents-harness-loop` `ai-dev:aid-four-forms` `ai-dev:aid-long-task-files` `ai-eng:aie-agent-loop-stop-budget` `bagu:bagu-context-compression-1-budget-compact-isolate` `ai-eng:aie-agent-loop-basics` `ai-eng:aie-hitl-approval-points` `ai-eng:aie-hitl-approval-fatigue` `ai-eng:aie-quality-vs-business-metrics`

**Requires:** S6, D1, K5, C1, T11 · **Evidence:** CATALOG A7; sbx; eve (2026-12-15)

## Y4 · W4 · thin · home `agentic-system-design:agents.durable-workflow`

**Interviewer question:** Design a durable workflow engine for long-running agents.

**A strong answer contains (all points):**
- Start API writes a run record and enqueues; workers execute workflow code deterministically and dispatch each step through a queue; results append to an event log
- Resume by replay; timers and hooks as persisted waits; at-least-once steps with idempotency
- Pin runs to a code version and a region; handle history growth; cancellation
- Observability per run; retention and encryption of recorded data; access controls on run data

**Points no card teaches yet (write these):**
- *mentioned*: Pin runs to a code version and a region; handle history growth; cancellation
- *absent*: Observability per run; retention and encryption of recorded data; access controls on run data

**Existing cards to read first (do not duplicate):** `system-design:hi-sd-temporal-6-architecture` `system-design:hi-c-sd-temporal-b02-history-limit` `system-design:hi-c-sd-temporal-x06-bottleneck` `system-design:hi-c-sd-multi-step-processes-n09-temporal-deployment` `ai-eng:aie-durable-execution-basics` `system-design:hi-c-sd-temporal-y01-timer-signal-race`

**Requires:** D2, D3, D5, D6, D7 · **Evidence:** wf (2026-12-15)

## Y7 · W4 · thin · home `ml-system-design:llm-platform.eval-platform`

**Interviewer question:** Design an evaluation pipeline for agents: tasks, trials, graders, trace storage and CI gates.

**A strong answer contains (all points):**
- Task store with instruction, environment image or snapshot, verifier and reference solution; variants for model or prompt
- Runner executes trials concurrently in fresh sandboxes; captures transcripts and artefacts; caps cost
- Graders: code assertions first, rubric judges calibrated to humans; per-constraint reward
- Reports: success rate, pass@k, pass^k, cost per success, per-task and per-slice views; compare variants with confidence intervals
- CI gate with noise-aware thresholds; production failures flow in as new tasks

**Points no card teaches yet (write these):**
- *mentioned*: Task store with instruction, environment image or snapshot, verifier and reference solution; variants for model or prompt
- *mentioned*: Runner executes trials concurrently in fresh sandboxes; captures transcripts and artefacts; caps cost

**Existing cards to read first (do not duplicate):** `ml-system-design:msd-llm-platform-eval-platform-overview` `ml-system-design:msd-llm-platform-eval-platform-scoring-compare` `ml-system-design:msd-llm-platform-eval-platform-testing` `ai-literacy:ail-agents-reliability-challenge` `ai-literacy:ail-agents-reliability-trajectories` `ai-eng:aie-quota-budget-exercise`

**Requires:** E1, E3, E7, E8 · **Evidence:** blog-evals (2026-12-15)

## Y9 · W4 · thin · home `agentic-system-design:agents.support`

**Interviewer question:** Design a support agent that resolves most customer issues without a human.

**A strong answer contains (all points):**
- Intake from chat or email; classify intent and risk; retrieve from docs, past tickets and the customer's own project data through scoped tools
- Answer with citations or take a bounded action; confidence and policy gates decide to resolve or escalate with a summary
- Learning loop: corrections and re-opened tickets to evals and docs
- Metrics: resolution without human, wrong-answer rate, escalation quality, cost per resolution

**Points no card teaches yet (write these):**
- *mentioned*: Intake from chat or email; classify intent and risk; retrieve from docs, past tickets and the customer's own project data through scoped tools

**Existing cards to read first (do not duplicate):** `ml-system-design:msd-genai-chat-assistant-safety` `ml-system-design:msd-genai-rag-hybrid-rerank` `ai-literacy:ail-use-hallucination-four-defenses` `ai-eng:aie-hitl-approval-points` `ai-literacy:ail-agents-reliability-trajectories` `ai-eng:aie-quality-vs-business-metrics` `ai-eng:aie-feedback-explicit-implicit` `ai-eng:aie-routing-cascade-basics`

**Known problems in cited cards (report, do not fix):** `ml-system-design:msd-genai-chat-assistant-safety`: Cited as the support-agent design but covers only the safety layer of a chat assistant; intake, retrieval of customer data and escalation are elsewhere.

**Requires:** R5, Q3, G4 · **Evidence:** JD About

## F5 · W3 · thin · home `agentic-system-design:agents.investigation`

**Interviewer question:** Why do models invent things, and which defences actually reduce it for an agent that reads logs and code?

**A strong answer contains (all points):**
- The model predicts plausible text, not verified facts; a missing fact is filled in
- Defences: ground in retrieved or tool-fetched evidence, require citations to specific lines or ids, verify claims by running a tool, let the model say 'not found'
- Temperature 0 is not a defence
- For incident work the output must point to evidence a human can open in one click (see I9)

**Points no card teaches yet (write these):**
- *mentioned*: For incident work the output must point to evidence a human can open in one click (see I9)

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-use-hallucination-why-models-make-things-up` `ai-literacy:ail-use-hallucination-four-defenses`

**Known problems in cited cards (report, do not fix):** `ai-eng:aie-rag-failure-seven-points`: Cited for F5 but is a RAG failure table, only tangentially about why models invent; the first two ail cards carry the leaf.

**Requires:** F1 · **Evidence:** inference

