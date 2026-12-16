# Vercel Agent: company and product brief (read before the call)

Sources and dates are in `catalog/raw/company.md` (section letters below). Everything here was read on 2026-12-15 from Vercel's own pages
(blog and docs, fetched as raw markdown) unless marked "estimate" or "unknown". Revenue, headcount and culture are the weak parts.

## 1. The company in six lines (G)
- Sells hosting and runtime for web apps and now agents: Functions on Fluid compute, Sandbox, Workflow, AI Gateway, Observability, plus the open-source
  Next.js, AI SDK, Workflow SDK, eve. Positioning today: "agentic infrastructure for every app and agent" (about page); "AI Cloud" in Sept 2025.
- Pricing is usage metered (active CPU, provisioned memory, invocations, tokens); Pro $20 per seat per month plus usage. Agent work is billed as the model's
  token price with no markup plus $0.25 per million tokens.
- Funding: Series F $300M at $9.3B post-money on 2025-09-30 (Accel, GIC) plus a ~$300M tender. Revenue is NOT published; Sacra estimates ~$305M ARR end-2025
  and ~$700M annualised in Nov 2026 (estimate). Headcount: unknown (an aggregator says ~700, unverified). No credible layoff report found.
- Named customers: OpenAI, PayPal, Ramp, Supreme (JD); Rillet, Rogo, Klaviyo, Delphi, Tailscale (case studies). PayPal is on the list: Chi can say so.
- 2026 news: Ship 2026 (SF, London, Berlin, NYC): Python on Vercel GA, Daemons, Drives, Connect GA, AI SDK 7, Agent Stack, eve; eve 1.0 GA 2026-11-17;
  Better Auth acquired 2026-07-07 (agent identity); Stakpak (an open-source DevOps agent team) joined mid-July (secondary sources only); Security Review beta 2026-11-02.
- Culture: no official values page was reachable. What shows in public: Vercel builds its own agents on its own platform and writes them up (d0, lead agent,
  community agent, support agent "Vertex": 91% of tickets in the Ship 2026 recap (Oct), 92% in the eve launch post (2026-11-17)). The JD asks for people who learn fast and build UI "without waiting for a designer".

## 2. What the Vercel Agent is and how it works (A)
Surfaces: dashboard chat, Slack (`@Vercel`), GitHub, CLI. Skills: Code Review, Investigations, Security Review, Installation (opens a PR), Flag cleanup, Chat. Public beta, Pro and Enterprise.
- **Code Review**: runs on PR open/push/ready; starts from the diff, reads surrounding code and `AGENTS.md`/`CLAUDE.md`; runs focused tests and type checks in a Sandbox
  to confirm a finding and validate the suggested fix; posts GitHub review comments with a link to the fix in the dashboard (the fix is not pushed to the PR).
  Repo guidelines are "context, not instructions". Says openly it "can miss issues or suggest incorrect changes". Unknown: model, number of passes, ranking, false-positive rate.
- **Investigations**: triggered by Observability anomaly alerts (Medium and High severity only; needs Observability Plus). Queries logs and metrics around the alert time,
  looks for correlated changes (deployments, traffic shift), history and change attribution, writes a summary and next steps; results stream live; "Investigate Again" re-runs.
  Cost scales with the log and metric volume it reads. Unknown: tool schema, how logs are sampled to fit context, accuracy numbers.
- **Permissions (the part the team writes about most, F1)**: the agent is its own principal `vercel-agent`, read-only by default (all `read:` scopes, auto-approved).
  Anything more needs a PLAN the user approves: intent -> tasks -> scopes -> short-lived scoped token, checked by the platform per API call, not by the prompt.
  The runtime re-checks the plan is still active before it picks a credential; a stopped plan fails even if the token has not expired. GitHub PRs are scoped to one repo.
  Admitted gaps: scopes are coarser than plan text ("naming deployment X in a plan does not restrict the token to that deployment"); the model may request too little or too much;
  read-only access can still leak sensitive config; build logs can carry prompt injection.
- **Safety thesis (blog 2026-07-21)**: trust lives in the system, not the model; immutable deployments make a bad change a rollback away; generated code runs in a Sandbox copy of the project.
- **Likely stack, by inference only** (Vercel never says the Agent is built on these): AI SDK `ToolLoopAgent` or `WorkflowAgent` for the loop, Workflow SDK for durability,
  Sandbox for code, AI Gateway for models, eve conventions for skills/subagents/approvals. The JD itself lists durable state, sandboxes, skills, Slack/dashboard/CLI.

## 3. The building blocks, with the numbers that matter (B-F)
- **Sandbox**: one Firecracker microVM per sandbox with its own kernel (not a container), root/sudo inside, Docker and FUSE work. Persistent by default (filesystem snapshotted on stop, resumed on next call).
  Default timeout 5 min; session cap 45 min Hobby, 24 h Pro/Ent; Pro max 8 vCPU / 16 GB, 10,000 concurrent. Egress is open by default; a firewall with domain and CIDR policy and
  credential brokering injects secrets on the way out so code can use but not read them. Billing is Active CPU only while code runs ($0.128/h) plus memory ($0.0212/GB-h).
  Residual risk Vercel admits: shared hardware side channels; the $1M challenge found a Linux kernel zero-day reachable from inside the VM (an upstream kernel defect; fix status not stated in the post I read), $242k bounties.
- **Workflow SDK**: `"use workflow"` function is re-run from the top on every resume against an event log, so it must be deterministic (Date and random are fixed); `"use step"` functions do the real work,
  retry 3 times by default, are at-least-once (use the stable `stepId` as idempotency key); `FatalError` stops retrying, a retry-after error class sets the delay; `sleep` and hooks suspend with no compute; payloads end-to-end encrypted (AES-256-GCM, per-run key).
  Runs on Vercel Functions + Vercel Queues; "4 billion steps and 700 million runs". Limits (K3): 25,000 events per run on the default runtime (unlimited on opt-in QuickJS), 200 event writes/s per run, 50 MB payload, 2 GB per run, and replay of the workflow function must finish within 240 s; run duration and sleep unbounded. `durable-harness` logs intent before and outcome after each model/tool call.
- **AI SDK**: agent = model + tools + loop; `ToolLoopAgent` stops by default after 20 steps; `prepareStep` swaps model, active tools, prunes/compacts context; tool approval states; subagents get their own context window;
  `WorkflowAgent` makes the same loop durable; `useChat` streams to the UI. AI SDK 7 (2026-06-25) adds typed tool context (secrets scoped per tool), total/step/chunk/tool timeouts, `uploadSkill`, `HarnessAgent`; it also powers "code mode" via the Run SDK (QuickJS sandbox, host functions, resumable approval; process-level, not VM-level, isolation). Skills in eve load only when their description matches ("progressive disclosure").
- **AI Gateway**: one endpoint, OpenAI- and Anthropic-compatible, provider order and model fallbacks, budgets (HTTP 402 when exceeded), request logs with every routing attempt, prompt caching, BYOK.
- **Fluid compute**: many invocations share one instance (not a microVM per request), Active CPU billing makes waiting on LLMs cheap (AI Gateway: CPU rate for <8% of runtime). Function limits: duration default 300 s, max 800 s on Pro/Enterprise and up to 1800 s in beta; 4 GB / 2 vCPU max (K6).
- **Observability**: logs, request traces, metrics, anomaly alerts (Plus); CLI `vercel logs`, `vercel metrics`.

## 4. How Vercel and competitors think about the hard part (F, I): five arguments to be able to make
1. Fewer tools can beat more: d0 went from ~17 tools to one bash tool in a sandbox: 4/5 -> 5/5 success, 3.5x faster on only five queries (small n; works because the data layer was already good documentation).
2. Separate the agent from the code it writes: harness and generated code on different compute, secrets injected at the network layer, narrow tools, not "customer_id" parameters.
3. Verify before reporting: Bugbot (8 parallel passes, majority vote, validator model, dedupe), CodeRabbit (sandbox verification scripts), Vercel (Sandbox test run), Security Review ("rechecks each finding").
4. Investigation architecture evolves workflow DAG -> single agent -> hypotheses in parallel with an independent verifier (Resolve; Datadog Bits uses a hypothesis tree and states validated/invalidated/inconclusive).
   Failure modes they name: context saturation, one reasoning process confirming its own theory, summarising all tool output in one prompt.
5. Measure with evals that read traces: Vercel's pyramid (0 / 1 / 2+ LLM calls), pass@k vs pass^k, a "don't act" task, verifiers protected from agent writes; Cursor's resolution rate; Datadog's labelled real incidents.

## 5. Good questions for the call (each ties to something above)
- How does the unified agent choose which skill to load, and where does dynamic skill injection run (in the Workflow step, in the Sandbox, in the harness)? (public docs say nothing)
- What are the eval gates before a prompt or skill change ships to Investigations and Code Review; what is the resolution-rate analogue?
- How are plan scopes refined when a scope is broader than the plan text (the deployment-X gap)?
- How large is the team and how does it split between Code Review, Investigations, Support and Chat? Which language does the Agent codebase use (the JD says TypeScript strong, Python fine)?

## 6. Least certain (do not repeat as fact)
Revenue and headcount; the 1800 s function limit is beta; Stakpak details and any link to the evals post authors; the "agentic infrastructure" rename date; that the Agent runs on eve/WorkflowAgent; any Vercel "values"; the d0 benchmark generality.

## 7. JD line by line (official_jd.md, updated 2026-12-14)

| JD line (Software Engineer, Vercel Agent) | What I found (section in company.md) | Status |
|---|---|---|
| "agentic systems that investigate, diagnose, and fix production issues on their own, including 500 errors, build failures, performance regressions, and security anomalies" | Investigations (A3, F8), build-failure fix and cost trace examples (A4), Security Review (F7), Datadog/Resolve designs (I) | Covered; internals of the Vercel loop unknown |
| "multi-step agent workflows that coordinate tools, APIs, and sandboxed code execution, with durable state that survives crashes and timeouts" | Workflow SDK mechanics and limits (C), `WorkflowAgent`, durable-harness (F3, F11), Sandbox (B), eve (D) | Covered; limits now known (K3, K4, K6). Unknown: how the Agent itself uses Workflow |
| "skills and tool integrations that teach the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS, ... lifecycle of a web app" | Skills format (D, F12); plan scopes per resource (F1); and now the lifecycle (K7): build pipeline, cache key, 8 build-failure classes, deployments/preview/production/instant rollback (with its env-var and auto-assignment gotchas), domains/DNS/TLS misconfigurations and holds, CDN cache statuses and reasons, ISR failure behaviour, regions and cold starts, runtime error codes (504/500/502/503), log caps and retention, alert definitions | Covered at docs depth, each as "what goes wrong and how it shows in logs"; not covered: Firewall/WAF, Rolling Releases, Edge/Routing Middleware internals, how the Agent itself calls these APIs (unknown) |
| "polished experiences in Slack, the dashboard, and the CLI without waiting for a designer" | Slack surface rules (thread context, team scoping, Sign in with Vercel, no Slack Connect), dashboard plan approval UI, CLI `vercel` docs search; eve channels; `useChat` (A4, F11) | Partial; no public design/UX write-up of the Agent UI found |
| "infrastructure for dynamic skill injection ... new capabilities at runtime without a redeploy and loads each one only where it's needed" | Only the eve convention (markdown skill, loaded when its description matches), Agent Plugins standard, skills.sh (D, F12) | Gap: Vercel has published nothing on its own injection infrastructure; unknown |
| "7+ years ... strong TypeScript ... Deep Python experience is a great fit too" | Python is first-class on the platform: Python on Vercel GA, `vercel-sandbox` Python SDK, AI Gateway Python, AI SDK is TypeScript-first (B, F10, F11) | Covered; Python version of AI SDK exists only as a gateway integration page (not read) |
| "moving into new technologies ... hire for how quickly you learn" | Culture signals only (H) | Gap: nothing checkable; behavioural, low priority per scope |
| "strong product and UI sense ... how an AI interaction feels" | Plan-approval flow, streaming investigation view, 50 free messages/day, approval fatigue argument in F1 | Partial |
| "full-stack ... infrastructure, CI/CD, observability, and how large-scale web apps run" | Fluid, Functions, Observability, Gateway on Fluid, Security Review on deployments, Workflow on Queues (C, F10) | Partial; CDN, DNS and CI/CD internals not read |
| Bonus: agentic systems in production, demo vs reliable system | d0 and lead-agent lessons, eval pyramid, Resolve and Bugbot failure tables (A6, E, I) | Covered |
| Bonus: LLM APIs, prompt engineering, RAG | AI Gateway/AI SDK 7; retrieval over code and logs: Code Review reads surrounding code, Investigations query logs and metrics, d0 and the Knowledge Agent Template replace embeddings with filesystem + `grep` in a Sandbox (K1: $1.00 to $0.25 per call, no eval method given; failure mode "confidently returns the wrong chunk") | Covered; scale limits of grep-over-files and recall on paraphrases are unknown |
| Bonus: Vercel / Next.js / modern deployment | Next.js 16 line, Fluid, Functions limits (G, F10) | Covered at overview depth |
| Bonus: sandboxed execution, container orchestration, secure multi-tenant systems | Sandbox isolation, network boundary, credential brokering, side channels, $1M challenge, Run SDK (B, F5, F6, F13) | Covered; Hive internals not read |
| Role context: "unifying these into a single agent", "reviews code with deep production context", "support agent that resolves the majority of customer issues" | Unification: JD and 2026-07-21 post only; support agent Vertex numbers (A6); no architecture for either | Partial; unknown how unification is built |
| Comp/location: hybrid NYC 3 days; SF base $232k-$348k "Staff level IC and above" (JD) | Verbatim in official_jd.md | Covered |
