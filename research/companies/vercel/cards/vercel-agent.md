# Unit `vercel-agent`: vercel: building blocks, the Vercel Agent, the role

Nodes you own: every node whose id starts with `vercel:stack`, `vercel:agent`, `vercel:role` (and only those).
Leaves to fill: 34. Points to teach: 61.

## C5 · W5 · missing · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Skills or an always-loaded AGENTS.md: which gets the agent to use framework knowledge it was not trained on, and why?

**A strong answer contains (all points):**
- Vercel's eval (Next.js 16 APIs not in training data): no docs 53%; skill with default behaviour 53% (never invoked in 56% of cases); skill plus explicit instructions 79%; AGENTS.md with a compressed docs index 100% (index cut from about 40 KB to 8 KB)
- Their explanation (a working theory, not tested): with a skill the agent must decide to look something up and when; an always-present index removes the decision and the sequencing problem
- Wording matters: 'explore the project first, then invoke the skill' beat 'you MUST invoke the skill'
- Costs: the index sits in context every turn; results are from one suite and one vendor, model unnamed
- Takeaway for a skill runtime: make activation reliable (clear descriptions, explicit triggers, or force-load by surface/task) rather than assuming the model will pull

**Points no card teaches yet (write these):**
- *absent*: Vercel's eval (Next.js 16 APIs not in training data): no docs 53%; skill with default behaviour 53% (never invoked in 56% of cases); skill plus explicit instructions 79%; AGENTS.md with a compressed docs index 100% (index cut from about 40 KB to 8 KB)

**Requires:** C4 · **Evidence:** blog-agentsmd (read 2026-12-15)

## D2 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** How does replay-based durable execution work, and what must your workflow code never do?

**A strong answer contains (all points):**
- Workflow code orchestrates; every effect (LLM call, API, DB write) is a step/activity whose result is appended to an event log
- On resume the workflow function re-runs from the top; completed steps return their recorded results instead of executing again, rebuilding local variables
- Hence workflow code must be deterministic: no wall-clock time, random numbers, network or map-order dependence outside steps; put them in steps
- Vercel Workflow DevKit expresses this with 'use workflow' (orchestrator in a restricted sandbox) and 'use step' (full Node access, retried, result recorded)

**Points no card teaches yet (write these):**
- *absent*: Vercel Workflow DevKit expresses this with 'use workflow' (orchestrator in a restricted sandbox) and 'use step' (full Node access, retried, result recorded)

**Existing cards to read first (do not duplicate):** `ai-eng:aie-durable-execution-basics`

**Known problems in cited cards (report, do not fix):** `system-design:hi-sd-temporal-6-architecture`: Cluster architecture (frontend, history, matching, outbox), not replay or determinism; does not support points 1-3.; `system-design:hi-sd-temporal-8-when-to-use`: Selection signals for interviews, not how replay works.

**Requires:** D1 · **Evidence:** wf-con (2026-12-15)

## D3 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Steps are retried and can run more than once. How do you keep side effects correct?

**A strong answer contains (all points):**
- At-least-once execution is the contract; make every step idempotent (idempotency key, upsert, check-then-act inside one transaction)
- Workflow DevKit defaults: a failing step retries up to 3 times (4 attempts); FatalError stops retrying, the retry-after error class sets the delay before the next attempt
- Unknown outcome after a timeout: query the downstream before redoing
- Compensate partial failure (saga) instead of pretending it is atomic

**Points no card teaches yet (write these):**
- *absent*: Workflow DevKit defaults: a failing step retries up to 3 times (4 attempts); FatalError stops retrying, the retry-after error class sets the delay before the next attempt

**Existing cards to read first (do not duplicate):** `ai-eng:aie-tool-idempotency-retry` `python:craft-idempotency-key-stores-result-1-claim-run-store` `python:craft-saga-idempotent-compensation-5-scales-order-of-steps` `payments:pay-correctness-webhooks-events-ordering-replay` `ai-eng:aie-durable-execution-basics`

**Known problems in cited cards (report, do not fix):** `python:craft-saga-idempotent-compensation-5-scales-order-of-steps`: ATM withdraw/reverse example; fine for compensation order, but it is the only saga card cited and says little about when compensation itself fails.

**Requires:** D2, T7 · **Evidence:** wf-con FAQ (2026-12-15)

## E1 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** You are asked to make an agent reliable. Where do you start measuring?

**A strong answer contains (all points):**
- Read real traces first (error analysis), name the failure modes, then build evals for the modes that matter; do not start from generic metrics
- Three levels: deterministic checks (0 LLM calls), single-decision evals (1 call), end-to-end tasks (2+); keep most tests cheap
- A task needs an instruction, a fixed starting environment, a verifier and ideally a known-good solution
- Vercel's pyramid post makes the same split and runs trials concurrently in sandboxes

**Points no card teaches yet (write these):**
- *absent*: Vercel's pyramid post makes the same split and runs trials concurrently in sandboxes

**Existing cards to read first (do not duplicate):** `ai-eng:aie-error-analysis-how` `ai-eng:aie-eval-three-layers` `ai-eng:aie-eval-three-layers-assign` `ai-eng:aie-evals-three-loops`

**Requires:** T8 · **Evidence:** blog-evals (read 2026-12-15)

## G2 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** A review or investigation agent reads attacker-controlled text (a PR diff from a fork, a stack trace with user input, a README). How do you keep it safe?

**A strong answer contains (all points):**
- Everything the agent ingests is hostile: PR title and body, code comments, test fixtures, dependency docs, log lines that contain request bodies or headers, even AGENTS.md in a fork
- Break the trifecta: run the analysis in a sandbox with no secrets, no or allowlisted network and read-only repository tokens; only a narrow, validated channel posts the comment
- Treat repo guidelines as context, not instructions (Vercel Code Review does this explicitly); never let content grant tools
- Output handling: do not render model-written links or images that can leak data; escape markdown
- Log which content influenced an action so incidents can be traced

**Points no card teaches yet (write these):**
- *absent*: Treat repo guidelines as context, not instructions (Vercel Code Review does this explicitly); never let content grant tools

**Existing cards to read first (do not duplicate):** `ai-dev:aid-injection-repos` `ai-eng:aie-output-exfil-channels` `ai-dev:aid-trifecta-break` `ai-literacy:ail-agents-security-attack-scenario`

**Known problems in cited cards (report, do not fix):** `ai-eng:aie-output-exfil-channels`: Teaches image/link exfiltration to a browser, not network egress from a sandbox; right for point 4 only.

**Requires:** G1, S3 · **Evidence:** agent-pr (2026-12-15); inference

## G4 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Design the approval flow for an agent that can change production resources.

**A strong answer contains (all points):**
- Read-only by default; reads auto-approved; any write to production resources needs a plan that lists exact targets, operations, scopes and risk
- Approval covers only that plan; a follow-up that changes target or operation produces a new plan; approvals expire; one decision per plan
- Show the diff or effect, not a description; avoid approval fatigue by letting low-risk, reversible actions pass inside a boundary
- Audit trail naming the human, the plan and the system event; secrets are never echoed
- Vercel's design choice to examine: creating a GitHub PR needs no plan approval because it is reviewable and reversible

**Points no card teaches yet (write these):**
- *absent*: Vercel's design choice to examine: creating a GitHub PR needs no plan approval because it is reviewable and reversible

**Existing cards to read first (do not duplicate):** `ai-eng:aie-hitl-approval-points` `ai-eng:aie-hitl-approval-fatigue` `bagu:bagu-tool-calling-mcp-3-write-tools` `low-level-design:ai-risks-read-only-role`

**Requires:** T7, G3 · **Evidence:** agent-perm (read 2026-12-15)

## K2 · W5 · missing · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** What context does a code reviewer need beyond the diff, and how do you assemble it within a budget?

**A strong answer contains (all points):**
- Diff hunks plus the full function and neighbouring code, callers and callees of changed symbols, the tests, and repo conventions (AGENTS.md, CONTRIBUTING)
- Vercel Code Review starts from the diff and reads surrounding code; JD says 'deep production context': errors, latency or alerts on the touched functions, deployment history
- Budget by relevance: rank files, truncate generated code and lockfiles, summarise large diffs per file, review in slices
- Treat guidelines as context, not instructions (a guideline cannot override the reviewer's core duties)

**Points no card teaches yet (write these):**
- *absent*: Vercel Code Review starts from the diff and reads surrounding code; JD says 'deep production context': errors, latency or alerts on the touched functions, deployment history

**Existing cards to read first (do not duplicate):** `sr-craft:src-code-review-goals` `ai-dev:aid-ctxfile-what`

**Requires:** K1, R3, C1 · **Evidence:** agent-pr (read 2026-12-15); JD About

## K3 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Design the GitHub side of a PR-review bot.

**A strong answer contains (all points):**
- A GitHub App with minimal permissions; receive webhooks (opened, reopened, synchronize, ready_for_review), verify the signature, acknowledge fast, process asynchronously
- Idempotent handling by delivery id; one review run per PR head sha; cancel or supersede a run when new commits arrive
- Skip bot authors (Vercel skips Dependabot and Renovate) and drafts unless enabled; handle forks without exposing secrets
- Post as review comments on lines or a summary; respect API rate limits; incremental review of only new commits
- Link to suggested fixes rather than pushing code (Vercel links to fixes in its dashboard)

**Points no card teaches yet (write these):**
- *mentioned*: Skip bot authors (Vercel skips Dependabot and Renovate) and drafts unless enabled; handle forks without exposing secrets
- *absent*: Link to suggested fixes rather than pushing code (Vercel links to fixes in its dashboard)

**Existing cards to read first (do not duplicate):** `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout` `system-design:hi-qb-github-cicd-workflow` `system-design:hi-pt-tt-merchant-webhook-delivery-9-signature`

**Known problems in cited cards (report, do not fix):** `bagu:bagu-link-distributed-rate-limiter-1-map`: Cited for GitHub API rate limits, but it is about designing your own limiter; says nothing about consuming a provider's limit.

**Requires:** K1 · **Evidence:** agent-pr (2026-12-15)

## K4 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** How do you validate an AI-suggested fix before showing it?

**A strong answer contains (all points):**
- Check out the PR head in a sandbox, install dependencies (including private registry credentials), apply the patch, run focused tests, type checks and linters, compare to the baseline
- Only surface fixes that apply and pass; label the rest as suggestions without validation
- Limits: flaky tests, long suites, missing secrets, build time; time-box and report what was not run
- Tests are the contract: the agent must not weaken a test to pass it
- Vercel Code Review states it can run focused tests and type checks in the sandbox to investigate issues and validate fixes

**Points no card teaches yet (write these):**
- *absent*: Vercel Code Review states it can run focused tests and type checks in the sandbox to investigate issues and validate fixes

**Existing cards to read first (do not duplicate):** `ai-dev:aid-tests-contract` `ai-dev:aid-tdd-cheat` `ai-dev:aid-e2e-run-it` `low-level-design:ai-failure-modes-edit-the-test` `low-level-design:ai-verification-green-not-correct` `ai-literacy:ail-agents-coding-agents-challenge`

**Requires:** K1, S5 · **Evidence:** agent-pr, blog-agent (2026-12-15)

## T1 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** When do you build a fixed workflow and when an agent? What is the simplest thing that works?

**A strong answer contains (all points):**
- Workflow: code decides the path (chain, route, parallelise, orchestrator-workers, evaluator-optimiser); agent: the model decides the next step in a loop
- Start with one call, then a workflow, and only move to an agent when the path cannot be written down in advance
- Agents cost more latency, money and reliability (errors compound per step), so the reason must be flexibility the task really needs
- Vercel's own lesson: pick tasks with 'low cognitive load and high repetition' and keep a human on the consequential decision

**Points no card teaches yet (write these):**
- *absent*: Vercel's own lesson: pick tasks with 'low cognitive load and high repetition' and keep a human on the consequential decision

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-loop-workflow-vs-agent` `ai-eng:aie-workflow-five-patterns` `ai-eng:aie-workflow-pattern-match` `bagu:bagu-project-deepdive-2-why-agent`

**Known problems in cited cards (report, do not fix):** `bagu:bagu-loop-react-planning-1-agent-vs-workflow`: About 3.5k characters including a large svg and a business-scenario section; the core answer is in the first paragraph. Not wrong, just long.

**Requires:** F1 · **Evidence:** JD 'multi-step reasoning'; blog-learned 2026

## U1 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Stream a model's answer to a browser: protocol, partial structures, cancel and reconnect.

**A strong answer contains (all points):**
- Server-sent events: chunked response of typed JSON frames ending with [DONE]; AI SDK's UI message stream has lifecycle (start, start-step, finish), text-start/delta/end, tool-input-start/delta/available, tool-output-available, approval request/response, error, abort
- Parse incrementally: buffer partial frames and partial JSON, key text parts by id, handle a retry that resets output since the last step boundary
- Cancel: client abort propagates to the model call and tool work; avoid paying for abandoned generations
- Reconnect: SSE supports last-event-id style resume; a durable run needs an offset-based stream the client can re-attach to (the AI SDK page does not document resumable streams)
- Proxies and buffering can break streaming; keep-alive and timeouts

**Points no card teaches yet (write these):**
- *mentioned*: Server-sent events: chunked response of typed JSON frames ending with [DONE]; AI SDK's UI message stream has lifecycle (start, start-step, finish), text-start/delta/end, tool-input-start/delta/available, tool-output-available, approval request/response, error, abort

**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-realtime-updates-n07-sse` `ml-system-design:msd-llm-platform-inference-service-streaming` `system-design:hi-c-sd-realtime-updates-b02-sse-wire` `system-design:hi-c-sd-realtime-updates-x04-sse-resume` `bagu:bagu-websocket-push-3-sse-vs-ws` `system-design:hi-c-sd-chatgpt-n14-cancel-run`

**Known problems in cited cards (report, do not fix):** `ml-system-design:msd-llm-platform-inference-service-streaming`: States an SSE stream cannot be resumed (engine keeps no replay), which is the opposite of the durable offset-based stream P4 asks for; correct for a bare inference server, but a reader must not take it as the agent answer.; `ml-system-design:msd-serving-architecture-sync-async-stream`: Cited for streaming but only chooses sync/async/stream by latency; says nothing on partial parsing, cancel or reconnect.

**Requires:** F1 · **Evidence:** aisdk-stream (read 2026-12-15)

## U4 · W5 · missing · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Build the agent into Slack. What are the constraints and the design?

**A strong answer contains (all points):**
- Receive events over HTTP, verify the signing secret, answer within Slack's short ack window and do the work asynchronously (a durable workflow) while posting a working status
- Thread is the unit of context and of team scope (Vercel: one team per thread, cannot switch); thread messages from many people are context, not authority
- Identity: link Slack user to product user with OAuth (Sign in with Vercel); approvals only by the requester or an authorised team member; plans expire
- Format: concise, split long results, charts and tables as extra messages; no replies in externally shared channels; ignore edits that add a mention
- Interrupt with a stop command; sign-out command; rate limits

**Points no card teaches yet (write these):**
- *absent*: Thread is the unit of context and of team scope (Vercel: one team per thread, cannot switch); thread messages from many people are context, not authority
- *absent*: Identity: link Slack user to product user with OAuth (Sign in with Vercel); approvals only by the requester or an authorised team member; plans expire

**Requires:** U1, G3, D5 · **Evidence:** agent-slack (read 2026-12-15); wf (Chat SDK requestApproval)

## V1 · W5 · missing · home `vercel:agent.product`

**Interviewer question:** What do you know about Vercel Agent?

**A strong answer contains (all points):**
- Public beta on Pro and Enterprise: Chat (dashboard and Slack), Code Review, Security Review (triggered by push events, so it also covers direct and force pushes to production), Investigations, Installation (analyses a repo and opens a PR adding Vercel products), Flag cleanup (PR that removes a flag, never merges)
- Uses project, deployment, log, metric, config, usage and repository context; read-only by default; uses sandboxes to reproduce issues and validate generated code
- Billing: provider token rates at no markup plus a Vercel token rate of $0.25 per million tokens for Code Review and Investigations; Investigations need Observability Plus and agent billing
- The job posting says the team is unifying these into one agent across dashboard, CLI, Slack; adds multi-step reasoning, sandboxed code execution, real actions; the support agent and conversational code generation are also in scope
- Not public in anything read: models used, the investigation loop's tools and prompts, eval method, how skills reach the agent, support-agent internals

**Points no card teaches yet (write these):**
- *absent*: Public beta on Pro and Enterprise: Chat (dashboard and Slack), Code Review, Security Review (triggered by push events, so it also covers direct and force pushes to production), Investigations, Installation (analyses a repo and opens a PR adding Vercel products), Flag cleanup (PR that removes a flag, never merges)
- *absent*: Uses project, deployment, log, metric, config, usage and repository context; read-only by default; uses sandboxes to reproduce issues and validate generated code
- *absent*: Billing: provider token rates at no markup plus a Vercel token rate of $0.25 per million tokens for Code Review and Investigations; Investigations need Observability Plus and agent billing
- *absent*: The job posting says the team is unifying these into one agent across dashboard, CLI, Slack; adds multi-step reasoning, sandboxed code execution, real actions; the support agent and conversational code generation are also in scope
- *absent*: Not public in anything read: models used, the investigation loop's tools and prompts, eval method, how skills reach the agent, support-agent internals

**Requires:** I1, K1, G4 · **Evidence:** agent, agent-inv, agent-pr, agent-perm, blog-agent (read 2026-12-15); JD About

## V2 · W5 · missing · home `vercel:stack.sandbox`

**Interviewer question:** What do you know about Vercel Sandbox, concretely?

**A strong answer contains (all points):**
- Firecracker microVM per sandbox, dedicated kernel, Linux images (default vercel/sandbox/universal with Node LTS and Python 3.14; Ubuntu, Arch or your own OCI image in Vercel Container Registry); root and sudo (Docker, FUSE, VPN work)
- SDKs: JavaScript (@vercel/sandbox) and Python (vercel.sandbox, async); CLI 'sandbox'; auth by Vercel OIDC token or access token
- Persistent by default (auto snapshot on stop), snapshots, Drives (persistent storage, up to 4 per sandbox), tags, lifecycle webhooks, Secure Compute static IPs, 19 regions (default iad1), multi-agent isolation with a Linux user per agent
- Firewall with credential brokering (see S3, S4); limits and prices in S5
- Vercel runs a public $1 million security challenge on the boundary; hardware side channels are acknowledged

**Points no card teaches yet (write these):**
- *mentioned*: Firecracker microVM per sandbox, dedicated kernel, Linux images (default vercel/sandbox/universal with Node LTS and Python 3.14; Ubuntu, Arch or your own OCI image in Vercel Container Registry); root and sudo (Docker, FUSE, VPN work)
- *absent*: SDKs: JavaScript (@vercel/sandbox) and Python (vercel.sandbox, async); CLI 'sandbox'; auth by Vercel OIDC token or access token
- *absent*: Persistent by default (auto snapshot on stop), snapshots, Drives (persistent storage, up to 4 per sandbox), tags, lifecycle webhooks, Secure Compute static IPs, 19 regions (default iad1), multi-agent isolation with a Linux user per agent
- *absent*: Firewall with credential brokering (see S3, S4); limits and prices in S5
- *absent*: Vercel runs a public $1 million security challenge on the boundary; hardware side channels are acknowledged

**Existing cards to read first (do not duplicate):** `system-design:hi-pt-coding-contest-platform-4-sandbox` `system-design:hi-c-sd-leetcode-b01-sandbox-beyond-containers`

**Requires:** S2, S6 · **Evidence:** sbx, sbx-concepts, sbx-sec (read 2026-12-15)

## V3 · W5 · thin · home `vercel:stack.workflow`

**Interviewer question:** What do you know about Vercel Workflows and the Workflow SDK?

**A strong answer contains (all points):**
- Open-source Workflow SDK ('use workflow' and 'use step' directives); Vercel Workflows is the managed service: Functions run code, Queues dispatch steps, managed persistence stores the event log
- Four primitives: workflow, step, sleep (no compute while waiting), hook (wait for external event or webhook)
- Python support in beta (vercel-workflow package) with @wf.workflow and @wf.step decorators; also adapters to run elsewhere (Postgres World) and a local world for development
- Limits and behaviour in D3, D6, D7; each run is pinned to one region and one deployment by default; usage billed on events, data written and data retained
- WorkflowAgent (AI SDK) runs the agent loop inside a workflow so model and tool calls are steps

**Points no card teaches yet (write these):**
- *absent*: Open-source Workflow SDK ('use workflow' and 'use step' directives); Vercel Workflows is the managed service: Functions run code, Queues dispatch steps, managed persistence stores the event log
- *mentioned*: Four primitives: workflow, step, sleep (no compute while waiting), hook (wait for external event or webhook)
- *absent*: Python support in beta (vercel-workflow package) with @wf.workflow and @wf.step decorators; also adapters to run elsewhere (Postgres World) and a local world for development
- *absent*: Limits and behaviour in D3, D6, D7; each run is pinned to one region and one deployment by default; usage billed on events, data written and data retained

**Existing cards to read first (do not duplicate):** `ai-eng:aie-durable-execution-basics` `system-design:hi-c-sd-temporal-y01-timer-signal-race`

**Requires:** D2, D5, D6 · **Evidence:** wf, wf-con (read 2026-12-15)

## Y10 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Design the tool and skill set that teaches the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS.

**A strong answer contains (all points):**
- Read tools first: list and inspect deployments, build logs, runtime logs and request logs with filters, metrics queries, domain and DNS records, project settings and environment variable names without values, recent changes
- Typed tools for risky or structured operations; a thin command-line tool (Vercel CLI with JSON output) for exploration; docs and knowledge-base search as retrieval
- Skills as procedures: diagnose a 500, fix a failing build, check a domain misconfiguration, explain a cost spike; each loaded when the task type matches
- Writes (redeploy, env change, rollback) behind plan approval; mapping to the user's own permissions
- Evaluate each skill with replayed cases; keep tool outputs bounded; version tool schemas
- Reasoned from the job posting; no source describes the team's actual tool list

**Points no card teaches yet (write these):**
- *mentioned*: Typed tools for risky or structured operations; a thin command-line tool (Vercel CLI with JSON output) for exploration; docs and knowledge-base search as retrieval

**Existing cards to read first (do not duplicate):** `ai-eng:aie-tool-side-effect-tiers` `ai-eng:aie-tool-function-calling` `ai-eng:aie-tool-failure-modes` `ai-dev:aid-skills` `ai-eng:aie-hitl-approval-points`

**Requires:** T5, T10, C4, V6, B1, N4, G3 · **Evidence:** JD D3; obs, deploy, dns (2026-12-15); inference

## Y6 · W5 · thin · home `a vercel node of your unit (pick by topic)`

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
- *absent*: Reliability: activation is the weak point (Vercel's own eval: skills not invoked in 56% of default runs), so combine descriptive routing, explicit triggers and an always-on index for critical knowledge
- *mentioned*: Everything here is design reasoning from the job posting's one line; no Vercel source describes their implementation

**Existing cards to read first (do not duplicate):** `ai-dev:aid-skills` `bagu:bagu-tool-calling-mcp-4-mcp-fc-skills` `ai-eng:aie-prompt-caching-ordering` `ai-dev:aid-supply-chain`

**Requires:** C4, C5, C3, G2, E7, Y5 · **Evidence:** JD D5; skills-spec, blog-agentsmd (2026-12-15); inference

## G5 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** How do you keep secrets and customer data out of prompts, logs and model outputs?

**A strong answer contains (all points):**
- Redact before the model sees tool output (env var values, tokens, emails); refer to secrets by name
- Vercel Agent must not repeat secrets even when readable; build logs redact secret env values of 32+ characters
- Logs: record fully but tier, mask and expire; privacy and retention policy
- Provider data terms: no-training and retention settings (Vercel Code Review never trains on customer code when the team setting is off or on Enterprise)

**Points no card teaches yet (write these):**
- *absent*: Vercel Agent must not repeat secrets even when readable; build logs redact secret env values of 32+ characters

**Existing cards to read first (do not duplicate):** `ai-dev:aid-secrets-where` `ai-dev:aid-secrets-leak-probe` `ai-eng:aie-logging-privacy-retention` `ai-dev:aid-data-compliance`

**Requires:** G1 · **Evidence:** agent-perm, builds, agent-pr (2026-12-15)

## K5 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** How should an agent open a pull request on a user's behalf?

**A strong answer contains (all points):**
- Create a branch, make the smallest change, run checks, write a clear description with evidence and the failing signal
- Never merge or archive for the user (Vercel Flag cleanup opens a PR and never merges); open a PR only when asked or when the user accepts the offer
- Attribution: commits via the app, user as co-author when permitted; fall back gracefully if co-author or open-as-user fails
- Small, revertable commits

**Points no card teaches yet (write these):**
- *absent*: Never merge or archive for the user (Vercel Flag cleanup opens a PR and never merges); open a PR only when asked or when the user accepts the offer

**Existing cards to read first (do not duplicate):** `ai-dev:aid-small-commits-undo` `ai-dev:aid-small-commits-split` `ai-literacy:ail-agents-coding-agents-challenge`

**Requires:** K4, G3 · **Evidence:** agent, agent-perm (2026-12-15)

## M2 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** You connect 20 MCP servers. What breaks, and what is the security posture?

**A strong answer contains (all points):**
- Every tool definition occupies the window (about 300 tokens each is a rule of thumb) and more tools mean more mis-selection; load only what the task needs or let code execution discover tools lazily
- Tool descriptions and tool results come from third parties: treat them as untrusted input (tool poisoning, indirect injection)
- Remote servers need real auth with per-user scoped tokens; the model must never see credentials (eve brokers connections so it does not)
- Intermediate results should not round-trip through the model when code can move them

**Points no card teaches yet (write these):**
- *mentioned*: Remote servers need real auth with per-user scoped tokens; the model must never see credentials (eve brokers connections so it does not)

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-mcp-cost-and-trust` `ai-eng:aie-mcp-token-bloat` `ai-dev:aid-supply-chain`

**Requires:** M1, C1 · **Evidence:** blog-eve (2026-12-15)

## O1 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** How do you trace an agent run so you can debug a bad answer a week later?

**A strong answer contains (all points):**
- One trace per task; a span per model call and per tool call with inputs, outputs, tokens, latency, cost, prompt version and model id
- OpenTelemetry spans export to any backend; eve emits spans for the turn, model call and tool call; Vercel shows them in an Agent Runs tab
- Sample so failures are always kept (tail sampling); redact before storing
- Walk the trace to the first wrong step, not the last

**Points no card teaches yet (write these):**
- *mentioned*: OpenTelemetry spans export to any backend; eve emits spans for the turn, model call and tool call; Vercel shows them in an Agent Runs tab

**Existing cards to read first (do not duplicate):** `ai-eng:aie-trace-span-anatomy` `ai-literacy:ail-agents-reliability-trajectories` `ml-system-design:msd-llm-platform-observability-tracing` `ai-eng:aie-trace-debug-flow`

**Requires:** T3 · **Evidence:** blog-eve, obs (2026-12-15)

## O2 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Estimate and control the cost of an agent per run and per tenant.

**A strong answer contains (all points):**
- Cost = input tokens x price + output tokens x price (+ cache read/write); history resent each step makes cost grow roughly quadratically with steps
- Levers: prompt caching, smaller model for easy steps, fewer steps, shorter tool outputs, batch where not interactive
- Per-run and per-tenant budgets enforced in code with attribution tags; reject or degrade on exhaustion
- Vercel Agent bills tokens at provider rate plus a $0.25 per million token Vercel rate for Code Review and Investigations

**Points no card teaches yet (write these):**
- *absent*: Vercel Agent bills tokens at provider rate plus a $0.25 per million token Vercel rate for Code Review and Investigations

**Existing cards to read first (do not duplicate):** `ai-eng:aie-cost-model-formula` `ai-eng:aie-cost-model-estimate` `ai-eng:aie-quota-budget-exercise` `ai-literacy:ail-use-api-economics-tiers-and-routing`

**Requires:** T8 · **Evidence:** agent-pr, agent-inv (2026-12-15)

## S5 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** What limits and lifecycle controls does a sandbox service need so one run cannot hurt the fleet or the bill?

**A strong answer contains (all points):**
- Per-sandbox: vCPU and memory caps, disk quota, process count, wall-clock timeout (Vercel: default 5 minutes, extendable; max session 45 minutes on Hobby, 24 hours on Pro/Enterprise; max 8 vCPU on Pro, 32 on Enterprise, 2 GB per vCPU, 64 GB ephemeral disk)
- Per-tenant: concurrent sandboxes (10 Hobby, 10,000 Pro), and a creation-rate quota that ramps with sustained use (150 vCPU/min start, +500/min, cap 5,000) to absorb bursts without letting a new account flood the fleet
- Always stop sandboxes promptly; idle time still costs provisioned memory
- Billing by Active CPU (excludes time waiting for LLM or network) plus provisioned memory is the right model for agents, which mostly wait

**Points no card teaches yet (write these):**
- *mentioned*: Per-sandbox: vCPU and memory caps, disk quota, process count, wall-clock timeout (Vercel: default 5 minutes, extendable; max session 45 minutes on Hobby, 24 hours on Pro/Enterprise; max 8 vCPU on Pro, 32 on Enterprise, 2 GB per vCPU, 64 GB ephemeral disk)

**Existing cards to read first (do not duplicate):** `k8s:k8s-multitenancy-notes` `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`

**Known problems in cited cards (report, do not fix):** `k8s:k8s-multitenancy-notes`: Kubernetes namespace/ResourceQuota view of tenancy; generic quota idea only, nothing about sandbox sessions, vCPU/memory/disk limits or lifecycle.

**Requires:** S2 · **Evidence:** sbx-price, sbx-concepts (read 2026-12-15)

## S6 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Sandbox state: ephemeral or persistent? How do snapshots and warm pools cut startup and setup time?

**A strong answer contains (all points):**
- Ephemeral: clean slate every run, nothing to leak; persistent (Vercel default): filesystem auto-snapshotted at stop and restored at resume; a sandbox spans many sessions
- Snapshots skip dependency installs (restoring is faster than creating); they expire (Vercel: 30 days after last use by default) and cost storage
- Cold start = boot VM + load runtime + load code; mitigate with pre-warmed pools, snapshots, small images
- Durable data belongs in a database or object store, not in the sandbox filesystem
- Different shapes: a one-shot code interpreter versus a multi-day coding workspace

**Points no card teaches yet (write these):**
- *absent*: Ephemeral: clean slate every run, nothing to leak; persistent (Vercel default): filesystem auto-snapshotted at stop and restored at resume; a sandbox spans many sessions
- *mentioned*: Snapshots skip dependency installs (restoring is faster than creating); they expire (Vercel: 30 days after last use by default) and cost storage

**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-arch-cold-start` `k8s:k8s-volume-resize-snapshot-notes`

**Known problems in cited cards (report, do not fix):** `k8s:k8s-volume-resize-snapshot-notes`: Wrong topic: Kubernetes PVC VolumeSnapshot, not a microVM filesystem snapshot or sandbox persistence; do not rely on it.

**Requires:** S2 · **Evidence:** sbx-concepts, sbx-price (2026-12-15)

## S8 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** When should the agent write and run code instead of calling tools, for example analysing a big dataset?

**A strong answer contains (all points):**
- Code lets the agent filter, join and aggregate outside its context window, so a million rows never become tokens
- Results returned to the model are the small answer, which is also cheaper and less injection-prone than pasting data
- Needs a sandbox with data access, resource limits and no unnecessary egress
- Anthropic's code-execution-with-MCP example: tool definitions cut from about 150k to about 2k tokens by exposing tools as a file tree the agent reads on demand
- Vercel documents a large-scale analysis guide using Sandbox plus MCP for the same reason

**Points no card teaches yet (write these):**
- *absent*: Vercel documents a large-scale analysis guide using Sandbox plus MCP for the same reason

**Existing cards to read first (do not duplicate):** `ai-eng:aie-mcp-token-bloat`

**Requires:** S4, C2 · **Evidence:** sbx page links the guide (2026-12-15)

## T10 · W4 · missing · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** You have 17 specialised tools and the agent is slow and brittle. What would you try?

**A strong answer contains (all points):**
- Vercel's own data (d0 text-to-SQL agent): 17 tools replaced by one bash tool over a sandbox holding the semantic layer as files plus an ExecuteSQL tool
- Reported: 274.8s to 77.4s, success 80% (4 of 5) to 100% (5 of 5), tokens about 102k to 61k, steps about 12 to 7 (a five-query sample, small)
- Lesson stated: each tool is a decision made for the model; scaffolding that reimplements ls/grep/cat is a liability once the model is strong
- Condition: the files must be well documented; messy data layers produce faster wrong answers
- When custom tools still win: auth-gated or side-effecting operations, results too big to read, need for structured validation

**Points no card teaches yet (write these):**
- *absent*: Vercel's own data (d0 text-to-SQL agent): 17 tools replaced by one bash tool over a sandbox holding the semantic layer as files plus an ExecuteSQL tool

**Existing cards to read first (do not duplicate):** `ai-eng:aie-mcp-token-bloat` `ai-eng:aie-tool-function-calling`

**Known problems in cited cards (report, do not fix):** `ai-eng:aie-mcp-token-bloat`: Cited card is about MCP tool-definition bloat and code execution, not Vercel d0 or replacing many tools with bash; it does not support points 1-4.

**Requires:** T5 · **Evidence:** blog-d0 (read 2026-12-15); JD D3

## V4 · W4 · thin · home `vercel:stack.ai-sdk`

**Interviewer question:** How does the AI SDK's agent loop terminate, and what can you change between steps?

**A strong answer contains (all points):**
- Loop ends when the model returns something other than tool calls, a called tool has no execute function, a tool call needs approval, or a stop condition fires
- stopWhen: step-count (ToolLoopAgent default 20, with a warning if it cuts off), named tool called, or custom function over steps (token or cost sums); generateText and streamText stop after one step unless set
- prepareStep runs before each step and may change model, active tools, tool choice, messages (pruning) or reasoning for that step only
- stoppedBy reports why (model, stop-condition, tool-without-execute, approval); a 'done' tool without execute plus required tool choice forces a clean exit
- runtimeContext (shared server state) and per-tool toolsContext (credentials, scopes) keep secrets out of the prompt

**Points no card teaches yet (write these):**
- *mentioned*: stopWhen: step-count (ToolLoopAgent default 20, with a warning if it cuts off), named tool called, or custom function over steps (token or cost sums); generateText and streamText stop after one step unless set
- *absent*: prepareStep runs before each step and may change model, active tools, tool choice, messages (pruning) or reasoning for that step only
- *absent*: stoppedBy reports why (model, stop-condition, tool-without-execute, approval); a 'done' tool without execute plus required tool choice forces a clean exit
- *absent*: runtimeContext (shared server state) and per-tool toolsContext (credentials, scopes) keep secrets out of the prompt

**Existing cards to read first (do not duplicate):** `low-level-design:ai-agent-loop-stop-and-transcript` `ai-eng:aie-agent-loop-stop-budget` `ai-eng:aie-agent-loop-basics`

**Requires:** T3, T8 · **Evidence:** aisdk-loop, aisdk-agents (read 2026-12-15)

## C6 · W3 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** What goes in a context file like AGENTS.md, and what should you delete?

**A strong answer contains (all points):**
- Only what the agent cannot discover by reading the repo: test and build commands, non-obvious conventions, traps; every line is paid for on every task
- Delete what the code already shows, vague exhortations, and stale instructions
- Cross-tool: AGENTS.md is the shared name; Claude Code reads CLAUDE.md and can import AGENTS.md
- Vercel Code Review reads AGENTS.md, CLAUDE.md and CONTRIBUTING.md for affected areas and treats them as context, not instructions

**Points no card teaches yet (write these):**
- *absent*: Vercel Code Review reads AGENTS.md, CLAUDE.md and CONTRIBUTING.md for affected areas and treats them as context, not instructions

**Existing cards to read first (do not duplicate):** `ai-dev:aid-ctxfile-what` `ai-dev:aid-ctxfile-prune` `ai-dev:aid-ctxfile-cross-tool`

**Requires:** C1 · **Evidence:** agent-pr (2026-12-15)

## D7 · W3 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** A run has tens of thousands of events. What breaks and how do you fix it?

**A strong answer contains (all points):**
- Replay cost grows with history; hitting the cap fails the run (Workflow limit: 25,000 events per run)
- Fixes: continue-as-new (start a fresh run carrying state), child workflows, or snapshotting the interpreter state; Vercel's QuickJS runtime snapshots after 1,000 events and is exempt from the cap
- Keep payloads small; store big blobs outside and pass references

**Points no card teaches yet (write these):**
- *mentioned*: Fixes: continue-as-new (start a fresh run carrying state), child workflows, or snapshotting the interpreter state; Vercel's QuickJS runtime snapshots after 1,000 events and is exempt from the cap

**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-temporal-b02-history-limit` `system-design:hi-c-sd-multi-step-processes-x11-history-growth`

**Known problems in cited cards (report, do not fix):** `system-design:hi-c-sd-temporal-x06-bottleneck`: About scaling History service and DB writes when latency rises, not event-count blowup of a single run; marginal.

**Requires:** D2 · **Evidence:** wf-con QuickJS (2026-12-15)

## E8 · W3 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** How do you run a thousand agent trials safely and cheaply?

**A strong answer contains (all points):**
- Each trial in a fresh isolated environment with identical starting state (sandbox from a snapshot) so trials do not contaminate each other
- Run concurrently with a cap; route model calls through a gateway for one key, one budget and spend-per-success
- Store transcripts durably for analysis; use reader agents to summarise failures, then confirm by hand
- Vercel's pattern: Harbor on Sandbox, AI Gateway for models, Blob for traces

**Points no card teaches yet (write these):**
- *absent*: Vercel's pattern: Harbor on Sandbox, AI Gateway for models, Blob for traces

**Existing cards to read first (do not duplicate):** `ai-eng:aie-agent-evals-outcome-passk`

**Requires:** E1, S5 · **Evidence:** blog-evals (2026-12-15)

## T12 · W3 · missing · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** The user says 'stop' while the agent is mid-run, or the user changes the goal. What should happen?

**A strong answer contains (all points):**
- Cancellation must be cooperative and fast: stop launching new tool calls, cancel in-flight calls where safe, never abandon a half-applied write
- Persist what was done so a follow-up ('continue', 'undo') has context
- Steering messages arriving mid-run are queued and read at the next step boundary
- Vercel's Slack surface: '@Vercel stop' interrupts; AI SDK has a steering-message stream part and a loop that can be extended by queued messages

**Points no card teaches yet (write these):**
- *absent*: Vercel's Slack surface: '@Vercel stop' interrupts; AI SDK has a steering-message stream part and a loop that can be extended by queued messages

**Requires:** T3, T7 · **Evidence:** agent-slack (2026-12-15); aisdk-loop; aisdk-stream

## V5 · W3 · missing · home `vercel:stack.eve-skills`

**Interviewer question:** What is eve, and how does it relate to the Vercel Agent?

**A strong answer contains (all points):**
- Open-source framework for agents defined as files in an agent/ directory: instructions.md, tools/*.ts (zod input, optional needsApproval), skills/*.md (loaded when the topic comes up), subagents/, channels/ (HTTP, Slack, Discord, Teams, GitHub, Linear), schedules/ (cron), connections/ (MCP or OpenAPI with brokered auth)
- Runtime: each session is a workflow (durable, approvals pause without compute), sandbox per agent (Vercel Sandbox in production), OpenTelemetry spans, defineEval scripts run locally, on a deployment or in CI
- Vercel built its own 'super agent' with it; whether the Vercel Agent team uses eve internally is not stated in anything read
- Use as a reference design for the unified agent: skills, subagents, channels and approvals are the same concepts as the job posting

**Points no card teaches yet (write these):**
- *absent*: Open-source framework for agents defined as files in an agent/ directory: instructions.md, tools/*.ts (zod input, optional needsApproval), skills/*.md (loaded when the topic comes up), subagents/, channels/ (HTTP, Slack, Discord, Teams, GitHub, Linear), schedules/ (cron), connections/ (MCP or OpenAPI with brokered auth)
- *absent*: Runtime: each session is a workflow (durable, approvals pause without compute), sandbox per agent (Vercel Sandbox in production), OpenTelemetry spans, defineEval scripts run locally, on a deployment or in CI
- *absent*: Vercel built its own 'super agent' with it; whether the Vercel Agent team uses eve internally is not stated in anything read
- *mentioned*: Use as a reference design for the unified agent: skills, subagents, channels and approvals are the same concepts as the job posting

**Existing cards to read first (do not duplicate):** `ai-dev:aid-skills` `ai-eng:aie-subagent-context-isolation` `ai-eng:aie-hitl-approval-points`

**Requires:** V3, T11, C4 · **Evidence:** blog-eve (read 2026-12-15); wf FAQ

## TS1 · W2 · missing · home `vercel:stack.reading-typescript`

**Interviewer question:** Read AI SDK code written in TypeScript: generateText, streamText, tool definitions with zod schemas, async iteration. Map each to Python.

**A strong answer contains (all points):**
- generateText returns when done; streamText returns an async iterable of parts; a tool is { description, inputSchema (zod), execute }
- zod schema is the same job as a pydantic model: validate arguments and produce the JSON schema sent to the model
- async/await and Promise.all map to asyncio.gather; try/catch with typed narrowing maps to except
- Hold at reading level; the JD asks for strong TypeScript, so ask the recruiter whether a coding round may be done in Python (open question)

**Points no card teaches yet (write these):**
- *absent*: generateText returns when done; streamText returns an async iterable of parts; a tool is { description, inputSchema (zod), execute }
- *mentioned*: zod schema is the same job as a pydantic model: validate arguments and produce the JSON schema sent to the model
- *mentioned*: async/await and Promise.all map to asyncio.gather; try/catch with typed narrowing maps to except
- *absent*: Hold at reading level; the JD asks for strong TypeScript, so ask the recruiter whether a coding round may be done in Python (open question)

**Requires:** T2, P1 · **Evidence:** JD R1; aisdk-agents (2026-12-15)

## TS2 · W2 · missing · home `vercel:stack.reading-typescript`

**Interviewer question:** How is a chat endpoint wired in Next.js: a route handler returning a streamed response, and a client hook consuming it?

**A strong answer contains (all points):**
- Route handler calls streamText and returns the UI message stream as an SSE response
- Client hook (useChat) keeps messages as typed parts and renders by part type
- Server holds secrets and tools; the client never sees credentials
- Chi has built this shape in AikiCard: reuse as the example

**Points no card teaches yet (write these):**
- *absent*: Route handler calls streamText and returns the UI message stream as an SSE response
- *absent*: Client hook (useChat) keeps messages as typed parts and renders by part type
- *mentioned*: Server holds secrets and tools; the client never sees credentials
- *mentioned*: Chi has built this shape in AikiCard: reuse as the example

**Requires:** U1, TS1 · **Evidence:** aisdk-stream (2026-12-15)

