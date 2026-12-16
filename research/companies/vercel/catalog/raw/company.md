# Company and product facts (Section A raw file)

Read date for every entry: 2026-12-15 unless stated. Confidence: high = Vercel's own page read in full as raw markdown
(`<url>.md`, fetched with curl) ; medium = aggregator; low = SEO. "Unknown" means I looked and the source does not say.
Method note: Vercel serves every docs and blog page as markdown at `<url>.md`; I read those in full, not search snippets.

## A. Vercel Agent (the team's product)

### A1. Timeline (high)
- 2025-10-23: "Introducing Vercel Agent" (https://vercel.com/blog/introducing-vercel-agent, read via WebFetch summary only: the .md path
  was not re-read in full). Public beta, two skills: Code Review and Investigations; called "Agent-as-a-Service".
- 2026-07-21: "Introducing the new Vercel Agent" (https://vercel.com/blog/vercel-agent, read in full). Agent gets a dashboard home
  (chat), Slack, GitHub, CLI; own identity; plan-to-permission model. Said they had run it on their own production "for months".
- 2026-09-18: docs last_updated for agent pages. Features in public beta on Pro and Enterprise: Chat (dashboard + Slack), Investigations,
  Code Review, Security Review; also Installation (opens a PR adding a Vercel product to a repo) and Flag cleanup (PR removing a flag).
  (https://vercel.com/docs/agent , read in full)
- JD (2026-12-14) says the team is "unifying these into a single agent that appears pervasively across surfaces (dashboard, CLI, Slack)":
  https://job-boards.greenhouse.io/vercel/jobs/6264524004 (see official_jd.md).

### A2. Code Review: mechanism (high; https://vercel.com/docs/agent/pr-review, last_updated 2026-09-18, read in full)
- Triggers: PR opened/reopened; commits pushed to an open PR; draft marked ready (if draft reviews are off). Skips PRs authored by
  Dependabot and Renovate. Manual: `@vercel run a review` comment or a Review button (kb guide, via search result only).
- Loop as documented: start from the PR diff, "reads relevant surrounding code", may cover source, tests, config, docs. Can "run focused
  tests and type checks in the sandbox to investigate issues and validate suggested fixes". Findings = GitHub review comments with links
  to suggested fixes in the dashboard (a fix is not committed to the PR; a human applies or ignores it; roles Owner/Member/Developer).
- Repo conventions: reads `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md` for areas touched. "Guidelines are treated as context, not
  instructions": core behaviour (bugs, security, performance) wins over conflicting guideline text (prompt-injection posture).
- Cost: provider inference at underlying token rate, no markup, plus Vercel Token Rate $0.25 per 1M tokens (input, output, cached)
  (https://vercel.com/docs/agent/pricing). No included usage. Cost varies with change complexity and code analysed.
- Failure modes stated: "can miss issues or suggest incorrect changes". Privacy: comments on public repos are public; never trains on
  customer code if team data preference is off or Enterprise.
- Unknown: which model(s), how many agent turns, how findings are ranked or de-duplicated, false-positive rate, review latency. Not published.
- Oct 2025 launch post (WebFetch summary, medium-high): "analyzes diffs, dependencies, and framework patterns", "references lint and test
  results", "runs simulated builds in a Vercel Sandbox", quote "Every suggestion from Vercel Agent is verified in context and tested in a Sandbox."

### A3. Investigations: mechanism (high; https://vercel.com/docs/agent/investigation, 2026-09-18, read in full)
- Trigger: anomaly alerts from Observability. Auto-investigates Medium and High severity only; Low does not trigger. Needs Observability
  Plus and Agent billing. Manual "Investigate" button; "Investigate Again" re-runs with fresh data. Analysis streams live in the alert page.
- Procedure as documented: "queries your logs and metrics around the time of the alert, looks for patterns that might explain the issue,
  checks for related errors or anomalies, and summarizes what it found." Chat adds: failed deployments, runtime errors, cost/perf issues.
- Cost varies with the volume of log and metric data it reads; same token rate as above.
- Unknown: the tool set (query languages, how logs are sampled/filtered to fit context), root-cause ranking, accuracy numbers.
- Example narrative (https://vercel.com/blog/vercel-agent, 2026-07-21): bad deploy 11pm, checkout 500s, agent traces errors to the deploy
  "that shipped four minutes earlier", recommends instant rollback; engineer approves; rollback; starts a fix PR; "alert to mitigated:
  less than three minutes" (a marketing example, not a measured benchmark).

### A4. Chat, permissions, identity (high; blog 2026-07-21 + https://vercel.com/docs/agent/chat/permissions, read in full)
- Agent runs as its own principal `vercel-agent`, not as the user. Read-only by default.
- Authorization table: reading Vercel data (projects, deployments, domains, logs, metrics, traffic, env vars) auto-approved; reads
  needing `read-write:*`/`use:*`/`manage:*` scopes, and any change to Vercel resources, need plan approval; GitHub writes (create/update/
  close PR) need NO plan approval but only when the user asked for a fix/PR or accepted an offer; local sandbox work "depends on the plan".
- Plan = discrete unit of work listing tasks and scopes. Approval applies only to listed targets/operations; a follow-up that changes the
  target gets a replacement plan; permission expires when the plan completes or is cancelled. Blog: approval mints "a short-lived
  capability for exactly the tasks it named"; every call must pass three checks (that capability, the token's scope, the team's existing
  permissions), "those checks live in the platform, so they hold no matter what the model does".
- Secrets: agent "must not repeat secrets in its response, even when it can read them"; refers to variable names. Env vars are readable
  without approval (so the model sees them: a prompt-injection surface worth asking about).
- Events logged in the team Activity Log; session and approval events name the user; the permission request is a system event.
- GitHub commits are created by the Vercel Agent GitHub App and GitHub-signed; it tries to add the user as co-author.
- Pricing of chat: 50 free messages per member per day in beta (shared with Slack), resets 00:00 UTC; approving a plan always incurs
  charges; a message that only proposes a plan still counts as a message (https://vercel.com/docs/agent/pricing).
- Blog's safety thesis ("anti-fragile infrastructure"): trust lives in the system, not the model: immutable deployments mean "a bad one is
  a rollback away". Roadmap line: "Soon, it will delegate to specialists on demand, like deep security review ... or design and UX review."

### A5. Security Review, Installation, Flag cleanup (high; docs/agent, pricing)
- Security Review runs per Git push (not per PR), so it covers direct and force pushes to production branch; cost scales with push frequency.
- Installation: analyses repo, installs deps, writes integration code, opens a PR. No charge for the agent work.
- Flag cleanup: opens a PR removing a flag; never merges or archives; run fails (no retry) if team lacks Pro/Enterprise, $1 agent credit, or enablement.

### A6. Vercel's own internal agents (first-hand, high)
- "What we learned building agents at Vercel" (https://vercel.com/blog/what-we-learned-building-agents-at-vercel, read in full; date on page not
  captured, search listing said Nov 2025): lead-processing agent (deep research -> qualification via `generateObject` -> email draft ->
  Slack human review -> send; one person does what 10 did) and anti-abuse agent (URL intake -> visual+text analysis -> recommended action ->
  engineer review; 59% less time to ticket closing). Both are linear pipelines ending in a human gate. Lessons: pick low-cognitive-load,
  high-repetition work; shadow the people; humans for judgment calls where false positives hurt.
- "Anyone can build agents, but it takes a platform to run them" (2026-02-09, Eric Dodds, Jeanne Grosser; WebFetch summary): d0 internal data
  agent built by one person at 20% time, "hundreds of questions per day"; support agent "87% of initial questions"; semantic layer = 5 layers of YAML.
  Ship 2026 recap (Oct 2026) updates: Vertex support agent automates 91% of tickets; d0 runs analyses in a sandbox and 45% of its questions come from other agents.
  (https://vercel.com/blog/vercel-ship-2026-recap, WebFetch summary). The 87% -> 91% figures are different dates, not a contradiction.
- Unknown: the internal architecture of Vertex (the support agent) and of the Vercel Agent loop; no engineer-authored deep dive found yet.

## B. Sandbox (high; https://vercel.com/docs/sandbox , /concepts, /pricing, /concepts/security, /concepts/credentials; last_updated 2026-09-22; read in full)
- Isolation: each sandbox = its own Firecracker microVM with a dedicated kernel (docs table vs Docker: shares host kernel, namespaces/cgroups;
  "container escapes are possible"). Sudo/root inside; Docker, VPN clients, FUSE can run. GA announced 2026-01-30
  (https://vercel.com/blog/vercel-sandbox-is-now-generally-available); Vercel's internal compute platform is code-named "Hive" "powered by Firecracker".
- Known residual risk, stated by Vercel: sandboxes on one host share hardware; cooperating workloads can build low-bandwidth covert timing
  channels; side-channel mitigations applied; a $1M public security challenge exists (security page).
- Lifecycle: `Sandbox.create()` boots Ubuntu 26.04 image, a custom OCI image from Vercel Container Registry, or a snapshot. Default region iad1.
  Session = one running VM instance; a sandbox spans many sessions. Persistent by default: on stop the filesystem is auto-snapshotted and
  resumes on the next SDK call; non-persistent discards. Default timeout 5 min, extend with `extendTimeout()`. Max session: Hobby 45 min,
  Pro/Enterprise 24 h (limit resets per session).
- Limits: vCPU max 4 (Hobby) / 8 (Pro) / 32 (Ent); memory 8 / 16 / 64 GB; 15 open ports; 64 GB NVMe; concurrent sandboxes 10 / 10,000 / 10,000;
  vCPU allocation rate-limited and ramping (Pro start 150 vCPU/min, +500/min per minute, cap 5,000); up to 4 Drives per run (persistent
  storage; Drives GA announced at Ship SF).
- Network: outbound HTTP allowed by default; exposed ports get a PUBLIC URL (be careful); per-sandbox firewall with network policy. Rules that
  modify requests (credential injection) terminate TLS using a CA unique to the sandbox, installed in the trust store; containers inside need the CA mounted.
- Credentials: a sandbox can request `aiGateway` or `npm` credentials; they "stay outside the sandbox": the firewall adds them to matching
  outgoing requests, so agent code can use but not read them. Default image ships Claude Code, Codex, Pi, OpenCode, `fx`; AI Gateway creds
  pre-wire them.
- Pricing (Pro/Ent): Active CPU $0.128/h, provisioned memory $0.0212/GB-h, creations $0.60/1M, snapshots $0.08/GB-month, Drives $0.05/GB-month.
  Active CPU bills only while code is busy, not while waiting on LLM calls. Worked example: 1 vCPU/2 GB all day idle (1% CPU) ~$1.05, busy $4.09.
  "AI code validation" 5 min, 2 vCPU, 4 GB = $0.0092. Hobby: creation paused after quota.
- SDKs: JS `@vercel/sandbox`, Python `vercel-sandbox` (`vercel.sandbox`), CLI `sandbox`. Auth: Vercel OIDC token (recommended) or access token.
- Competitor comparison pages exist (E2B, Modal gVisor, Cloudflare Sandbox, Fly Sprites, Daytona migration guide), all on vercel.com/kb: vendor-written.

## C. Workflow SDK / Workflow DevKit (high; https://vercel.com/docs/workflows/concepts, https://workflow-sdk.dev/docs/..., blog 2025-10-23; read in full)
- Open-source TypeScript "durable functions". `"use workflow"` marks a stateful orchestrator; `"use step"` a stateless unit with full Node access;
  `sleep()` pauses without compute; `defineHook`/`createHook`/`createWebhook` wait for external events (human approval).
- Mechanism: workflow function runs in a restricted sandboxed JS environment (no full Node.js; `Math.random`/`Date` fixed so replay is
  deterministic) and is RE-RUN from the top on each resume, with the event log supplying recorded step results. Steps run as their own
  invocations (blog: "compiles each step into an isolated API Route"); while a step runs the workflow is suspended and consumes nothing.
  Event-sourced: run/step/hook/wait entities derived from events (`run_created`, `step_started`, `step_completed`, `step_retrying`, `hook_received`...).
- Retries: default 3 retries on any error (`maxRetries` configurable; 5 means 6 attempts). `FatalError` skips retry; the retry-after error class (`{retryAfter}`)
  controls delay (e.g. 429). Steps are enqueued immediately after a failure by default. Steps are AT-LEAST-ONCE: side effects must be idempotent;
  each step has a stable `stepId` across retries to use as idempotency key (https://workflow-sdk.dev/docs/foundations/idempotency).
- Pass-by-value: step args are serialised; mutations inside a step are invisible to the workflow; return new data.
- Hooks: token reserved while active; a second workflow using the same token gets `hook_conflict`.
- Under the hood on Vercel: "Vercel Functions run the workflow function and Vercel Queues orchestrates the run"; pluggable "Worlds" (Local World
  writes `.workflow-data/`; Vercel World = durable storage + managed queue; Postgres reference world; community worlds).
- Unknown: step/event-log size limits, max run duration, per-step timeout (not on the pages read).
- Used by eve: every agent conversation is a durable workflow, approvals pause "indefinitely ... without consuming any compute".

## D. eve and the Agent Stack (high; https://vercel.com/blog/introducing-eve 2026-06-17 and https://vercel.com/blog/agent-stack 2026-06-20, read in full)
- eve: open-source agent framework (public beta in June). "An agent is a directory": `agent.ts` (model, via AI Gateway with fallbacks, compaction),
  `instructions.md` (system prompt prepended to every call), `tools/` (one typed TS file per tool, filename = tool name, zod schema),
  `skills/` (markdown with a `description` front-matter; "loaded only when the topic comes up"), `subagents/` (own context, instructions, sandbox),
  `channels/` (Slack, Discord, Teams, Telegram, Twilio, GitHub, Linear adapters; one channel can hand off to another), `schedules/` (cron),
  `connections/` (MCP server or OpenAPI; "the model never sees the connection's URL or credentials").
- Each agent has its own sandbox in a separate security context from the harness; Vercel Sandbox in production, Docker/microsandbox/just-bash locally.
- Approval = one field on the tool; agent pauses with no compute. Tracing: every run emits OpenTelemetry spans (`ai.eve.turn` > `ai.streamText` > `ai.toolCall`),
  shown in an "Agent Runs" tab in Observability, exportable to Braintrust, Arize, Datadog, etc. Evals: scored suites run with `eve eval` locally or in CI.
- Agent Stack (2026-06-20, Tom Occhino): AI SDK + AI Gateway (models), Workflow SDK + Sandbox (execution), Vercel Connect (short-lived task-scoped tokens;
  audit trail ties each action to the user it acted for) + Chat SDK (one agent on Slack/GitHub/Linear/WhatsApp/Discord) (connect), eve on top.
- This is the best public picture of how the Vercel Agent is likely built, but Vercel does NOT say the Vercel Agent is built on eve. Inference only.
- Foreman: an eve "software factory" template routing requests through intake, investigation, implementation and review stages
  (https://vercel.com/docs/sandbox , template link).

## E. Evals (high; https://vercel.com/blog/agent-evals 2026-11-16, George Fahmy and Yury Selivanov; read the first ~60% of the post as .md on 2026-12-15; the rest is task/verifier file layout and trace-analysis steps)
- Agentic testing pyramid by LLM calls: deterministic tests (0), one-turn evals (1), end-to-end (2+). Metrics: success rate, pass@k (can it at all),
  pass^k (reliably every time); efficiency (steps, time, cost) over successful trials only. Tooling: Harbor (open-source) on Vercel Sandbox
  with firewall rules and credential brokering, AI Gateway for budget, Drives/Blob for traces. Parallel reader agents plus a coordinator read failed traces.
- Lessons: include a "don't act" task; verifiers must check the agent actually investigated; protect seed data and verifier code (agents reward-hack);
  read traces because passes can be misleading; evals saturate, add harder tasks. Quote: "The request worked, so the logs in your Observability stack look fine."

## F. First-hand engineering posts about the agent (all high; read in full as .md on 2026-12-15)

### F1. "How Vercel Agent accesses production safely" (2026-10-23, Tom Dale; https://vercel.com/blog/how-vercel-agent-accesses-production-safely)
The best single source on the team's design thinking. Mechanisms:
- Agent first investigates read-only, then PROPOSES A PLAN: Intent (user outcome) -> Work (tasks) -> Access (scopes) -> Enforcement (credentials + API checks).
  Plan-per-scope example: "Investigate the failure" needs `read:deployment`; "Redeploy last known-good build" needs `read-write:deployment`.
- Read-only baseline = every registered scope starting with `read:`. A plan requesting anything beyond baseline (or an external action such as opening a GitHub PR)
  waits for approval AS A WHOLE, including its read tasks. Short lookups run without a plan; longer investigations get a read-only plan so progress is visible.
- Agent runs as a Vercel App the user authorizes; the Vercel OAuth service exchanges that for shorter-lived scoped tokens; Vercel APIs check the token per request.
  Approving cannot grant more than the user already has. The model is told (prompt) when to propose a plan, but enforcement is NOT the prompt: "If it attempts an
  operation outside the token's permissions, Vercel APIs reject the request, even if the model considers the action necessary."
- Subtle point they admit: scope granularity is coarser than the plan text. "Naming deployment X in a plan does not, by itself, restrict the token to that deployment."
- Runtime (the coordinator of the agent's execution) re-loads the plan and checks it is ACTIVE before choosing the credential, so a stopped plan fails even if the token has
  time left; approve-vs-stop race handled by only moving waiting->active if status has not changed.
- Plans and tokens share one scope registry (they first kept a separate list that drifted). Registry loaded into an in-memory catalog at session setup; plan validation rejects unknown
  or malformed scope names with the valid ones so the model self-corrects, "instead of a fallback to broader access". Cached catalog = latency/dependency trade-off, can be stale.
- GitHub PR access is scoped to owner+repo: approval for `acme/storefront` does not cover `acme/payments`.
- Open problems they name: model picks scopes with incomplete information (too little -> blocked; too much -> over-grant); distinguishing missing scope vs wrong resource vs
  should-stay-blocked on denial; read-only baseline can still leak sensitive config; the agent "can make a wrong decision or encounter malicious instructions in content it
  reads, such as build logs" (prompt injection via logs acknowledged). Defence in depth: sandbox isolation, network policy, secret handling, rate limits, audit logs.
- Related post cited: "security boundaries in agentic architectures" (separate agent, credentials and generated code). NOT yet read.

### F2. "We removed 80% of our agent's tools" (2025-12-22, Andrew Qu; d0 text-to-SQL agent; https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools)
- v1: ~17 specialised tools (GetEntityJoins, LoadCatalog, SearchSchema, GenerateAnalysisPlan, SyntaxValidator, JoinPathFinder, ...), heavy prompt engineering, hand-coded retrieval.
- v2: ONE bash-style tool in a Vercel Sandbox over the Cube semantic layer stored as YAML/Markdown/JSON files + ExecuteSQL; model greps/cats files. Benchmark of 5 queries:
  time 274.8 s -> 77.4 s (3.5x), success 4/5 -> 5/5, tokens ~102k -> ~61k (-37%), steps ~12 -> ~7. Old worst case: 724 s, 100 steps, 145,463 tokens, failed.
- Caveats Vercel states: works only because the semantic layer was already good documentation; n = 5 queries (tiny sample: do not quote as a general result); Opus 4.5.
- Lessons to be able to argue either side: "addition by subtraction", "build for the model you'll have in six months" vs risk (unbounded bash needs a sandbox).

### F3. Durable harnesses (2026-10-19, Pranay Prakash, Eric Dodds; https://vercel.com/blog/making-every-harness-durable)
- Problem: harnesses (Claude Code, Codex, OpenCode, Pi) hold the session in process memory; a function timeout or dropped connection loses the turn and repeats finished work.
- `durable-harness`: before each model or tool call it writes an INTENT to a durable log (a Workflow "World"), after it writes the OUTCOME; the turn is backstopped by a queue message so if
  the function dies the queue hands the turn to a new function that reads the log. Completed calls never re-run (no double token bill). Interrupted tools marked `replay: 'safe'` re-run; any
  other tool is returned to the model as "possibly run" and the model decides whether to check. Harness session files (Claude Code transcript, Codex rollout) are mirrored into the log.
- Side remark: not every agent task needs a sandbox; DB queries/API calls can run in functions so credentials never enter the sandbox.

### F4. Workflow SDK 5 (2026-11-12, https://vercel.com/blog/workflow-sdk-5)
- Scale claim: "More than 4 billion steps and 700 million runs"; two usage patterns: automation (ETL, orders) and agents/harnesses.
- End-to-end encryption of every payload (step inputs/outputs, hook payloads, streams) with AES-256-GCM, unique key per run; backend (even Vercel) stores ciphertext and sees only step
  names, ids, timestamps, statuses; key per run derived from a deployment-scoped key; `npx workflow inspect run <id> --decrypt` decrypts locally and is audit-logged.
  (Reading beyond this point of the post, e.g. performance numbers, not done.)

### F5. Run SDK (2026-08-25, https://vercel.com/blog/introducing-run)
- Executes agent-written JS/TS in a fresh QuickJS context in a worker thread with no Node or network access; the app exposes narrow `hostFunctions`; execution can be interrupted for
  auth or human approval and resumes "without repeating completed work". An alternative to microVMs for "code mode" style tool orchestration. Unknown: perf and limits (not read).

### F6. Sandbox network boundary and security (2026-08-11 Brandon Tuttle; 2026-10-14 Andy Riancho)
- Thesis: "Isolation without egress control contains the process, not its consequences." Prompt injection in an issue/log/dependency can make generated code upload data without escaping
  the VM. Bypass classes: leftover DNS resolver, empty allowlist that fails open, hostname parsed differently by policy engine vs proxy, trusted package service used as relay.
  Wanted policy model: open / fully isolated / granular default-deny with domain rules + CIDR rules; install deps in trusted setup then remove registry access; authenticate API calls without
  placing the key in the sandbox (brokering). (https://vercel.com/blog/a-sandbox-without-a-network-boundary-is-only-half-a-sandbox)
- $1M challenge results: 1,285 reports in two weeks, $242,000 paid, one Linux kernel zero-day (crafted packets from inside the microVM could leak host memory, crash or run code on the host;
  demonstrated against production sandboxes); no reports showed customer data accessed. Trail of Bits reviewed source/architecture. (https://vercel.com/blog/findings-from-the-1-million-dollar-vercel-sandbox-challenge)

### F7. Security Review (2026-11-02; https://vercel.com/blog/vercel-security-review)
- Triggered per GitHub push; reviews only the DIFF against a base (for deployments: the branch's previous deployment) so it finishes "in seconds". Agent reads diff + surrounding code, "traces how the
  changed code can be reached, checks for existing protections, and rechecks each finding before reporting it" (a verify-before-report step). Team policies written in plain language
  (`vercel security policy`). Findings de-duplicated against previous ones, tied to the deployment where they first appeared, marked "no longer detected" when absent in a later review.

### F8. Investigations launch (2025-10-31; https://vercel.com/blog/vercel-agent-can-now-run-ai-investigations)
- Anomaly alerts need no config for Observability Plus teams (spikes in billable metrics such as function duration or fast data transfer, rises in 5xx). Stated inputs of the analysis:
  correlation (other metrics, deployment just completed, traffic shift), historical context (seen before? how resolved?), dependency mapping, change attribution (code/config changes before the anomaly).
  Also assesses severity and notes if the issue already self-resolved. $100 free credit for new Agent users (2025). No eval numbers published.

### F9. Evals post (2026-11-16) and eve 1.0 (2026-11-17)
- eve 1.0 GA 2026-11-17: "230+ releases" since June preview, multiplayer sessions (approvals directed to the right person), agent-to-agent calls; "software factory" example: Rillet
  (requests -> specs -> tests -> PRs for human review; "tripled its shipping rate in three months" per Vercel). Mitchell Hashimoto quoted using eve + Vercel workflows.
- Evals: see section E.

### F10. Fluid compute, Hive, AI Gateway (high)
- Fluid compute doc (https://vercel.com/docs/fluid-compute): many invocations share one function instance (Node.js and Python), `waitUntil` for background work, bytecode caching (prod only),
  AZ then region failover, error isolation (an uncaught exception lets in-flight requests finish before the process stops). DIFFERENT isolation from Sandbox: functions share a process,
  sandboxes get a microVM each. Default for new projects since 2025-04-23. Functions limits: 4 GB/2 vCPU max, duration default 300 s, max 800 s (1800 s beta) on Pro/Ent; request body 4.5 MB
  (20 MiB beta); bundle 250 MB (500 MB Python); billed on active CPU + provisioned memory (https://vercel.com/docs/functions/limitations).
- 2026-09-01 "Compute that takes any shape": one system "Fluid" = Hive (hardware control plane that provisions isolated machines, usually warm) + Fluid images (user images -> VHS
  "Vercel Hive Snapshot" boot format) + Drives (storage detached from machine). Claimed "over 15 million builds a day, 25 million sandboxes a week, and a trillion requests a month" (marketing numbers).
- AI Gateway on Fluid (2025-11-06): first month ~16,000 runtime hours of which only ~1,200 CPU work, ~14,800 waiting on providers: pay CPU rates <8% of runtime. Gateway authenticates via OIDC
  (Vercel) or API keys, checks quotas in in-region Redis, streams back. It is itself a normal Vercel project (Next.js).
- AI Gateway doc: hosted API `https://ai-gateway.vercel.sh`, OpenAI Chat/Responses and Anthropic Messages compatible, AI SDK strings like `anthropic/claude-sonnet-5.5`; routes with provider order and model
  fallbacks, logs every routing attempt, budgets per team/project/key/member (exceeded -> HTTP 402 including BYOK), `caching: 'auto'` prompt caching, BYOK, ZDR (Audited ZDR 2026-11-23), no markup on tokens.
  Python works through OpenAI/Anthropic SDKs, "AI SDK for Python", LangChain, LiteLLM, Pydantic AI.

### F11. AI SDK (high; https://ai-sdk.dev docs read as .md, 2026-12-15)
- Agent = "LLMs that use tools in a loop". `ToolLoopAgent`: loop ends when finish reason is not tool-calls, a tool has no `execute`, a tool call needs approval, or a stop condition is met;
  default `stopWhen: isStepCount(20)` ("safety measure ... runaway loops"); `hasToolCall(...)`, `isLoopFinished()`; result `stoppedBy` tells which. `prepareStep` runs before each step to swap model,
  `activeTools`, prune/compact messages (`pruneMessages`, example threshold 100,000 tokens). `runtimeContext`/`toolsContext` carry server-side state and per-tool secrets out of the prompt.
- `toolApproval` rules: `not-applicable | approved | denied | user-approval`. Strict tool mode optional (`strict: true`, provider-dependent). Subagents: separate context window, parent receives a summary
  (docs: use when exploring many tokens or parallelising; avoid when simple, since they add latency and complexity). `WorkflowAgent` (`@ai-sdk/workflow`, needs `workflow@5`): the same loop inside a
  durable workflow, each tool execution a durable step, approvals survive suspension; `stream()` is the primary API and has NO default step limit (`generate()` keeps 20).
- UI: `useChat` hook from `@ai-sdk/react` streams messages with `DefaultChatTransport({api})`; manages messages/status/error. AI SDK 7 announced at Ship Berlin (harness layer, >16M weekly downloads: Vercel's number).
- AI SDK "experimental sandbox" parameter lets tools delegate command execution to a sandbox; docs warn passing it does not sandbox the tool itself.
- MCP: `@ai-sdk/mcp` `createMCPClient` turns an MCP server's tools into SDK tools; `mcp-handler` builds servers on Next.js. "Second wave of MCP" post (2025-09-09): wrap whole user intents
  ("deploy project end-to-end") in one tool rather than mirroring API endpoints, because LLMs rediscover tools each conversation and lack state between calls.

### F12. Skills (high; https://vercel.com/blog/state-of-agent-skills 2026-09-25; eve blog; docs)
- Skills = reusable instructions for a job, "as simple as a file written in ordinary language". skills.sh registry launched January 2026 (Vercel), `npx skills add <pkg>`; 1 million skills and
  ~280 million installs in seven months (Vercel's own figures; install count is the only quality signal today, concentration: 375 skills = 62% of installs). Anthropic introduced Agent Skills Oct 2025.
- Vercel's own use: eve skills = markdown with a `description` that tells the model when to load; "loaded only when the topic comes up" (progressive disclosure). Vercel docs ship skills
  (`sandbox`, `offload-to-sandbox`) and a `vercel-plugin`. The JD's "dynamic skill injection ... without a redeploy" is the team's own infrastructure; NO public write-up of it found. Unknown.
- Report's forward claim: skill value moves to company-specific judgment; effectiveness to be measured with tests/benchmarks, not installs.

### F13. Security boundaries in agentic architectures (2026-02-24, Malte Ubl (CTO) and Harpreet Arora; https://vercel.com/blog/security-boundaries-in-agentic-architectures; high; read in full)
- Four actors: agent (LLM runtime, subject to prompt injection), agent secrets, generated code execution, filesystem/environment. Architectures from worst to best: (1) zero boundaries (default);
  (2) secret-injection proxy only (stops exfiltration of secrets but not misuse at runtime); (3) agent + generated code in one shared sandbox (protects the environment, not the agent from its own code);
  (4) agent harness and generated code on SEPARATE compute/security contexts; (5) separation plus secret injection (recommended). Injected headers overwrite headers set by sandbox code
  (prevents credential substitution). Tools should be narrow: a support agent gets a tool scoped to one customer, not a tool taking a customer-id parameter ("subject to prompt injection").
- Compute profile argument: harness mostly waits on the LLM (Fluid active-CPU billing suits it); generated code is short-lived, untrusted (microVM suits it). Worked prompt-injection example: instructions hidden in a log line.

## G. Business (mixed confidence; each line has its source)
- Positioning: about page https://vercel.com/about.md (2026-12-15, high): "Vercel is agentic infrastructure for every app and agent. We're the platform where humans and agents build software together."
  Three claims: for coding agents, to ship agents, automated by agents. JD (2026-12-14): "the agentic infrastructure company, freeing people and agents to ship what's next".
  Earlier framing: Series F post 2025-09-30 "AI Cloud" (https://vercel.com/blog/series-f, WebFetch summary). So the label moved from "Frontend Cloud" (pre-2024, not sourced here) to "AI Cloud" (Sept-Oct 2025)
  to "agentic infrastructure" (by the June 2026 Ship press release; exact first use not found). Treat dates as approximate.
- Funding: Series F $300M at $9.3B post-money, 2025-09-30, co-led by Accel and GIC, plus ~$300M tender offer (Series F post; Business Wire https://www.businesswire.com/news/home/20250930898216/en, listed in search, not opened).
  Series E May 2024 at $3.25B and total raised ~ $863M: Sacra (medium; https://sacra.com/c/vercel/). No priced round after Series F found; a "$350M Series G" claim on a low-quality aggregator is unverified: ignore.
- Revenue: Vercel does not publish. Sacra (medium, estimates) $305M ARR end-2025, $340M Feb 2026 (search result), ~$700M annualised Nov 2026 (page); third-party profiles quote $500M July / ~$600M Oct (unconfirmed). Use "roughly $0.5-0.7B run-rate, estimated" only.
- Pricing model (Vercel docs, high): Pro $20/month per seat (Sacra) with $20 monthly usage credit (sandbox pricing page); usage-based metering: active CPU time, provisioned memory, invocations, bandwidth.
  Agent work = pass-through model cost + $0.25/M tokens. AI Gateway: no token markup. Sandbox: active CPU, memory, creations, snapshots.
- Customers named by Vercel: JD: OpenAI, PayPal, Ramp, Supreme. Series F post: Grok, Claude, Cursor use Next.js. Case studies 2026: Rillet, Rogo, Klaviyo (356 internal apps in two weeks), Delphi (Python backend, ships 100x/day),
  Tailscale (model router on AI Gateway), Mercor, Ora. Sacra adds Under Armour, Perplexity; claims "over 30% of weekly deployments are initiated by coding agents" (medium; a Vercel exec cited ~30% of deployed apps agent-generated per one secondary report: same ballpark).
- Headcount: not published. TrueUp/aggregator "about 700" seen only in a search snippet (low; page fetch redirected, not read). Unknown.
- Layoffs: none found. Sources searched: web search for "Vercel layoffs 2026" returned only a Blind speculation post and an aggregator snippet with an implausible "75% of engineering" headline (ignore).
  A TrueUp snippet says "no known layoffs". Absence of evidence only.
- Acquisitions: NuxtLabs (2025-07-08, https://vercel.com/blog/nuxtlabs-joins-vercel); Better Auth (2026-07-07, Guillermo Rauch's post, high: "agent identity" is a stated motivation; library has 4.7M+ weekly npm downloads);
  Stakpak (mid-July 2026; secondary only (Dealroom, Pulse 2.0, Fundz, UsagePricing): open-source agent harness + production DevOps agent + agentic security; founder named George Fahmy in coverage).
  INFERENCE: the Nov 2026 "agent-evals" post lists authors George Fahmy and Yury Selivanov: probably the same person now at Vercel; unverified. Traces (Nov 2026) from one aggregator only (Fundz): unverified.
- Leadership posts (Vercel blog titles in https://vercel.com/blog/sitemap.md): Nick Bogaty Chief Revenue Officer (2026-01-13); Talha Tariq CTO of Security (2025-10-15); David Totten Global Field Engineering (2025-10-27);
  Jeanne Grosser COO and Tom Occhino CPO and Malte Ubl CTO speak at Ship 2026. CEO Guillermo Rauch.
- Ship 2026 (recap 2026-10-15, WebFetch summary of https://vercel.com/blog/vercel-ship-2026-recap): SF: Python on Vercel GA (FastAPI/Flask/Django on CPython with uv and pyproject, Vercel Services), Vercel Daemons (public beta;
  long-running workers incl. Celery/Dramatiq/Temporal workers), Vercel Drives GA for Sandbox, eve updates, Vercel Connect GA (1,000+ connectors; MCP events beta; enterprise-managed authorization beta), AI Gateway budgets / US-only inference / ZDR,
  Token Pass, Bring Your Own Cloud on AWS GA. London: Connect preview, Vercel Passport. Berlin: AI SDK 7. New York: Shopify Hydrogen rebuild. Showcases: d0 (45% of questions from other agents), Vertex support agent 91% of tickets.
  Business Wire release 2026-06-17 lists Vercel Services, Agent Stack, eve, Vercel Agent, Vercel for Enterprise Apps and Agents (via search result; the Business Wire page returned HTTP 403 to WebFetch).
- Next.js: 16 released 2025-10-21 (Turbopack default, Cache Components); latest seen 16.4 (nextjs.org/blog/next-16-4, search result only). v0: >4M users Feb 2026 (Sacra, medium).
- NYC office / hybrid: JD says 3 in-office days per week in New York City. Office details beyond that: unknown.

## H. Culture and values
- No official values page was reachable: https://vercel.com/values and /careers returned the logged-in dashboard shell (no content) via curl; the about page has no values list. Not found; do not claim "Vercel's values are ...".
- Evidence available: the JD's own wording ("we hire for how quickly you learn"; "build a good one without a designer"); Built In culture page (medium-low, via search snippet only: focus, craft, ship fast, quality over quantity quote from Rauch);
  Glassdoor snippets: demanding, perfectionist, in-office culture centred on San Francisco, no 401(k) match (anonymous, low). Vercel's own posts show the dogfooding pattern: Vercel builds agents on its own platform
  (d0, lead agent, Community Guardian, support agent Vertex) and publishes them as blog posts; this is how the team talks.
- Interview-loop material belongs to Section B (the reports agent).

## I. Competitors and context (primary where noted; read 2026-12-15)
- Datadog Bits AI SRE (high, first-hand; https://www.datadoghq.com/blog/building-bits-ai-sre.md, 2026-01-12): hypothesis loop (form hypothesis -> validate with targeted queries -> recurse into sub-hypotheses); validates or rejects each hypothesis (the post names no third, inconclusive state; re-checked 2026-12-15);
  early version issued 12 tool calls and summarised them in one prompt, so token count grew linearly and a misleading signal outweighed the true cause: lesson = focus on causal relationships per hypothesis, not one big summarisation.
  Benchmark: real labelled incidents, archived telemetry replayed to the agent, an LLM judge scoring conclusions against ground truth, aligned with human judgments. Claim "up to 95%" time-to-resolution (vendor).
- Resolve AI (high, first-hand; https://resolve.ai/blog/Failures-That-Led-to-2x-Agent-Accuracy-Improvement, 2026-06-26; read in full): three architectures: scripted workflow DAG (early 2024; misses tail incidents) -> single agent + knowledge graph
  (mid 2025; failures: context saturation, one reasoning process confirming its own theory, no organisational learning) -> multi-agent: Investigators (parallel hypotheses, each with a slice of evidence), Verifiers (adversarial check of conclusions),
  Communicators. "2x" root-cause quality is on an internal benchmark. Remark: "runbooks are always about 50 percent accurate"; confident wrong answers cost more in production than in coding.
- Cleric: only secondary sources (ZenML, LangChain customer story, WorkOS, Better Stack): knowledge graph of the environment, parallel hypotheses against logs/metrics/infra, confidence scores in Slack, learns from feedback. No Cleric engineering post read. Medium-low.
- Cursor Bugbot (high; https://cursor.com/blog/building-bugbot, read in full): launch flow = 8 parallel passes with randomised diff order -> bucket similar bugs -> majority vote -> merge -> category filter -> validator model -> dedupe against previous runs.
  Metric "resolution rate" (LLM judges at merge time whether the author fixed each flagged bug); 40 experiments took it from 52% to over 70% and bugs flagged per run 0.4 -> 0.7; BugBench offline benchmark; the biggest gain came from a
  fully agentic design (model calls tools, decides where to dig) and prompts that went from restraining to encouraging; >2M PRs/month. Later: learned rules (~78% resolution reported on cursor.com/blog/bugbot-learning, search snippet only).
- CodeRabbit (high, first-hand but marketing; https://www.coderabbit.ai/blog/context-engineering-ai-code-reviews, read in full): clone repo into a sandbox, per-review code graph, issue/PR history, 40+ linters/SAST, web query for fresh docs,
  and "verification scripts" generated in the sandbox to filter low-value comments; claims a 1:1 ratio of code to context in the prompt.
- Greptile (low-medium; vendor comparison pages via search): persistent call graph, follows hops from changed lines; vendor benchmarks conflict (82% vs 44-58% for others), not independent.
- Netlify Agent Runners and Cloudflare Agents SDK (medium-low; changelog and third-party summaries only): Cloudflare agents = Durable Objects (persistent identity, SQL storage, schedules) at the edge; Netlify Agent Runners run prompts against a live project and deploy from the dashboard.
  Vercel's own comparison pages exist for Sandbox (vs Cloudflare Sandbox, E2B, Modal gVisor, Fly Sprites) and AI Gateway (vs OpenRouter, Netlify, Datadog) and are vendor-written. Not read in full.
- What Vercel claims is different (its own words): the agent is built INTO the platform that deploys and runs the app ("first responder", blog 2026-07-21); has first-party deployment, log, metric context; verified in Sandbox using the project's real build/tests;
  least-privilege plan-based permissions; immutable deployments make a bad change "a rollback away". Independent validation of these claims: none found.

## J. What I could not reach or did not read in full (recorded paths)
- Business Wire press release 2026-06-17: WebFetch HTTP 403. Content taken from Vercel's recap and eve/agent-stack posts instead.
- Glassdoor, Blind, TrueUp: only search snippets (Blind thread fetched: nothing relevant).
- vercel.com/values, /careers, /careers/life-at-vercel: dashboard HTML shell, no values text.
- https://vercel.com/blog/introducing-skills: 404 as .md; skills facts from state-of-agent-skills and docs instead.
- Not read in full (listed as sources, not cited for detail): agent-evals post past the sfbeans worked example, Workflow SDK 5 performance section, Run SDK limits, Greptile/Cleric first-party material, Vercel Ship NYC session pages,
  Observability Plus/anomaly alert thresholds, Vercel Connect docs, Vercel Services / Daemons docs, AI SDK 7 announcement post, Vercel Drives post details.
- Not found anywhere: how many engineers are on the Vercel Agent team; model(s) used by Vercel Agent; investigation tool schema; eval results for Vercel Agent; the dynamic skill-injection design; Vertex architecture.

## K. Second pass (2026-12-15): gaps closed under the "read in full" bar
All pages below were fetched as raw markdown with curl on 2026-12-15 (no web searches used in this pass) and read; where I read only part, the entry says so. Confidence high (Vercel docs/blog).

### K1. "Build knowledge agents without embeddings" (2026-03-19, Ben Sabic; https://vercel.com/blog/build-knowledge-agents-without-embeddings)
- Claim: replace vector DB + chunking + embedding model with a filesystem and a `bash` tool. Their sales-call summarisation agent went "~$1.00 to ~$0.25 per call" with better output (first-party, no eval method given).
- Mechanism (Knowledge Agent Template): sources stored in Postgres -> synced to a snapshot repository by a Vercel Workflow -> at question time a Vercel Sandbox loads the snapshot -> agent has `bash` and `bash_batch` tools (`grep`, `find`, `cat`) -> answer with optional references. A complexity router sends easy questions to cheap models and hard ones to strong models (via AI Gateway). An admin agent debugs the agent with tools `query_stats`, `query_errors`, `run_sql`, `chart`.
- Failure mode they name for embeddings: "the agent confidently returns the wrong chunk, and you can't trace the path from question to answer" (silent, hard to tune: chunk boundary vs embedding model vs threshold). For filesystem search the trace shows the exact commands.
- What they do NOT say: when files are too many or too unstructured for grep (scale limits), recall on paraphrased questions, latency of loading a snapshot into a sandbox. Unknown. Counterpoint to prepare: grep needs the right keywords; semantic search still wins on synonym-heavy corpora; logs (high volume) are queried through log/metric APIs, not files.

### K2. AI SDK 7 (2026-06-25, https://vercel.com/blog/ai-sdk-7, read headings + Develop/Run sections; telemetry, realtime and video sections only skimmed) and AI SDK 7.1 (2026-12-03, listed, not read)
- Five areas: develop (reasoning option mapped to each provider's native setting, typed tool context, typed runtime context, `uploadFile` and `uploadSkill` so large files or skills are uploaded once and referenced by provider reference object, MCP Apps rendered in sandboxed iframes, a terminal UI), run (tool approvals, `WorkflowAgent`, timeouts, experimental sandbox), harness integration (`HarnessAgent` for Codex, Claude Code, Deep Agents, OpenCode, Pi), observe (telemetry, Node.js tracing channel, lifecycle events, performance statistics), beyond text (realtime voice, video).
- Tool context fixes a real security problem: values the LLM must not generate (API keys) are passed per tool via `contextSchema`, "limited to the tool to prevent 3rd-party tools from accessing context they do not need". Runtime context is typed shared state readable in `prepareStep` and approval functions.
- Timeouts: total, per-step, per-chunk and per-tool limits; abort raises `TimeoutError`, reason propagates through stream and UI protocols. Why it matters: "a provider can open a stream and stop sending chunks, a tool can hang, or a multi-step run can exceed its total budget."
- `WorkflowAgent` details: invalid tool calls are preserved without executing; approvals survive suspension; `stream()` is the primary API (see F11).
- Python: the AI SDK is TypeScript. Python reaches AI Gateway through OpenAI/Anthropic SDKs, LiteLLM, LangChain, Pydantic AI, and an "AI SDK for Python" page in the Gateway docs (listed, not read).

### K3. Workflow limits on Vercel (https://vercel.com/docs/workflows/pricing, https://vercel.com/docs/workflows/retention, https://vercel.com/docs/limits)
- Event log: every state transition is an event; a normal step = 3 events (`step_created`, `step_started`, `step_completed`) plus `step_retrying` per retry. Events per run: 25,000 on the default Node.js runtime; "unlimited" with the opt-in QuickJS runtime (`WORKFLOW_VM=quickjs`, workflow 5.2.3+, workflow code runs in a QuickJS VM compiled to WebAssembly with snapshotting so resume cost stays flat). Replay slows beyond ~2,000 events or 1 GB per run on the default runtime (docs advice: child workflows, batch items per step).
- Event creations per run: 200 per second (shared by all parallel branches); hook creations 200 per second per project and environment; hook token max 255 bytes; payload max 50 MB per run/step/hook input or output; total entity storage per run 2 GB; stream chunk max 10 MB, 1,000 chunks per second per stream; 64 attributes per run.
- Reaching the cap on the default runtime fails the run with `MAX_EVENTS_EXCEEDED` and it does not resume by itself; above ~2,000 events or 1 GB replay slows, and the docs say to split work into child workflows (https://vercel.com/docs/workflows/pricing, read 2026-12-15, high).
- Max workflow REPLAY duration 240 s: if one orchestration attempt (re-running the workflow function from the top) takes longer because of memory pressure, many events or heavy code in the workflow function, the run may be aborted. This is the failure mode for a long agent loop with a huge history: it is the replay, not the run, that is bounded. Maximum run duration and `sleep` duration: no limit. Individual step runtime = Vercel Functions limit (K6).
- Rate limit: requests to the Workflows backend 50,000 / 500,000 / 2,500,000 per minute (Hobby / Pro / Enterprise); over-limit calls retry with backoff, so the effect is slowdown not failure; a rate-limited write that records a step result is retried so the step does not re-run or burn a retry.
- Cost: $0.02 per 1,000 events, $0.50 per GB written, $0.50 per GB-month retained (Pro on-demand), plus Functions and Queues charges. Retention of payloads after a run finishes: Hobby 1 day (kept up to 66 days); other plans' rows not captured.
- Dynamic workflows (experimental): source up to 128 KiB, run execution context 2,048 bytes of JSON (about 30 step aliases): relevant to "load new capabilities at runtime without redeploy" but it is only an SDK feature; whether the Agent uses it is unknown.
- Queues: Vercel Queues give durable topics, at-least-once delivery, retries, visibility timeouts, idempotent publish keys (https://vercel.com/docs/queues; limits page not read).

### K4. Run SDK (https://github.com/vercel-labs/run README and https://vercel.com/blog/introducing-run, 2026-08-25)
- Labs experiment (Apache-2.0). Executes untrusted JS/TS in a QuickJS sandbox, fresh context per invocation in a separate OS process, no Node/filesystem/network; the app exposes `hostFunctions` (e.g. `orders.refund(id)` rather than a generic request function, so authority is checkable). Host functions can interrupt for approval or auth; on resume the program is replayed and completed host calls use recorded results (same replay idea as Workflow).
- Limits: `createRunner({limits:{timeoutMs, memoryLimitBytes,...}})`, the blog example uses 10 s and 32 MiB; result size and concurrency are capped; defaults cover the QuickJS heap and values crossing the boundary. Hardening: Linux needs Bubblewrap + seccomp-bpf, macOS Seatbelt, Windows AppContainer; fails closed. README: "Do not treat process-level containment as equivalent to VM-level isolation for hostile multi-tenancy"; use Vercel Sandbox when you need an OS, package install or VM isolation.
- Powers "code mode" in the AI SDK: model writes a program that calls several tools and combines results locally, so intermediate data never enters the context window. Trade-off: model must write correct code; debugging is harder than a single tool call. Failure modes not documented.

### K5. Daemons and Services (https://vercel.com/docs/daemons, /docs/daemons/limits, https://vercel.com/docs/services; read daemons in full, services first half)
- Daemons (public beta, all plans): container image (Dockerfile/Containerfile, built into Vercel Container Registry as `daemon.<name>`) run continuously on Fluid; Vercel keeps N instances per region, restarts on exit/crash or failed `livenessProbe` (an HTTP GET you must serve yourself; without a server the probe restarts the worker forever), SIGTERM then 30 s grace by default (up to 3,600 s). Production only (no previews); no inbound traffic; no autoscaling (set counts or override). Limits: 100 instances per region per daemon, 100 daemons per project, 1 to 8 GiB memory (1/1/2/4 vCPU), linux/amd64 only; Pro quota 16 vCPU and 32 GiB running at once. Logs go to runtime logs. Use for queue consumers (Celery, BullMQ, SQS pollers) that do not fit request-scoped Functions.
- Services (beta): several independently built backends/frontends in one project and one deployment (e.g. Next.js at `/` + FastAPI at `/backend`), routed by rewrites, internal unless exposed. Python on Vercel GA (Ship SF). Limits not read.

### K6. Functions limits correction (https://vercel.com/docs/limits and /docs/functions/limitations)
- CORRECT: maximum duration on Pro and Enterprise is 800 s, and up to 1800 s (30 min) in beta (needs eligible runtime versions); Hobby 300 s default and max. COMPANY_BRIEF previously said 800 s only. Edge runtime must start responding within 25 s and may stream up to 300 s. Default memory 2 GB/1 vCPU, max 4 GB/2 vCPU.
- Design consequence for an agent: a single request-bound function cannot hold a long investigation; that is the reason to run steps in Workflow (each step bounded by this limit, workflow itself unbounded).

### K7. The web-app lifecycle an investigation agent must reason about (all high; docs read 2026-12-15)
Format: stage -> mechanism -> what goes wrong -> how it shows up.

**Build pipeline** (https://vercel.com/docs/builds , /docs/deployments/troubleshoot-a-build , /docs/builds/managing-builds)
- Mechanism: push (or CLI, dashboard, deploy hook, REST) -> Vercel clones (shallow, `--depth=10`) into an isolated build container -> restores the build cache -> Install Command -> Build Command -> output uploaded to the CDN; Functions packaged; a unique deployment URL created; production domains assigned if it is the production branch. Newer commits on the same branch skip older queued builds. Monorepos can skip unaffected projects. Build machines: Basic 2 vCPU/8 GB (Hobby); Pro/Ent Standard 4/8, Enhanced 8/16, Turbo 30/60 (Elastic default for paid). Hard limit: 45 minutes build step on every plan.
- Build cache key = team + project + framework preset + root directory + Node version + package manager + git branch; a new branch starts from the last production cache; retained one month; you cannot choose files to cache; `.vercel/output` never cached. So a changed Node version or root directory = cold cache = slower build.
- Failure classes and signals: (1) `Module not found` from case-sensitive Linux filesystem (macOS imports `./header` fine); (2) `devDependencies` missing when `NODE_ENV=production` with npm/pnpm 9/Yarn 1; (3) OOM: build killed with `SIGKILL`, system report in build log (set `VERCEL_BUILD_SYSTEM_REPORT=1` for every build), Node heap fix `NODE_OPTIONS=--max-old-space-size`; (4) "Build step did not complete within the maximum of 45 minutes", often SSG of thousands of pages, stalled API calls, tests in the build (fix: ISR, CI); (5) build "hangs after succeeding" because an open handle (timer, DB connection) keeps Node alive until exit code; (6) invalid `vercel.json`, Ignored Build Step, non-team-member commit author, or Marketplace integration provisioning failure => the deployment fails BEFORE build, so there are no build logs (dashboard shows an overlay / "Provisioning Integrations" step); (7) lockfile platform errors (Ruby); (8) config errors listed at /docs/errors/error-list (missing build script, conflicting configs, Functions >250 MB, oversized ISR page, malicious package detected).
- Observability for builds: Observability > Build Diagnostics (resource and step duration, compare to a good deployment); build logs redact secret env vars of 32+ chars and always `VERCEL_OIDC_TOKEN` and `VERCEL_AUTOMATION_BYPASS_SECRET`.
- Agent implication: the Vercel Agent's "fix failing builds" duty = read build log tail (last "Error" is often not the cause: look above `exited with 1`), compare with last good deployment, change one config, test in a sandbox. Log content is untrusted input (prompt injection, see F1).

**Deployments, environments, rollback** (https://vercel.com/docs/deployments , /environments , /instant-rollback , /promoting-a-deployment)
- Every build makes a new deployment with its own URL; Preview (non-production branches, branch URL always points to latest on that branch), Production (production branch, production domains), custom environments (Pro/Ent) with their own variables and branch tracking; `vercel deploy --prod`; staged production (auto-assignment of domains off, promote later without rebuild). Vercel's marketing term "immutable deployments" is in the 2026-07-21 post; I did not find the word in these docs pages, so treat "immutable" as Vercel's claim, consistent with rollback being a pointer swap.
- Instant Rollback = re-point production domains at an earlier deployment that served production; no rebuild; Hobby only the previous one, Pro/Ent any previously aliased. Gotchas stated: environment variable changes made since are NOT applied (you get the old build and its old config); external databases/APIs may have moved on; custom aliases only if present on that deployment; after rollback Vercel turns OFF auto-assignment of production domains, so later pushes do not go live until you promote another deployment ("undo rollback"); cron definitions come from the target deployment; one rollback at a time per project.
- Failure signals: new 5xx immediately after a production deployment timestamp; a rollback that "didn't fix it" because the fault is in data/config/dependency, or because env var drift; "my push is not live" after a rollback.

**Domains, DNS, TLS** (https://vercel.com/docs/domains/troubleshooting , /managing-dns-records , /working-with-domains)
- Mechanism: a domain is added to a project (Settings > Domains) and points at that project's latest production deployment (or an environment/branch assignment); DNS must resolve to Vercel: apex via `A` record (project-specific IP shown in settings), subdomain via `CNAME` (project-specific target, trailing dot is intentional) or Vercel nameservers; `ALIAS` allowed at apex; `www` redirect recommended; TLS certificates issued automatically (wildcard needs DNS-01 so Vercel nameservers or a delegated `_acme-challenge`). Vercel does not support IPv6/AAAA to Vercel.
- Misconfigurations and symptoms: "Invalid Configuration" (records missing/old records conflicting); CNAME at apex (cannot coexist with NS/SOA); wrong Name field (full hostname instead of prefix); missing CAA records blocking certificate issuance; domain already used by another Vercel team needs a TXT verification; nameserver change takes 24-48 h, ordinary records follow the previous TTL (lower the TTL first); suspended domain (`serverHold` set by registry after abuse report, `clientHold` set by registrar when registrant email unverified within 15 days) = resolution fails everywhere (NXDOMAIN); ISP/corporate filters = site fails for some networks only. Tools: `dig a|cname|ns`, `nslookup host 8.8.8.8` compare resolvers. A 403 can be Vercel Firewall (WAF) denying, not the app.
- Platform error codes worth recognising: `DEPLOYMENT_NOT_FOUND` (404; wrong or deleted deployment URL), `DNS_HOSTNAME_NOT_FOUND` (502; NXDOMAIN on an external rewrite destination).

**CDN, cache headers, ISR** (https://vercel.com/docs/caching/cdn-cache , /caching/cache-status , /incremental-static-regeneration)
- Static assets cached automatically per deployment; content-hashed `/_next/static/immutable/...` served `public, max-age=31536000, immutable`. Function responses are cached only if they carry `s-maxage` (optionally with `stale-while-revalidate`, `stale-if-error`); `proxy-revalidate` unsupported; `Cache-Control` set in the function overrides `vercel.json`/`next.config.js` headers; `CDN-Cache-Control` and `Vercel-CDN-Cache-Control` target CDN only; Vercel strips `s-maxage`/`swr` before the browser sees the response.
- `x-vercel-cache` statuses: HIT, MISS, BYPASS, STALE, PRERENDER, REVALIDATED; runtime logs also record a reason. MISS reasons: Cold (new deployment: cache is scoped per deployment, so every deploy starts cold), Request collapsed (many identical requests wait on one generation), Error (cache read failed, not an app error), `Vary key denied` (origin sends `Vary: Cookie`-like high-cardinality header so the response is never cached; fix by removing the header or marking `private`). BYPASS reasons: Draft Mode (`__prerender_bypass` cookie), prerender bypass rules, crawler hitting a fallback shell.
- ISR = stale-while-revalidate: serve cached page, regenerate in background by interval or on demand; cache lives next to the Function region, per deployment, evicted after 31 days unaccessed; request collapsing into one invocation per region; purge consistent across regions "within 300ms"; if revalidation FAILS (timeout, function error) Vercel keeps serving the stale page and retries after a 30 s TTL, so a broken data source shows up as stale content, not errors.
- Symptoms an agent should map: "stale content" (ISR failing in background, or long `s-maxage`, or purge not run); "cache never hits" (Vary key denied, `Set-Cookie`, missing `s-maxage`); "cost spike" (cached route turned dynamic, e.g. cookies read in a page => server-render every request).

**Functions: regions, cold starts, errors** (https://vercel.com/docs/functions/configuring-functions/region , https://vercel.com/blog/scale-to-one-how-fluid-solves-cold-starts 2025-09-18, error pages)
- Default function region `iad1` (Washington DC) for new projects; set `regions` in `vercel.json` or per function; Pro/Ent multi-region; Enterprise `functionFailoverRegions`. Latency symptom: function far from the database (every query adds a cross-region round trip), so check region versus DB region first.
- Cold starts: Vercel claims zero cold starts for 99.37% of requests ("Scale to one" keeps an instance warm, Fluid reuses instances, predictive scaling, bytecode caching for production Node 20+, rolling releases) (first-party stat, no method given). Observability > Functions > Advanced metrics shows "Start Type" (cold vs warm), CPU throttle (under 10% average considered fine), TTFB.
- Error codes (platform error pages): `FUNCTION_INVOCATION_TIMEOUT` 504 (hit max duration; filter runtime logs by route and 504, compare duration to limit; causes: stalled API/DB call, handler never responds, needs more time); `FUNCTION_INVOCATION_FAILED` 500 (runtime crashed, unhandled rejection/uncaught exception); `NO_RESPONSE_FROM_FUNCTION` 502 (global uncaught exception, bad syntax in a new deployment, no response returned); `FUNCTION_THROTTLED` 503 (concurrency limit exceeded, usually a slow upstream holding many invocations; mitigate with Firewall/rate limiting, caching, ISR, shorter `maxDuration`); `DEPLOYMENT_NOT_FOUND` 404; `DNS_HOSTNAME_NOT_FOUND` 502.

**Logs, retention, alerts** (https://vercel.com/docs/logs/runtime , /docs/drains , /docs/alerts)
- Runtime logs (all plans) cover Function and Routing Middleware invocations, grouped per request, with caps: 256 lines per request, 256 KB per line, 1 MB per request (beyond that you only get the most recent lines). Static requests appear only when they hit cache; use Drains for all static logs. Levels: stdout=info, stderr=error, `console.warn` = warning on streaming functions but ERROR on non-streaming ones; 4xx marked warning, 5xx error. Times are UTC. CLI `vercel logs --environment production --query 'level:error' --since 1h` returns a bounded set (default last 100 entries / 30 min), no streaming.
- Retention of runtime logs: Hobby 1 hour; Pro 1 day; Enterprise 3 days; with Observability Plus 30 days (max 14 consecutive days in view). Consequence: an investigation started more than a day after an incident on Pro without Plus has no logs: the agent must say so, not guess. Log Drains (Pro/Ent) forward logs, traces (OpenTelemetry), speed insights, analytics, AI Gateway traces, Connect events to custom HTTP endpoints or S3 or Datadog-like integrations for longer retention.
- Alerts (Pro/Ent; built-in monitors need Observability Plus): Error Anomaly = a route's 5-minute error count unusually high versus recent baseline and above minimum-activity checks, 5xx by default (4xx configurable), grouped by route and status group; Usage Anomaly = 15-minute usage more than 4 standard deviations above both the 24-hour and 7-day averages (function invocations, duration, CPU duration, Fast Data Transfer, CDN requests); Firewall anomaly alerts for Priority projects; custom monitors on metric queries. Delivery: email, Slack, webhook. This is the trigger for automatic Investigations (Medium and High severity).

### K8. Still unread after this pass (so as not to overclaim)
Services limits page, Queues limits page, AI SDK 7.1 post, AI SDK 7 telemetry/realtime sections, Workflow SDK 5 performance numbers and QuickJS internals, Vercel Connect docs, Rolling Releases, Firewall/WAF docs, build-time `limits` details past the 45-minute row, Observability Plus pricing, the Python AI SDK page. Still unknown anywhere: the Agent team's size and stack, dynamic skill-injection design.
