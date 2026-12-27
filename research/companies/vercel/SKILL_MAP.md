# Vercel · Software Engineer, Vercel Agent (NYC): skill map

Local research, gitignored, never commit. Built 2026-12-15 from the job posting (`catalog/raw/official_jd.md`), the three sibling postings, Vercel's own docs and blog posts (list at the end; every page read on 2026-12-15), `catalog/CATALOG.md` for what is known about the loop, and the trellis vault (14,159 indexed cards). Tables below are computed by `tools/skillmap_build.py`, not by hand.

## How to read this

- **A leaf is a question an interviewer could ask**, followed by what a strong answer must contain, one line each. It is not a topic label. Chi is a backend engineer, not an ML researcher: every leaf lists `requires` (leaves that teach the terms it uses), and the file is ordered so each leaf comes after what it requires (a script checks this).
- **Weight 1-5** = how likely it is asked x how central it is to this role. Chi's scope sets the weights: practical coding, system design and product sense high; behavioural low; TypeScript syntax low (he codes in Python), but AI SDK concepts stay.
- **Status** (judged by reading the candidate cards, see the last section for how): **covered** = at least two cards that teach the answer; **thin** = one card or only a part; **missing** = no card found. Each non-covered leaf says why it is thin or missing.
- **Cards**: up to ten card ids (`domain:id`); domains are the vault folder names (`ai-eng`, `ai-dev`, `ai-literacy`, `llm-inference`, `ml-system-design`, `system-design`, `low-level-design`, `bagu`, `python`, `code-core`, `cdn-content`, `k8s`, `test-release`, `sr-craft`, `payments`, `narrative`, `career`).
- **Home**: for thin and missing leaves, the existing node (`domain:node.id`) new cards belong to; `vercel:` nodes are proposed (Vercel-only knowledge: products, the team, the loop). No new domain is proposed beyond `vercel`.
- **Evidence**: `JD Dn/Rn/Bn` = a line of the Vercel Agent posting (table in section 2); source tags (`agent-pr`, `sbx-fw`, ...) are in the Sources list; `CATALOG` = `catalog/CATALOG.md`; `inference` = my reasoning, not a source.

## 1 · Summary

**143 leaves**, total weight **593**. Covered **34**, thin **84**, missing **25**.

| Weight | Covered | Thin | Missing | Leaves | Weight sum |
|---|---|---|---|---|---|
| 5 | 8 | 38 | 12 | 58 | 290 |
| 4 | 15 | 31 | 6 | 52 | 208 |
| 3 | 11 | 14 | 4 | 29 | 87 |
| 2 | 0 | 1 | 3 | 4 | 8 |
| **all** | **34** | **84** | **25** | **143** | **593** |

By area:

| Area | Leaves | Weight | Covered | Thin | Missing | Weight still uncovered (thin + missing) |
|---|---|---|---|---|---|---|
| F Foundations for a backend engineer: how an LLM call works | 6 | 20 | 3 | 3 | 0 | 10 |
| T Tool calling and the agent loop | 12 | 51 | 4 | 6 | 2 | 34 |
| C Context engineering and skills | 7 | 30 | 3 | 3 | 1 | 18 |
| M MCP | 3 | 12 | 1 | 2 | 0 | 8 |
| S Sandboxed execution and isolation | 8 | 36 | 0 | 7 | 1 | 36 |
| D Durable execution and workflows | 9 | 38 | 2 | 7 | 0 | 29 |
| R Retrieval over code, logs and docs | 5 | 20 | 2 | 3 | 0 | 14 |
| E Evals for agents | 8 | 36 | 2 | 5 | 1 | 28 |
| G Guardrails, prompt injection and authority | 5 | 23 | 1 | 4 | 0 | 18 |
| O Observability, cost, latency, gateway | 5 | 19 | 1 | 4 | 0 | 16 |
| I Incident investigation | 10 | 41 | 2 | 5 | 3 | 34 |
| K AI code review and coding agents | 6 | 27 | 1 | 4 | 1 | 24 |
| B Builds, deployments, release | 4 | 16 | 1 | 2 | 1 | 12 |
| N Web runtime: serverless, CDN, DNS, rendering | 6 | 25 | 3 | 2 | 1 | 13 |
| U Streaming, chat surfaces, generative UI | 6 | 25 | 0 | 3 | 3 | 25 |
| Q Product sense for AI features | 6 | 27 | 2 | 3 | 1 | 18 |
| P Python practical coding | 13 | 54 | 5 | 7 | 1 | 33 |
| TS TypeScript reading (low weight) | 2 | 4 | 0 | 0 | 2 | 4 |
| V Vercel facts | 6 | 26 | 0 | 2 | 4 | 26 |
| Y System design problems | 12 | 53 | 1 | 9 | 2 | 50 |
| H Behavioural (low weight) | 4 | 10 | 0 | 3 | 1 | 10 |

**80/20 cut.** The smallest set of leaves, taken heaviest first, that carries 80% of the weight (478 of 593) is **105 leaves**: covered 23, thin 64, missing 18. The weight-5 leaves alone are 58 leaves carrying 290.

- **Existing cards to study** (cited on thin leaves in the cut): 184 cards; across all leaves 325 distinct cards are cited.
- **New cards to write** (estimate: missing leaf 4 cards at weight 5, 3 at weight 4, 2 below; thin leaf 3 at weight 5, 2 below): **232** for the cut, **286** for every leaf.
- New cards by home domain: ai-eng 132, ml-system-design 35, vercel 34, ai-dev 21, python 17, sr-craft 16, narrative 10, cdn-content 9, test-release 4, low-level-design 3, code-core 3, system-design 2.

## 2 · Job posting, line by line

Every duty and requirement of the Vercel Agent posting and the leaves that answer it. A gap is stated in the last column.

| JD line | Leaves | Gap or caveat |
|---|---|---|
| About: 'investigates incidents before you see them' | I1, I2, I3, R4, C2, E5, Y1, V1 | Vercel's own investigation loop is not public (V1). |
| About: 'fixes failing builds' | I6, K4, K5, B1, B2, Y12 | No public description of the fix-and-validate loop beyond 'tests and type checks in the sandbox'. |
| About: 'reviews code with deep production context' | K1, K2, K3, K4, E4, R3, Y2 | How production context is attached to a review is not public; K2 is reasoned. |
| About: 'answers questions about your running app with the authority of someone who has read the logs' | R4, C2, I9, F5, Q4, V6 | — |
| About: 'automated code review on every PR' | K3, Y2, V1 | — |
| About: 'AI-driven investigation of production anomalies' | I3, Y1, V1 | — |
| About: 'intelligent support agent that resolves the majority of customer issues without human intervention' | R5, Y9, Q3 | Support-agent internals unknown. |
| About: 'conversational code generation' | K5, Y11 | GAP: no leaf on v0-style generation (prompt to app); only adjacent coding-agent leaves. |
| About: 'unifying these into a single agent that appears pervasively across surfaces (dashboard, CLI, Slack, and many more)' | U4, U5, U6, Y5 | — |
| About: 'multi-step reasoning, code execution in sandboxed environments, and taking real actions on your behalf' | T1, T3, T8, T9, F6, S1, S2, T7, G3, G4 | — |
| About: 'hybrid, 3 in-office days per week in New York City' | — | Logistics, no leaf. |
| Do: 'agentic systems that investigate, diagnose, and fix production issues on their own, including 500 errors, build failures, performance regressions, and security anomalies' | I1, I5, I6, I8, I10, I7, Y1 | Security anomalies is thin (I10). |
| Do: 'multi-step agent workflows that coordinate tools, APIs, and sandboxed code execution, with durable state that survives crashes and timeouts' | T3, T4, D1, D2, D3, D5, D9, S1, P5, Y4, V3 | — |
| Do: 'the skills and tool integrations that teach the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS, and the full lifecycle of a web app' | Y10, V6, B1, N1, N2, N4, I5, T5, C4, M3 | Vercel's error-code list and retention periods not read. |
| Do: 'polished experiences in Slack, the dashboard, and the CLI without waiting for a designer' | U1, U2, U3, U4, U5, Q1, Q6, TS2 | No coding-round evidence for any surface. |
| Do: 'infrastructure for dynamic skill injection ... picks up new capabilities at runtime without a redeploy and loads each one only where it's needed' | C4, C5, C3, G2, Y6 | Vercel's mechanism unpublished; Y6 is design reasoning. |
| Need: '7+ years ... strong TypeScript skills. Deep Python experience is a great fit too' | P1, P2, P3, P4, P5, P12, TS1, TS2 | TypeScript depth deliberately not drilled (Chi); coding-round language unknown: ask. |
| Need: 'a track record of moving into new technologies, domains, or roles and doing well there' | H1, H4 | — |
| Need: 'strong product and UI sense ... how an AI interaction feels' | Q1, Q2, Q3, Q4, Q5, U2 | — |
| Need: 'full-stack experience and a working knowledge of infrastructure, CI/CD, observability, and how large-scale web apps run' | B1, B2, B3, B4, N1, N3, N4, N5, N6, I4, O1, V6, Y12 | — |
| Bonus: 'agents in production ... the difference between a demo and a system that works reliably at scale' | T8, E1, E2, E3, E7, O1, O2, H2 | — |
| Bonus: 'LLM APIs (Anthropic, OpenAI, etc.), prompt engineering, or RAG' | F1, F2, F3, R1, R2, R5, O4 | — |
| Bonus: 'Vercel, Next.js, or the modern web deployment ecosystem' | V1, V2, V3, V4, V5, N2, N5, TS2 | Next.js internals thin (N5). |
| Bonus: 'sandboxed execution environments, container orchestration, or secure multi-tenant systems' | S1, S2, S3, S4, S5, S6, S7, G2, Y3, V2 | Container orchestration (scheduling a microVM fleet) only in S7/Y3 and the k8s deck; no dedicated leaf. |

Sibling postings read for context (not this role): **Agentic Infrastructure** (AWS, Terraform, DynamoDB, build and deploy services at millions of builds a day, on-call) maps to B1, B2, Y12 and N-area only; Terraform, DynamoDB and AWS are gaps. **Agent Auth** (OAuth 2.x, OIDC, scoped time-bound agent credentials) maps to G3 only, which is thin. **AI Gateway** (rate limits, failover, caching, unified billing) maps to O4 and Y8, both covered.

Reported question families (`catalog/CATALOG.md`) and the leaves that prepare each:

| CATALOG family | Leaves |
|---|---|
| V1 rate limiter / hit counter | P12, P13 |
| V2 build a small feature under time | Q6 |
| V3 values, deep dive, executive chat | H1, H2, H3, H4 |
| V4 Vercel-platform system design | Y12, B1, N3 |
| A1 agent loop from scratch | T3, T4, P8 |
| A2 tool schema and errors as data | T5, T6, F3, P7 |
| A3 retries, timeouts, idempotency | T7, D3, D4, P2 |
| A4 durable execution, leases, state machines | D1, D2, D5, D9, P5, P11 |
| A5 context management, 50 MB tool result | C1, C2, C7, P10 |
| A6 sandboxes and multi-tenancy | S1, S2, S3, S4, S5, S6, S7 |
| A7 design a coding / background agent | Y11, T11 |
| A8 design an incident-investigation agent | Y1, I1, I2, I3, E5 |
| A9 design an AI code-review bot | Y2, K1, K2, K3, K4 |
| A10 evals | E1, E2, E3, E4, E5, E6, E7, E8, Y7 |
| A11 injection, permissions, approvals | G1, G2, G3, G4 |
| A12 skills, dynamic loading, AGENTS.md | C4, C5, C6, Y6 |
| A13 MCP | M1, M2, M3 |
| A14 multi-agent | T11 |
| A15 retrieval over code, logs, docs | R1, R3, R4, R5 |
| A16 streaming, chat, Slack, CLI surfaces | U1, U2, U4, U5, U6, P4 |
| A17 product sense, build and defend | Q1, Q2, Q3, Q4, Q6 |
| A18 observability and tracing of agents | O1, O2, O3 |

## 3 · The 80/20 cut in study order

Heaviest leaves first, within a weight in file order (which respects `requires`). Existing cards to review are on the leaf; new-card needs are in section 6.

| Leaf | W | Status | Question (short) |
|---|---|---|---|
| T1 | 5 | thin | When do you build a fixed workflow and when an agent? What is the simplest thing that works? |
| T2 | 5 | covered | A model can only output text. How does tool calling let it act? Draw one full round trip. |
| T3 | 5 | thin | Live coding: write the agent loop in Python against a model client, with two tools, a step limit and tests tha… |
| T5 | 5 | thin | How do you design a tool for an agent? What makes models call tools badly? |
| T7 | 5 | thin | Which tools may the agent run on its own and which need approval? How do side effects survive retries? |
| C1 | 5 | covered | The agent's context fills up during a long task. What do you put in the window and what do you do when it is n… |
| C2 | 5 | thin | A tool returns 40 MB of logs. How do you let the agent use them without blowing the window? |
| C4 | 5 | thin | What is a skill, how does an agent load it, and how is it different from a tool, an MCP server and a context f… |
| C5 | 5 | missing | Skills or an always-loaded AGENTS.md: which gets the agent to use framework knowledge it was not trained on, a… |
| S1 | 5 | thin | Why does an agent that runs generated code need a sandbox, and what exactly are you defending against? |
| S2 | 5 | thin | Container, gVisor, microVM: compare them as an isolation boundary for untrusted code, and say why Vercel Sandb… |
| S3 | 5 | missing | How do you stop untrusted code in a sandbox from exfiltrating data over the network, and where does a domain a… |
| S4 | 5 | thin | The agent needs to call GitHub and the model API from inside the sandbox. How do you give it access without gi… |
| D1 | 5 | covered | A 40-minute agent run crashes at step 8, or a deploy happens mid-run. What should have been built so it does n… |
| D2 | 5 | thin | How does replay-based durable execution work, and what must your workflow code never do? |
| D3 | 5 | thin | Steps are retried and can run more than once. How do you keep side effects correct? |
| D5 | 5 | thin | The agent needs a human's approval, hours or days later. How does a durable workflow wait, and what must you c… |
| R3 | 5 | thin | How should an agent find the relevant code in a large repository: embeddings, grep, a code graph, or all three… |
| R4 | 5 | thin | How does an agent retrieve from logs and metrics, which are not documents? |
| E1 | 5 | thin | You are asked to make an agent reliable. Where do you start measuring? |
| E2 | 5 | thin | Do you grade an agent on its final result or on its steps? |
| E3 | 5 | thin | Your agent passed 4 of 5 runs. Is it reliable? Explain pass@k and pass^k. |
| E4 | 5 | missing | How do you evaluate an AI code reviewer? |
| E5 | 5 | thin | How do you evaluate an incident-investigation agent? |
| G1 | 5 | covered | What is prompt injection, and why is an agent with tools especially exposed? |
| G2 | 5 | thin | A review or investigation agent reads attacker-controlled text (a PR diff from a fork, a stack trace with user… |
| G4 | 5 | thin | Design the approval flow for an agent that can change production resources. |
| I1 | 5 | thin | Production error rate just spiked. Walk me through how you find the cause, and how an agent would do the same. |
| I2 | 5 | thin | How do you tie a regression to a specific change? |
| I5 | 5 | thin | A serverless web app returns 500s. What are the possible causes, and how do you tell them apart? |
| I6 | 5 | missing | A deployment build fails. How do you diagnose and fix it automatically, and when should the agent stop? |
| K1 | 5 | thin | What separates a useful AI review comment from noise, and how do you keep precision high? |
| K2 | 5 | missing | What context does a code reviewer need beyond the diff, and how do you assemble it within a budget? |
| K3 | 5 | thin | Design the GitHub side of a PR-review bot. |
| K4 | 5 | thin | How do you validate an AI-suggested fix before showing it? |
| B1 | 5 | thin | Explain how a git push becomes a live deployment on a platform like Vercel, and how rollback works. |
| N1 | 5 | covered | How does serverless compute work, what are cold starts, and why do functions overload databases? |
| N2 | 5 | missing | What does Vercel's Fluid compute change compared with classic serverless, and why does it suit agents? |
| U1 | 5 | thin | Stream a model's answer to a browser: protocol, partial structures, cancel and reconnect. |
| U4 | 5 | missing | Build the agent into Slack. What are the constraints and the design? |
| U6 | 5 | missing | One agent, many surfaces. How do you structure it so dashboard, Slack and CLI stay consistent? |
| Q1 | 5 | thin | What makes an AI interaction feel good, and how would you build one without a designer? |
| Q2 | 5 | covered | When should the agent act on its own and when ask first? |
| Q3 | 5 | thin | How would you measure whether the agent is working? |
| P1 | 5 | thin | Live coding: fan out N async calls with a concurrency limit, per-call timeout, partial failure handling and cl… |
| P2 | 5 | covered | Live coding: a retry helper with exponential backoff, jitter, Retry-After and an error classifier, testable wi… |
| P4 | 5 | thin | Live coding: parse a streamed model response (SSE or newline-delimited JSON) where chunks split frames mid-way… |
| P5 | 5 | thin | Live coding: a tiny durable step runner. Steps record results in a journal so a crashed run resumes without re… |
| P12 | 5 | covered | Live coding: count hits per key over time and return the total in a window; then a rate limiter. Say what happ… |
| V1 | 5 | missing | What do you know about Vercel Agent? |
| V2 | 5 | missing | What do you know about Vercel Sandbox, concretely? |
| V3 | 5 | thin | What do you know about Vercel Workflows and the Workflow SDK? |
| Y1 | 5 | missing | Design a production-investigation agent: an anomaly alert fires, and within minutes the customer sees a root-c… |
| Y2 | 5 | thin | Design an AI code-review bot used on millions of pull requests. |
| Y3 | 5 | thin | Design a sandbox service that runs untrusted code for thousands of customers' agents. |
| Y5 | 5 | missing | Design one agent that works in the dashboard, Slack and the CLI. |
| Y6 | 5 | thin | The agent must pick up new skills at runtime without a redeploy and load each only where needed. Design the in… |
| Y10 | 5 | thin | Design the tool and skill set that teaches the agent how the Vercel platform works: deployments, functions, lo… |
| F1 | 4 | covered | You call an LLM API once. Walk me through what happens between your request and the tokens you get back, and w… |
| F3 | 4 | thin | How do you get an LLM to return JSON your code can parse, and what still goes wrong? |
| T4 | 4 | thin | The model returns three tool calls in one turn. How do you run them, and when must you not run them in paralle… |
| T6 | 4 | covered | A tool call fails or the model sends bad arguments. What does the loop do next? |
| T8 | 4 | covered | An agent run took 60 steps and cost far more than expected. What controls do you build in? |
| T10 | 4 | missing | You have 17 specialised tools and the agent is slow and brittle. What would you try? |
| T11 | 4 | covered | When do you split work across subagents, and what do you pay for it? |
| C3 | 4 | covered | What does prompt caching cache, why does the order of the prompt matter, and what breaks it in an agent loop? |
| M1 | 4 | covered | What is MCP, what problem does it solve, and how does it relate to plain tool calling? |
| M2 | 4 | thin | You connect 20 MCP servers. What breaks, and what is the security posture? |
| M3 | 4 | thin | Live coding: write a small MCP server in Python that exposes two tools. What must it get right? |
| S5 | 4 | thin | What limits and lifecycle controls does a sandbox service need so one run cannot hurt the fleet or the bill? |
| S6 | 4 | thin | Sandbox state: ephemeral or persistent? How do snapshots and warm pools cut startup and setup time? |
| S7 | 4 | thin | You run sandboxes for thousands of customers' agents. What do you build for fairness, isolation and cost attri… |
| S8 | 4 | thin | When should the agent write and run code instead of calling tools, for example analysing a big dataset? |
| D4 | 4 | covered | Design the retry policy for an agent's steps. |
| D6 | 4 | thin | You deploy new code while runs are in flight. What happens to them? |
| D9 | 4 | thin | A worker's lease expires but the old worker is still running. How do you stop two workers from writing? |
| R5 | 4 | thin | A support agent answers from product docs and must resolve most tickets without a human. How do you make it gr… |
| E6 | 4 | covered | LLM-as-judge: how do you make it trustworthy? |
| E7 | 4 | covered | Turn production failures into a regression suite that gates releases. |
| G3 | 4 | thin | The agent acts on behalf of a user in a multi-user team. How do you scope its authority? |
| G5 | 4 | thin | How do you keep secrets and customer data out of prompts, logs and model outputs? |
| O1 | 4 | thin | How do you trace an agent run so you can debug a bad answer a week later? |
| O2 | 4 | thin | Estimate and control the cost of an agent per run and per tenant. |
| O3 | 4 | thin | Where does the time go in an agent run, and how do you make it feel fast? |
| O4 | 4 | thin | What does an LLM gateway do for you, and how should fallbacks behave? |
| I3 | 4 | thin | Design anomaly detection for error rates and usage. What is the baseline, what makes an alert fire, and how do… |
| I7 | 4 | covered | When should the agent act (roll back, disable a flag) and when only recommend? |
| I9 | 4 | missing | What does a good investigation report look like? |
| K5 | 4 | thin | How should an agent open a pull request on a user's behalf? |
| B2 | 4 | missing | Environment variables and secrets in builds and at runtime: what can go wrong? |
| B4 | 4 | covered | How do you release safely: flags, canary, rollback? |
| N3 | 4 | covered | How does a CDN cache dynamic web apps: keys, TTL, stale serving and invalidation? |
| N4 | 4 | thin | Point a custom domain at a deployment. What DNS records are involved and why can it take time to work? |
| N5 | 4 | thin | Next.js rendering modes: static, server-rendered, incremental, streaming. What runs where, and what breaks? |
| U2 | 4 | thin | How should a chat UI show tool calls, long-running work and approvals? |
| Q4 | 4 | covered | The agent gives a wrong or uncertain answer. What does the user see? |
| Q5 | 4 | missing | You have 4 weeks and three surfaces. What would you build first for the unified agent? |
| Q6 | 4 | thin | Build a small feature in an hour or two while the interviewer watches, judged like a pull request. What do you… |
| P3 | 4 | missing | Live coding: call an HTTP API from Python with httpx or aiohttp. What do you configure and what do you test? |
| P6 | 4 | covered | Live coding: read a large log file, group errors by fingerprint, and report top groups with counts and first/l… |
| P7 | 4 | thin | Live coding: parse and validate structured model output into typed objects, and retry with the validation erro… |
| P8 | 4 | thin | Live coding: test an agent loop with no network, no sleeping and deterministic randomness. |
| P13 | 4 | covered | Live coding: a cache with TTL expiry and LRU eviction, then a task queue with concurrency limits and retries. |
| V4 | 4 | thin | How does the AI SDK's agent loop terminate, and what can you change between steps? |
| V6 | 4 | missing | What can an agent read from Vercel's observability, and how? |

Reading order for a one-week sprint should follow the file order below, not this table, because later leaves need earlier ones; this table says what to protect if time runs out.

## 4 · Full taxonomy

### F · Foundations for a backend engineer: how an LLM call works

#### F1 · You call an LLM API once. Walk me through what happens between your request and the tokens you get back, and what you are billed for.

**W4 · covered** · requires nothing

A strong answer contains:
- Text becomes tokens; the prompt (system, history, tool definitions, retrieved text) and the output share one context window
- Generation is autoregressive: prefill reads the whole prompt once, then decode emits one token at a time, each step conditioned on everything before it
- Stops on end-of-sequence, max_tokens or a stop sequence; a cut-off at max_tokens is a different failure from a natural stop
- Billing is per input token and per output token (output costs more); the model keeps no memory, so every call resends the history

- **Cards:** `llm-inference:li-basics-generation-loop-autoregressive-loop` `llm-inference:li-basics-generation-loop-stop-conditions` `ai-literacy:ail-use-context-window-no-memory-resend` `ai-eng:aie-context-what-fills-window` `ai-eng:aie-cost-model-formula`
- **Status reason:** All four points taught; cost card gives input/output pricing, stop-conditions card gives finish_reason length vs stop. (verified by reading the cards in full)
- **Note:** Every agent question assumes it.
- **Evidence:** JD B2 'LLM APIs (Anthropic, OpenAI, etc.)'

#### F2 · The same prompt gives different answers on different runs. Is that a bug, and how do you make an agent as repeatable as it can be?

**W3 · covered** · requires F1

A strong answer contains:
- Sampling (temperature, top-p) picks from a probability distribution; it is by design, not a bug
- Temperature 0 narrows but does not remove it: batching, floating-point order and silent provider model updates still change outputs
- Pin the model version, fix sampling settings, use a seed only where the API has one
- Consequence for the team: judge an agent on many trials (pass^k), not on one run

- **Cards:** `ai-literacy:ail-quirks-nondeterminism-sampling` `ai-eng:aie-sampling-temperature` `ai-eng:aie-sampling-pin-down-output` `ai-dev:aid-non-determinism` `ai-eng:aie-silent-model-change-response`
- **Status reason:** Points 1-3 taught (pinning via the added silent-model-change card); point 4 only hinted (tests as arbiter in aid-non-determinism), pass^k is taught under E3. Kept covered because E3 owns it. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Consequence for the team: judge an agent on many trials (pass^k), not on one run
- **Card problems:** `ai-literacy:ail-quirks-nondeterminism-sampling`: Cited cards never state pass^k or judging on many trials; leaf point 4 rests on E3 cards. Also the cited set lacks pinning a dated model snapshot; aie-silent-model-change-response teaches it and should be cited.
- **Note:** Leads into evals (E3).
- **Evidence:** inference: standard probe for agent reliability

#### F3 · How do you get an LLM to return JSON your code can parse, and what still goes wrong?

**W4 · thin** · requires F1

A strong answer contains:
- Three levels: ask in the prompt; JSON mode; schema-constrained decoding (the sampler masks tokens that would break the grammar); tool-call arguments are the same idea
- Constrained decoding guarantees syntax, not meaning: a valid enum value can still be the wrong one
- Still validate in code (pydantic) and on failure send the validation error back as feedback for one or two retries
- Truncation at max_tokens and refusals produce invalid or empty output; handle both explicitly

- **Cards:** `ai-eng:aie-structured-outputs-four-layers` `ai-eng:aie-structured-outputs-json-mode` `ai-literacy:ail-use-structured-output-constrained-decoding` `python:craft-validated-construction-5-parse-dont-validate`
- **Status reason:** Mechanism of constrained decoding is well taught; validate-then-retry-with-error-feedback and refusal handling are not taught in any card found. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Still validate in code (pydantic) and on failure send the validation error back as feedback for one or two retries
  - *mentioned*: Truncation at max_tokens and refusals produce invalid or empty output; handle both explicitly
- **Card problems:** `python:craft-validated-construction-5-parse-dont-validate`: Teaches parse-at-the-boundary with a plain dict, not validating LLM output with pydantic or feeding the validation error back to the model for a retry; weak fit for point 3.; `ai-eng:aie-structured-outputs-json-mode`: Truncation at max_tokens taught; refusals producing empty output are not mentioned anywhere (grep found only RAG/safety refusals).
- **Home:** `ai-eng:t06.structured-outputs-constrained-decoding-guardrai`
- **Note:** Agents depend on it for tool arguments.
- **Evidence:** JD B2 'prompt engineering'; inference

#### F4 · What is an embedding, what is it good for in an agent product, and what can it not do?

**W3 · thin** · requires F1

A strong answer contains:
- A model maps text to a vector so that similar meaning gives nearby vectors; search is nearest-neighbour by cosine or dot product
- Good for fuzzy matching of questions to docs, dedup of similar errors or tickets, clustering
- Bad at exact identifiers (error codes, request ids, version numbers) and at negation; pair with keyword search
- Index must be rebuilt or updated when the corpus changes, and the embedding model fixes the vector space

- **Cards:** `ai-literacy:ail-use-vector-search-embedding-model` `ai-eng:aie-hybrid-search-why` `ai-eng:aie-index-freshness-update` `ai-literacy:ail-use-vector-search-where-it-fails`
- **Status reason:** Point 3 and 4 taught (negation, exact ids, model version fixes the space, via the added where-it-fails card); dedup/clustering uses of embeddings only implied (grep: no card). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Good for fuzzy matching of questions to docs, dedup of similar errors or tickets, clustering
- **Home:** `ai-eng:t01.embedding`
- **Note:** Backs R-area.
- **Evidence:** JD B2 'retrieval augmented generation (RAG)'

#### F5 · Why do models invent things, and which defences actually reduce it for an agent that reads logs and code?

**W3 · thin** · requires F1

A strong answer contains:
- The model predicts plausible text, not verified facts; a missing fact is filled in
- Defences: ground in retrieved or tool-fetched evidence, require citations to specific lines or ids, verify claims by running a tool, let the model say 'not found'
- Temperature 0 is not a defence
- For incident work the output must point to evidence a human can open in one click (see I9)

- **Cards:** `ai-literacy:ail-use-hallucination-why-models-make-things-up` `ai-literacy:ail-use-hallucination-four-defenses`
- **Status reason:** Mechanism, defences and temp 0 taught; one-click evidence for incident work is not taught here (depends on I9 in group 2). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: For incident work the output must point to evidence a human can open in one click (see I9)
- **Card problems:** `ai-eng:aie-rag-failure-seven-points`: Cited for F5 but is a RAG failure table, only tangentially about why models invent; the first two ail cards carry the leaf.
- **Home:** `agentic-system-design:agents.investigation`
- **Evidence:** inference

#### F6 · When do you turn on a reasoning model or a large thinking budget, and what does it cost?

**W3 · covered** · requires F1

A strong answer contains:
- Reasoning models spend hidden output tokens thinking first; good for multi-step diagnosis and planning, wasteful for lookups and formatting
- Thinking tokens are billed as output and add latency before the first visible token
- Set effort per step (prepareStep-style): high for planning/root-cause, low for extraction
- Thinking text is not a faithful trace of the real computation; do not audit with it

- **Cards:** `ai-eng:aie-reasoning-budget-tradeoff` `ai-literacy:ail-models-reasoning-overthink-unfaithful` `ai-literacy:ail-models-reasoning-challenge`
- **Status reason:** Four points taught; per-step effort is taught as per-task tiers (prepareStep is Vercel-specific wording, not needed). (verified by reading the cards in full)
- **Evidence:** inference

### T · Tool calling and the agent loop

#### T1 · When do you build a fixed workflow and when an agent? What is the simplest thing that works?

**W5 · thin** · requires F1

A strong answer contains:
- Workflow: code decides the path (chain, route, parallelise, orchestrator-workers, evaluator-optimiser); agent: the model decides the next step in a loop
- Start with one call, then a workflow, and only move to an agent when the path cannot be written down in advance
- Agents cost more latency, money and reliability (errors compound per step), so the reason must be flexibility the task really needs
- Vercel's own lesson: pick tasks with 'low cognitive load and high repetition' and keep a human on the consequential decision

- **Cards:** `ai-literacy:ail-agents-loop-workflow-vs-agent` `ai-eng:aie-workflow-five-patterns` `ai-eng:aie-workflow-pattern-match` `bagu:bagu-project-deepdive-2-why-agent`
- **Status reason:** Points 1-3 taught well; Vercel's 'low cognitive load, high repetition' lesson is absent (grep: 0 hits). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel's own lesson: pick tasks with 'low cognitive load and high repetition' and keep a human on the consequential decision
- **Card problems:** `bagu:bagu-loop-react-planning-1-agent-vs-workflow`: About 3.5k characters including a large svg and a business-scenario section; the core answer is in the first paragraph. Not wrong, just long.
- **Home:** `ai-eng:t04.workflow-patterns-prompt-chaining-routing-parall`
- **Note:** Opens most agent rounds.
- **Evidence:** JD 'multi-step reasoning'; blog-learned 2026

#### T2 · A model can only output text. How does tool calling let it act? Draw one full round trip.

**W5 · covered** · requires F1

A strong answer contains:
- You send tool definitions (name, description, JSON-schema parameters); the model replies with a call request (tool name + arguments + call id), not the result
- Your code executes it, appends a tool-result message carrying the same call id, calls the model again; the model then answers or asks for another call
- Client-executed vs provider-executed tools; tool_choice (auto, required, a named tool, none) steers whether it must call
- Tool definitions cost tokens on every request

- **Cards:** `ai-literacy:ail-use-tool-calling-round-trip` `ai-literacy:ail-use-tool-calling-client-server-tool-choice` `ai-eng:aie-tool-function-calling` `bagu:bagu-tool-calling-mcp-1-fc-chain`
- **Status reason:** Round trip, tool_choice values, client vs server tools and token cost all taught. (verified by reading the cards in full)
- **Note:** Foundation of everything in T.
- **Evidence:** JD D2 'coordinate tools, APIs'

#### T3 · Live coding: write the agent loop in Python against a model client, with two tools, a step limit and tests that need no real LLM.

**W5 · thin** · requires T2

A strong answer contains:
- Skeleton: messages list; while step < max_steps: response = model(messages, tools); append the assistant message; if no tool calls: return the text
- For each tool call: look up by name, validate arguments against the schema, execute (with timeout), append a tool message with the matching call id; unknown tool or bad arguments become an error observation, not an exception
- Termination by no-more-calls, max steps, token or cost budget, or a dedicated 'finish' tool; on a limit return partial work and say it stopped
- Test with a scripted fake model that returns a fixed sequence of tool calls; assert on the message transcript, not on prose
- Keep model, tools and loop as separate seams so each can be faked (injected clock, injected model)

- **Cards:** `low-level-design:ai-agent-loop-stop-and-transcript` `low-level-design:ai-agent-loop-budgets` `low-level-design:lcp-tool-call-agent-contract-rules` `low-level-design:lcp-tool-call-agent-state-and-invariant` `bagu:bagu-loop-react-planning-5-write-react`
- **Status reason:** Loop concept, stop conditions and budgets taught; no card shows the code skeleton (messages list, call-id matching, timeout), a scripted fake model, or seams for model and tools. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Skeleton: messages list; while step < max_steps: response = model(messages, tools); append the assistant message; if no tool calls: return the text
  - *mentioned*: For each tool call: look up by name, validate arguments against the schema, execute (with timeout), append a tool message with the matching call id; unknown tool or bad arguments become an error observation, not an exception
  - *absent*: Test with a scripted fake model that returns a fixed sequence of tool calls; assert on the message transcript, not on prose
  - *mentioned*: Keep model, tools and loop as separate seams so each can be faked (injected clock, injected model)
- **Card problems:** `python:craft-seams-for-testing-4-inject-not-patch`: Teaches injecting a clock; fine for the seam idea but nothing about faking an LLM client.
- **Home:** `low-level-design:ai.agent-loop`
- **Note:** Chi's scope: practical coding is the high-weight round; Python.
- **Evidence:** JD D2; inference from agent-engineer interview banks (Section B pending)

#### T4 · The model returns three tool calls in one turn. How do you run them, and when must you not run them in parallel?

**W4 · thin** · requires T3

A strong answer contains:
- Independent read-only calls (three log queries) run concurrently with asyncio.gather or a TaskGroup under a semaphore; results go back matched by call id, in any order
- Calls that depend on each other cannot be in the same turn; calls with side effects on the same resource are serialised or rejected
- One failure must not cancel its siblings' results: return per-call errors (return_exceptions or catch inside each task)
- Each call needs its own timeout; a hung tool must not hold the turn

- **Cards:** `low-level-design:lcp-tool-call-agent-contract-rules` `python:taskgroup-cancels-siblings-on-error-gather-does-not` `python:gather-return-exceptions-true-aggregates` `low-level-design:concurrency-asyncio-gather-taskgroup`
- **Status reason:** No card is about parallel tool calls; the generic asyncio gather/TaskGroup semantics are taught in python cards (usable for point 3), one sentence on parallel calls in the tool_choice card. Dependent calls, same-resource serialisation, per-call timeout under a semaphore and call-id matching are not taught. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Independent read-only calls (three log queries) run concurrently with asyncio.gather or a TaskGroup under a semaphore; results go back matched by call id, in any order
  - *mentioned*: Calls that depend on each other cannot be in the same turn; calls with side effects on the same resource are serialised or rejected
  - *absent*: Each call needs its own timeout; a hung tool must not hold the turn
- **Home:** `ai-eng:t04.agent-loop-stop-condition-max-steps-budget`
- **Evidence:** inference: standard follow-up to T3

#### T5 · How do you design a tool for an agent? What makes models call tools badly?

**W5 · thin** · requires T2

A strong answer contains:
- Name and description are the documentation the model reads; state when to use it, preconditions, and what it returns
- Narrow, typed parameters with enums beat free text; a fat 'run_sql' invites over-reach
- Return concise, relevant, identifiable results (ids the next call can use), not raw dumps
- Failure types: invalid tool, invalid parameters (schema catches), valid call with wrong values (hardest)
- Fewer, well-separated tools beat many overlapping ones

- **Cards:** `ai-eng:aie-tool-function-calling` `ai-eng:aie-tool-failure-modes` `ai-literacy:ail-use-tool-calling-failure-modes` `ai-literacy:ail-use-tool-calling-challenge` `bagu:bagu-tool-calling-mcp-5-tool-registry`
- **Status reason:** Description-as-doc, poka-yoke, failure types, tool count taught; result shaping only as truncate/paginate, stable ids for follow-up calls not taught. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Return concise, relevant, identifiable results (ids the next call can use), not raw dumps
- **Home:** `ai-eng:t04.tool-design-agent-computer-interface`
- **Note:** Maps to JD D3 'tool integrations'.
- **Evidence:** JD D3

#### T6 · A tool call fails or the model sends bad arguments. What does the loop do next?

**W4 · covered** · requires T3, T5

A strong answer contains:
- Return the error as the observation so the model can correct itself; keep messages specific ('field x must be one of …')
- Retry only transient errors (429, timeout, 5xx) with backoff and jitter; never retry 4xx or permission errors
- Detect repeated identical failing calls and break the loop or escalate; circuit-break a dead dependency
- Cap total retries per run so one bad tool cannot burn the budget

- **Cards:** `ai-eng:aie-error-as-observation` `ai-eng:aie-error-retry-circuit` `ai-eng:aie-rate-limit-429-retry-fallback` `bagu:bagu-retry-1-what-to-retry` `bagu:bagu-tool-calling-mcp-2-errors-timeout-retry` `low-level-design:ai-agent-loop-tool-failures`
- **Status reason:** Error-as-observation, retryable vs not, backoff and jitter, repeat detection, circuit breaker and retry caps all taught. (verified by reading the cards in full)
- **Evidence:** inference

#### T7 · Which tools may the agent run on its own and which need approval? How do side effects survive retries?

**W5 · thin** · requires T5

A strong answer contains:
- Tier by reversibility: read (auto), reversible write (auto or one-click), irreversible or costly write (explicit approval showing exact target)
- Anything that can be retried or replayed (loop retry, workflow step retry) needs an idempotency key or a check-then-act guard
- Timeout means 'unknown', not 'failed': query the outcome before redoing
- Chi's payments background applies directly: idempotency keys, unknown outcome and reconciliation

- **Cards:** `ai-eng:aie-tool-side-effect-tiers` `ai-eng:aie-tool-idempotency-retry` `ai-eng:aie-hitl-approval-points` `python:craft-idempotency-key-stores-result-1-claim-run-store` `bagu:bagu-tool-calling-mcp-3-write-tools` `low-level-design:lcp-tool-call-agent-reflection-irreversible-restart` `bagu:bagu-timeout-unknown-4-no-support` `system-design:hi-x-unknown-outcome-and-reconciliation-2-compare`
- **Status reason:** Tiers, idempotency keys and unknown-outcome-on-timeout taught; agent-specific reconciliation is only in the payments cards (bagu timeout-unknown, hi-x unknown-outcome) which the leaf should cite; not read in full, so left as mentioned. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Chi's payments background applies directly: idempotency keys, unknown outcome and reconciliation
- **Home:** `ai-eng:t04.tool-idempotency-permissions-side-effect`
- **Evidence:** JD D1 'taking real actions on your behalf'

#### T8 · An agent run took 60 steps and cost far more than expected. What controls do you build in?

**W4 · covered** · requires T3

A strong answer contains:
- Hard limits in code, not in the prompt: max steps, max tokens or dollars per run, wall-clock deadline
- Why: with per-step success p, a 20-step run succeeds with p^20 (0.95 gives about 36%)
- On limit: stop, return what was learned, name what is unfinished, never silently continue
- Detect loops (same call, same arguments) and goal drift; log every step for the trace

- **Cards:** `ai-eng:aie-agent-loop-stop-budget` `ai-eng:aie-agent-compounding-errors` `ai-literacy:ail-agents-reliability-challenge` `ai-eng:aie-quota-budget-exercise` `bagu:bagu-loop-react-planning-4-exit-conditions`
- **Status reason:** Hard limits, 0.95^20 arithmetic, stop-and-report and loop detection all taught. (verified by reading the cards in full)
- **Evidence:** JD B1 'difference between a demo and a system that works reliably at scale'

#### T9 · Plan first or act step by step? When is reflection worth its cost?

**W3 · thin** · requires T3

A strong answer contains:
- Separate planning from execution when steps are costly or irreversible: generate a plan, validate it (tools exist, order is sane, cost is bounded), then execute
- ReAct-style interleaving is cheaper to build and adapts to surprises but drifts on long tasks
- Reflection (critique the last result) helps when a verifier exists (tests, schema); without ground truth it mostly adds tokens

- **Cards:** `ai-eng:aie-agent-planning-decouple` `bagu:bagu-loop-react-planning-1-agent-vs-workflow` `bagu:bagu-loop-react-planning-3-react-vs-plan`
- **Status reason:** Plan-then-validate taught; ReAct trade-off (cheap, adaptive, drifts) only named; reflection helps only with a verifier is hinted (done-check needs checkable evidence) but not stated as a rule. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: ReAct-style interleaving is cheaper to build and adapts to surprises but drifts on long tasks
  - *mentioned*: Reflection (critique the last result) helps when a verifier exists (tests, schema); without ground truth it mostly adds tokens
- **Home:** `ai-eng:t04.agent-planning-planning-execution-reflection-too`
- **Evidence:** inference

#### T10 · You have 17 specialised tools and the agent is slow and brittle. What would you try?

**W4 · missing** · requires T5

A strong answer contains:
- Vercel's own data (d0 text-to-SQL agent): 17 tools replaced by one bash tool over a sandbox holding the semantic layer as files plus an ExecuteSQL tool
- Reported: 274.8s to 77.4s, success 80% (4 of 5) to 100% (5 of 5), tokens about 102k to 61k, steps about 12 to 7 (a five-query sample, small)
- Lesson stated: each tool is a decision made for the model; scaffolding that reimplements ls/grep/cat is a liability once the model is strong
- Condition: the files must be well documented; messy data layers produce faster wrong answers
- When custom tools still win: auth-gated or side-effecting operations, results too big to read, need for structured validation

- **Cards:** `ai-eng:aie-mcp-token-bloat` `ai-eng:aie-tool-function-calling`
- **Status reason:** Vercel d0 (17 tools to bash plus files, numbers) appears nowhere in the vault; grep for d0, semantic layer files, text-to-SQL with bash found nothing. Only the general 'fewer tools, let code execution filter' idea is present. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel's own data (d0 text-to-SQL agent): 17 tools replaced by one bash tool over a sandbox holding the semantic layer as files plus an ExecuteSQL tool
  - *absent*: Reported: 274.8s to 77.4s, success 80% (4 of 5) to 100% (5 of 5), tokens about 102k to 61k, steps about 12 to 7 (a five-query sample, small)
  - *absent*: Lesson stated: each tool is a decision made for the model; scaffolding that reimplements ls/grep/cat is a liability once the model is strong
  - *absent*: Condition: the files must be well documented; messy data layers produce faster wrong answers
  - *mentioned*: When custom tools still win: auth-gated or side-effecting operations, results too big to read, need for structured validation
- **Card problems:** `ai-eng:aie-mcp-token-bloat`: Cited card is about MCP tool-definition bloat and code execution, not Vercel d0 or replacing many tools with bash; it does not support points 1-4.
- **Home:** `ai-eng:t04.tool-design-agent-computer-interface`
- **Note:** Direct evidence of how the team thinks.
- **Evidence:** blog-d0 (read 2026-12-15); JD D3

#### T11 · When do you split work across subagents, and what do you pay for it?

**W4 · covered** · requires T8

A strong answer contains:
- Orchestrator plans and merges; each subagent gets a clean context and only the tools it needs, returns a short summary
- Gains: parallel independent work, keeps the main window free of 50 tool calls of noise, tool isolation
- Costs: tokens multiply, hand-off loses detail, debugging is harder; Anthropic's research system reported large gains on breadth tasks at about 15x tokens
- Do not split tightly coupled work

- **Cards:** `ai-eng:aie-subagent-context-isolation` `ai-eng:aie-multi-agent-when-split` `ai-literacy:ail-agents-multi-agent-orchestrator-workers` `ai-literacy:ail-agents-multi-agent-handoff-loss` `ai-dev:aid-subagents-cost` `bagu:bagu-multi-agent-workflow-1-patterns-recovery`
- **Status reason:** Isolation, parallelism, 15x tokens, hand-off loss and when not to split all taught. (verified by reading the cards in full)
- **Note:** eve (Vercel) models subagents as tools with their own sandbox.
- **Evidence:** blog-eve (2026-12-15); JD 'multi-step'

#### T12 · The user says 'stop' while the agent is mid-run, or the user changes the goal. What should happen?

**W3 · missing** · requires T3, T7

A strong answer contains:
- Cancellation must be cooperative and fast: stop launching new tool calls, cancel in-flight calls where safe, never abandon a half-applied write
- Persist what was done so a follow-up ('continue', 'undo') has context
- Steering messages arriving mid-run are queued and read at the next step boundary
- Vercel's Slack surface: '@Vercel stop' interrupts; AI SDK has a steering-message stream part and a loop that can be extended by queued messages

- **Cards:** none
- **Status reason:** Nothing teaches cooperative cancellation, persisting state for a follow-up, or queued steering messages; aid-steer cards cover a human interrupting Claude Code (Esc, rewind, no undo for external writes), which touches the half-applied-write point only. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Cancellation must be cooperative and fast: stop launching new tool calls, cancel in-flight calls where safe, never abandon a half-applied write
  - *absent*: Persist what was done so a follow-up ('continue', 'undo') has context
  - *absent*: Steering messages arriving mid-run are queued and read at the next step boundary
  - *absent*: Vercel's Slack surface: '@Vercel stop' interrupts; AI SDK has a steering-message stream part and a loop that can be extended by queued messages
- **Home:** `ai-eng:t04.human-in-the-loop-approval-escalation`
- **Evidence:** agent-slack (2026-12-15); aisdk-loop; aisdk-stream

### C · Context engineering and skills

#### C1 · The agent's context fills up during a long task. What do you put in the window and what do you do when it is nearly full?

**W5 · covered** · requires T3

A strong answer contains:
- Goal: the smallest set of high-signal tokens; more is not better (context rot, lost-in-the-middle)
- Four levers: compaction (summarise and continue), clear old tool results, structured notes outside the window, subagents with fresh windows
- Compaction is lossy: FIFO drops the original goal; keep the task statement and constraints pinned
- Order matters for cost: stable prefix first (see C3)

- **Cards:** `ai-eng:aie-context-engineering-budget` `ai-literacy:ail-use-context-engineering-four-techniques` `ai-literacy:ail-agents-context-memory-compaction` `ai-eng:aie-memory-compaction-loss` `ai-literacy:ail-use-context-engineering-agent-gets-dumber` `bagu:bagu-context-compression-1-budget-compact-isolate`
- **Status reason:** Context rot, the four levers, lossy compaction with pinned goal and constraints all taught; ordering for cost taught in the C3 cards. (verified by reading the cards in full)
- **Note:** Core of the role ('context engineering').
- **Evidence:** JD D5 'loads each one only where it's needed'

#### C2 · A tool returns 40 MB of logs. How do you let the agent use them without blowing the window?

**W5 · thin** · requires C1, T5

A strong answer contains:
- Never return raw: tools take filters (time range, deployment id, route, status, level, text query) and return counts and a bounded sample first
- Aggregate before reading: group by error fingerprint, show top N with counts, first/last seen, one example each
- Return a handle plus a summary; a second tool pages or greps the handle on demand; hard byte cap with an explicit 'truncated, N more' marker
- Redact secrets before the text reaches the model (G6)
- Alternative: write the data into a sandbox file and let the agent grep it, so it never enters the window (d0 pattern)

- **Cards:** `ai-literacy:ail-use-context-engineering-four-techniques` `ai-literacy:ail-use-tool-calling-failure-modes` `ai-eng:aie-mcp-token-bloat`
- **Status reason:** The leaf cited no cards. Found only: truncate/paginate/summarise a big result (one line), code execution filters data outside the window, clear old tool results. Filter parameters, error-fingerprint aggregation, handle plus pager and a 'truncated, N more' marker are taught nowhere (grep: 0 hits). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Never return raw: tools take filters (time range, deployment id, route, status, level, text query) and return counts and a bounded sample first
  - *absent*: Aggregate before reading: group by error fingerprint, show top N with counts, first/last seen, one example each
  - *mentioned*: Return a handle plus a summary; a second tool pages or greps the handle on demand; hard byte cap with an explicit 'truncated, N more' marker
  - *mentioned*: Redact secrets before the text reaches the model (G6)
  - *mentioned*: Alternative: write the data into a sandbox file and let the agent grep it, so it never enters the window (d0 pattern)
- **Card problems:** `ai-eng:aie-logging-privacy-retention`: Redaction is taught for logs and inputs before storage, not for tool output on its way into the model; points toward G5 more than C2.
- **Home:** `ai-eng:t04.context-engineering`
- **Note:** The role's central data problem.
- **Evidence:** JD D1/D3 'answers … with the authority of someone who has read the logs'

#### C3 · What does prompt caching cache, why does the order of the prompt matter, and what breaks it in an agent loop?

**W4 · covered** · requires C1

A strong answer contains:
- Providers cache the KV state of an exact prefix; a hit needs an identical prefix, so put stable content (system prompt, tool definitions, skills index) first and volatile content (timestamps, per-user text) last
- In a loop the history only grows at the end, so caching works naturally if you append and never rewrite earlier turns
- Breakers: editing earlier messages, reordering tool definitions, injecting a timestamp at the top, changing the tool list mid-run (inference: also swapping skills in the middle)
- Cache hits are billed at a reduced read rate; writes can cost more; TTL is short

- **Cards:** `ai-eng:aie-prompt-caching-prefix` `ai-eng:aie-prompt-caching-ordering` `ai-literacy:ail-use-prompt-caching-kv-prefix` `ai-literacy:ail-use-prompt-caching-vs-batch`
- **Status reason:** Prefix matching, ordering, append-only history, breakers at each layer, read/write prices and the 5 min or 1 h TTL all taught. (verified by reading the cards in full)
- **Note:** Ties to C6/Y6.
- **Evidence:** AI Gateway docs list caching: 'auto'

#### C4 · What is a skill, how does an agent load it, and how is it different from a tool, an MCP server and a context file?

**W5 · thin** · requires C1, T2

A strong answer contains:
- Open Agent Skills format: a directory with SKILL.md (YAML frontmatter: name up to 64 chars, lowercase-hyphen; description up to 1024 chars saying what it does and when to use it) plus optional scripts/, references/, assets/
- Progressive disclosure: about 100 tokens of name+description per skill loaded at startup; the SKILL.md body (recommended under 5,000 tokens, under 500 lines) loads only when the agent activates it; references and scripts load on demand
- The description is the routing signal: the model decides from it, so vague descriptions mean a skill is never used
- Skill = instructions and procedures (how); tool = executable capability (do); MCP = standard plug for tools and data; context file = always-on rules
- A skill can carry scripts the agent runs, which makes third-party skills a supply-chain risk

- **Cards:** `ai-dev:aid-skills` `ai-literacy:ail-agents-context-memory-four-levers` `ai-literacy:ail-agents-mcp-vs-neighbours` `bagu:bagu-tool-calling-mcp-4-mcp-fc-skills` `ai-dev:aid-supply-chain`
- **Status reason:** Progressive disclosure and the tool/MCP/skill/context-file split taught; frontmatter limits and directory layout, description as the routing signal, and scripts as supply-chain risk are only touched (aid-skills shows one SKILL.md; aid-supply-chain says skills are instructions that can command the agent). No card gives the token numbers or the 64/1024 limits. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Open Agent Skills format: a directory with SKILL.md (YAML frontmatter: name up to 64 chars, lowercase-hyphen; description up to 1024 chars saying what it does and when to use it) plus optional scripts/, references/, assets/
  - *mentioned*: The description is the routing signal: the model decides from it, so vague descriptions mean a skill is never used
  - *mentioned*: A skill can carry scripts the agent runs, which makes third-party skills a supply-chain risk
- **Home:** `ai-dev:t03.skills-slash-commands`
- **Note:** JD names skills three times.
- **Evidence:** skills-spec (read 2026-12-15); JD D3, D5

#### C5 · Skills or an always-loaded AGENTS.md: which gets the agent to use framework knowledge it was not trained on, and why?

**W5 · missing** · requires C4

A strong answer contains:
- Vercel's eval (Next.js 16 APIs not in training data): no docs 53%; skill with default behaviour 53% (never invoked in 56% of cases); skill plus explicit instructions 79%; AGENTS.md with a compressed docs index 100% (index cut from about 40 KB to 8 KB)
- Their explanation (a working theory, not tested): with a skill the agent must decide to look something up and when; an always-present index removes the decision and the sequencing problem
- Wording matters: 'explore the project first, then invoke the skill' beat 'you MUST invoke the skill'
- Costs: the index sits in context every turn; results are from one suite and one vendor, model unnamed
- Takeaway for a skill runtime: make activation reliable (clear descriptions, explicit triggers, or force-load by surface/task) rather than assuming the model will pull

- **Cards:** none
- **Status reason:** Vercel's skills-vs-AGENTS.md eval numbers appear nowhere (grep 53%/79%, 'docs index': 0 hits). The only related content is that CLAUDE.md is always loaded and a skill loads on demand. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel's eval (Next.js 16 APIs not in training data): no docs 53%; skill with default behaviour 53% (never invoked in 56% of cases); skill plus explicit instructions 79%; AGENTS.md with a compressed docs index 100% (index cut from about 40 KB to 8 KB)
  - *mentioned*: Their explanation (a working theory, not tested): with a skill the agent must decide to look something up and when; an always-present index removes the decision and the sequencing problem
  - *absent*: Wording matters: 'explore the project first, then invoke the skill' beat 'you MUST invoke the skill'
  - *absent*: Costs: the index sits in context every turn; results are from one suite and one vendor, model unnamed
  - *mentioned*: Takeaway for a skill runtime: make activation reliable (clear descriptions, explicit triggers, or force-load by surface/task) rather than assuming the model will pull
- **Home:** `ai-dev:t03.skills-slash-commands`
- **Note:** Directly relevant to the JD's dynamic skill injection.
- **Evidence:** blog-agentsmd (read 2026-12-15)

#### C6 · What goes in a context file like AGENTS.md, and what should you delete?

**W3 · thin** · requires C1

A strong answer contains:
- Only what the agent cannot discover by reading the repo: test and build commands, non-obvious conventions, traps; every line is paid for on every task
- Delete what the code already shows, vague exhortations, and stale instructions
- Cross-tool: AGENTS.md is the shared name; Claude Code reads CLAUDE.md and can import AGENTS.md
- Vercel Code Review reads AGENTS.md, CLAUDE.md and CONTRIBUTING.md for affected areas and treats them as context, not instructions

- **Cards:** `ai-dev:aid-ctxfile-what` `ai-dev:aid-ctxfile-prune` `ai-dev:aid-ctxfile-cross-tool`
- **Status reason:** Content rules and cross-tool sharing taught well; Vercel Code Review reading AGENTS.md/CLAUDE.md/CONTRIBUTING.md as context is absent (grep: 0). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel Code Review reads AGENTS.md, CLAUDE.md and CONTRIBUTING.md for affected areas and treats them as context, not instructions
- **Home:** `ai-dev:t03.context-file`
- **Evidence:** agent-pr (2026-12-15)

#### C7 · What state should live outside the context window, and how does a long task survive a context reset?

**W3 · covered** · requires C1

A strong answer contains:
- Three memories: weights, context (short-term), external stores (retrieved on demand)
- Long tasks: progress file, feature list, git history; a new session reads them and continues, instead of trusting a fuzzy summary
- Do not let a later session declare the job done because it sees partial progress

- **Cards:** `ai-eng:aie-memory-three-kinds` `ai-dev:aid-long-task-files`
- **Status reason:** Three memories, progress file, feature list, git and the 'later session declares done' failure all taught. (verified by reading the cards in full)
- **Evidence:** inference

### M · MCP

#### M1 · What is MCP, what problem does it solve, and how does it relate to plain tool calling?

**W4 · covered** · requires T2

A strong answer contains:
- Open protocol: write an MCP server once, any MCP client uses it, so N apps times M tools becomes N plus M
- Server exposes tools (and resources, prompts); the client lists them and the model calls them via normal tool calling
- Tool calling is the message format; MCP is the plug standard; skills are instructions; A2A is agent to agent

- **Cards:** `ai-literacy:ail-agents-mcp-what-and-why` `ai-literacy:ail-agents-mcp-vs-neighbours` `ai-dev:aid-mcp-cli` `bagu:bagu-tool-calling-mcp-4-mcp-fc-skills`
- **Status reason:** N+M, server primitives, stdio/HTTP and the tool-calling/MCP/skill/A2A split all taught; the neighbours card should be cited. (verified by reading the cards in full)
- **Note:** Vercel supports MCP (Observability MCP exists; eve uses MCP connections).
- **Evidence:** JD D3; docs observability 'MCP'

#### M2 · You connect 20 MCP servers. What breaks, and what is the security posture?

**W4 · thin** · requires M1, C1

A strong answer contains:
- Every tool definition occupies the window (about 300 tokens each is a rule of thumb) and more tools mean more mis-selection; load only what the task needs or let code execution discover tools lazily
- Tool descriptions and tool results come from third parties: treat them as untrusted input (tool poisoning, indirect injection)
- Remote servers need real auth with per-user scoped tokens; the model must never see credentials (eve brokers connections so it does not)
- Intermediate results should not round-trip through the model when code can move them

- **Cards:** `ai-literacy:ail-agents-mcp-cost-and-trust` `ai-eng:aie-mcp-token-bloat` `ai-dev:aid-supply-chain`
- **Status reason:** Window cost, mis-selection, untrusted descriptions and results, code execution all taught; per-user scoped tokens and 'the model never sees the credential' only as 'OAuth, smallest scope' (see S4 for the broker idea). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Remote servers need real auth with per-user scoped tokens; the model must never see credentials (eve brokers connections so it does not)
- **Home:** `ai-eng:t04.mcp`
- **Evidence:** blog-eve (2026-12-15)

#### M3 · Live coding: write a small MCP server in Python that exposes two tools. What must it get right?

**W4 · thin** · requires M1, T5

A strong answer contains:
- Declare tools with names, descriptions and JSON-schema input; return structured content and mark errors as errors rather than throwing transport faults
- Choose transport: stdio for a local subprocess, streamable HTTP for remote; remote needs authentication and rate limits
- Keep tool output bounded; paginate; make write tools idempotent and clearly labelled
- Test by calling the server with a client in-process, not through a model

- **Cards:** `ai-literacy:ail-agents-mcp-what-and-why`
- **Status reason:** The leaf cited no cards. Transport choice and tool declaration shape are taught; returning errors as errors, bounded and paginated output, and in-process client tests are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Declare tools with names, descriptions and JSON-schema input; return structured content and mark errors as errors rather than throwing transport faults
  - *absent*: Keep tool output bounded; paginate; make write tools idempotent and clearly labelled
  - *absent*: Test by calling the server with a client in-process, not through a model
- **Home:** `ai-eng:t04.mcp`
- **Note:** Likely practical task for an agent-platform role.
- **Evidence:** inference; Vercel docs mention MCP support (Observability MCP)

### S · Sandboxed execution and isolation

#### S1 · Why does an agent that runs generated code need a sandbox, and what exactly are you defending against?

**W5 · thin** · requires T7

A strong answer contains:
- Threats: generated or injected code reading secrets, calling internal services, exfiltrating data, mining or fork-bombing, escaping to the host, or touching another tenant
- Two layers, both required: file isolation (else a compromised agent escapes and then reaches the network) and network isolation (else it sends your SSH key out)
- Approval prompts alone fail through approval fatigue; a boundary where in-bounds actions run freely and out-of-bounds ones are asked about works better
- Multi-tenant platform adds a third threat the single-user cards do not cover: one customer's code attacking another's, and noisy-neighbour abuse

- **Cards:** `ai-eng:aie-agent-sandbox-two-isolations` `ai-dev:aid-sandbox-permissions` `system-design:hi-pt-coding-contest-platform-4-sandbox` `low-level-design:lcp-tool-call-agent-reflection-untrusted-safeguards` `bagu:bagu-safety-sandbox-1-injection-permission-sandbox`
- **Status reason:** Single-user threat model, two isolations, approval fatigue and fenced boundary are taught; internal-service access and tenant-versus-tenant attacks are not (multi-tenant threat appears only in k8s multitenancy notes, see S7). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Multi-tenant platform adds a third threat the single-user cards do not cover: one customer's code attacking another's, and noisy-neighbour abuse
- **Card problems:** `system-design:hi-pt-coding-contest-platform-4-sandbox`: Three lines; names gVisor/Firecracker without mechanism. Useful only as a pointer.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment.threat-model`
- **Note:** JD B4 'secure multi-tenant systems'; JD D2.
- **Evidence:** JD D2, B4; sbx-sec (2026-12-15)

#### S2 · Container, gVisor, microVM: compare them as an isolation boundary for untrusted code, and say why Vercel Sandbox uses Firecracker.

**W5 · thin** · requires S1

A strong answer contains:
- Container: namespaces (what a process sees) + cgroups (how much it uses) on the shared host kernel; one kernel bug is an escape, so not enough for hostile code
- gVisor: a user-space kernel intercepts syscalls, shrinking the host attack surface at a compatibility and performance cost
- MicroVM (Firecracker): each sandbox gets its own guest kernel on KVM with a minimal device model; the boundary is the hypervisor, boot is milliseconds, and the guest can run privileged workloads (Docker, FUSE, VPN) with sudo
- Remaining limit: tenants share physical hardware, so cache and timing side channels exist; Vercel says no multi-tenant platform eliminates them and mitigates with processor, kernel and hypervisor controls
- Trade-off to state: stronger isolation costs memory per sandbox (a kernel each) and density

- **Cards:** `k8s:k8s-namespaces-cgroups-notes` `k8s:k8s-sandbox-runtimeclass-exam` `k8s:k8s-isolation-layers-notes` `system-design:hi-pt-github-cicd-workflow-8-isolation` `system-design:hi-c-sd-leetcode-b01-sandbox-beyond-containers`
- **Status reason:** Container (shared kernel), gVisor (user-space kernel, syscall cost) and microVM (own kernel, ~100 ms start) are taught via the judge-platform 'beyond containers' card (not cited by the leaf); KVM/device model, privileged guests (Docker, FUSE) with sudo, side channels on shared hardware and per-sandbox memory cost are not taught. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Remaining limit: tenants share physical hardware, so cache and timing side channels exist; Vercel says no multi-tenant platform eliminates them and mitigates with processor, kernel and hypervisor controls
  - *mentioned*: Trade-off to state: stronger isolation costs memory per sandbox (a kernel each) and density
- **Card problems:** `k8s:k8s-sandbox-runtimeclass-exam`: About Kubernetes RuntimeClass plumbing, not why Firecracker; teaches gVisor/Kata only as a table row.; `system-design:hi-sdx-arch-cold-start`: About Lambda cold start; says nothing about isolation strength.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment.isolation`
- **Note:** Likely whiteboard knowledge for this team.
- **Evidence:** sbx-concepts, sbx-sec (read 2026-12-15)

#### S3 · How do you stop untrusted code in a sandbox from exfiltrating data over the network, and where does a domain allowlist fall short?

**W5 · missing** · requires S2

A strong answer contains:
- Modes: allow-all, deny-all (no DNS either), user-defined allowlist; an empty allowlist behaves as deny-all; policies can change on a live session (install dependencies with internet, then lock down before running untrusted code)
- Domain rules read the SNI of the TLS handshake; plain HTTP cannot be filtered by domain; a client can send an allowed SNI with a different Host header (domain fronting), so prefer narrow single-purpose hostnames
- IP allow ranges bypass domain rules and any proxy logic; allowing ranges without domains leaves DNS open for exfiltration
- Stronger control: terminate TLS at a proxy for chosen domains so the request itself can be inspected, rewritten, forwarded to your own proxy or answered directly (403) with ordered, first-match rules
- k8s NetworkPolicy is IP-based and cannot express 'only api.github.com'

- **Cards:** `ai-eng:aie-agent-sandbox-two-isolations` `k8s:k8s-networkpolicy-notes`
- **Status reason:** No card teaches egress modes, SNI-based domain rules, domain fronting, IP-range bypass or TLS-terminating inspection (grep SNI, domain fronting, egress proxy: nothing relevant). The only adjacent content is the Claude Code proxy-with-domain-allowlist paragraph in aie-agent-sandbox-two-isolations. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Modes: allow-all, deny-all (no DNS either), user-defined allowlist; an empty allowlist behaves as deny-all; policies can change on a live session (install dependencies with internet, then lock down before running untrusted code)
  - *absent*: Domain rules read the SNI of the TLS handshake; plain HTTP cannot be filtered by domain; a client can send an allowed SNI with a different Host header (domain fronting), so prefer narrow single-purpose hostnames
  - *absent*: IP allow ranges bypass domain rules and any proxy logic; allowing ranges without domains leaves DNS open for exfiltration
  - *absent*: Stronger control: terminate TLS at a proxy for chosen domains so the request itself can be inspected, rewritten, forwarded to your own proxy or answered directly (403) with ordered, first-match rules
  - *mentioned*: k8s NetworkPolicy is IP-based and cannot express 'only api.github.com'
- **Card problems:** `k8s:k8s-networkpolicy-notes`: Shows ipBlock/pod/namespace selectors but never says it cannot express hostnames; point 5 is only inferable.; `ai-eng:aie-output-exfil-channels`: About rendering images as an exfiltration channel to a browser, not network egress from a sandbox; weak match for this leaf.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment.egress`
- **Evidence:** sbx-fw (read 2026-12-15)

#### S4 · The agent needs to call GitHub and the model API from inside the sandbox. How do you give it access without giving it the secret?

**W5 · thin** · requires S3

A strong answer contains:
- Credential brokering: the egress proxy injects the Authorization header on matching requests, so the token never exists inside the sandbox and cannot be read or exfiltrated by the code
- Scope rules by domain, path, method and query so the injected credential works only for intended calls; end with a rule that rejects everything else
- Because the proxy terminates TLS, the sandbox needs the proxy's CA in its trust store (and containers inside it need it mounted too)
- Prefer short-lived, per-session, least-privilege tokens (Vercel OIDC tokens identify project and sandbox) and audit each use
- Same pattern in Anthropic's Claude Code sandbox: git credentials stay outside, a proxy validates the operation then attaches the real token

- **Cards:** `ai-eng:aie-agent-sandbox-two-isolations` `ai-dev:aid-secrets-where` `low-level-design:lcp-tool-call-agent-reflection-untrusted-safeguards`
- **Status reason:** The brokering pattern (credentials stay outside, a proxy validates then attaches the token) is taught in the two-isolations card, which the leaf does not cite; scoping rules by path/method, the proxy CA in the trust store and per-session OIDC tokens are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Scope rules by domain, path, method and query so the injected credential works only for intended calls; end with a rule that rejects everything else
  - *absent*: Because the proxy terminates TLS, the sandbox needs the proxy's CA in its trust store (and containers inside it need it mounted too)
- **Card problems:** `ai-dev:aid-secrets-where`: Teaches keeping secrets out of prompt/repo/log with env vars and deny rules, not injecting them at an egress proxy; supports only point 4.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment.credentials`
- **Evidence:** sbx-fw, sbx-sec (2026-12-15)

#### S5 · What limits and lifecycle controls does a sandbox service need so one run cannot hurt the fleet or the bill?

**W4 · thin** · requires S2

A strong answer contains:
- Per-sandbox: vCPU and memory caps, disk quota, process count, wall-clock timeout (Vercel: default 5 minutes, extendable; max session 45 minutes on Hobby, 24 hours on Pro/Enterprise; max 8 vCPU on Pro, 32 on Enterprise, 2 GB per vCPU, 64 GB ephemeral disk)
- Per-tenant: concurrent sandboxes (10 Hobby, 10,000 Pro), and a creation-rate quota that ramps with sustained use (150 vCPU/min start, +500/min, cap 5,000) to absorb bursts without letting a new account flood the fleet
- Always stop sandboxes promptly; idle time still costs provisioned memory
- Billing by Active CPU (excludes time waiting for LLM or network) plus provisioned memory is the right model for agents, which mostly wait

- **Cards:** `k8s:k8s-multitenancy-notes` `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`
- **Status reason:** Per-tenant quota and fair queueing are taught generically; per-sandbox resource caps are only a checklist line, and stop-promptly and Active-CPU-plus-memory billing are not taught. Vercel's concrete limits are in no card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Per-sandbox: vCPU and memory caps, disk quota, process count, wall-clock timeout (Vercel: default 5 minutes, extendable; max session 45 minutes on Hobby, 24 hours on Pro/Enterprise; max 8 vCPU on Pro, 32 on Enterprise, 2 GB per vCPU, 64 GB ephemeral disk)
  - *absent*: Always stop sandboxes promptly; idle time still costs provisioned memory
  - *absent*: Billing by Active CPU (excludes time waiting for LLM or network) plus provisioned memory is the right model for agents, which mostly wait
- **Card problems:** `k8s:k8s-multitenancy-notes`: Kubernetes namespace/ResourceQuota view of tenancy; generic quota idea only, nothing about sandbox sessions, vCPU/memory/disk limits or lifecycle.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment.limits`
- **Evidence:** sbx-price, sbx-concepts (read 2026-12-15)

#### S6 · Sandbox state: ephemeral or persistent? How do snapshots and warm pools cut startup and setup time?

**W4 · thin** · requires S2

A strong answer contains:
- Ephemeral: clean slate every run, nothing to leak; persistent (Vercel default): filesystem auto-snapshotted at stop and restored at resume; a sandbox spans many sessions
- Snapshots skip dependency installs (restoring is faster than creating); they expire (Vercel: 30 days after last use by default) and cost storage
- Cold start = boot VM + load runtime + load code; mitigate with pre-warmed pools, snapshots, small images
- Durable data belongs in a database or object store, not in the sandbox filesystem
- Different shapes: a one-shot code interpreter versus a multi-day coding workspace

- **Cards:** `system-design:hi-sdx-arch-cold-start` `k8s:k8s-volume-resize-snapshot-notes`
- **Status reason:** Cold-start composition and mitigations (pre-provisioned, snapshot start, small init) are taught; sandbox persistence model, snapshot expiry/cost and the code-interpreter versus workspace shapes are not. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Ephemeral: clean slate every run, nothing to leak; persistent (Vercel default): filesystem auto-snapshotted at stop and restored at resume; a sandbox spans many sessions
  - *mentioned*: Snapshots skip dependency installs (restoring is faster than creating); they expire (Vercel: 30 days after last use by default) and cost storage
  - *absent*: Durable data belongs in a database or object store, not in the sandbox filesystem
  - *absent*: Different shapes: a one-shot code interpreter versus a multi-day coding workspace
- **Card problems:** `k8s:k8s-volume-resize-snapshot-notes`: Wrong topic: Kubernetes PVC VolumeSnapshot, not a microVM filesystem snapshot or sandbox persistence; do not rely on it.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment.state`
- **Evidence:** sbx-concepts, sbx-price (2026-12-15)

#### S7 · You run sandboxes for thousands of customers' agents. What do you build for fairness, isolation and cost attribution?

**W4 · thin** · requires S5

A strong answer contains:
- Admission control and per-tenant quotas; fair queueing so one tenant's burst does not starve others
- Tenant tags and lifecycle webhooks for attribution and cleanup; usage metered per sandbox, not per request
- Network isolation per sandbox plus egress policy per tenant; optional static egress IPs via a private network so customers can allowlist you
- Honest limit: shared hardware, so side channels cannot be fully excluded
- Observe: CPU and memory per sandbox, creation failures, queue time

- **Cards:** `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness` `ai-eng:aie-quota-budget-exercise` `k8s:k8s-multitenancy-notes` `system-design:hi-sdx-slo-bulkhead-vs-shedding`
- **Status reason:** The leaf cited no cards. Fairness and quota cards (scheduler fairness, bulkhead vs shedding, gateway per-team quota with usage tags) cover points 1-2 in generic form; sandbox-specific attribution webhooks, static egress IPs, hardware side channels and sandbox metrics are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Tenant tags and lifecycle webhooks for attribution and cleanup; usage metered per sandbox, not per request
  - *mentioned*: Network isolation per sandbox plus egress policy per tenant; optional static egress IPs via a private network so customers can allowlist you
  - *absent*: Honest limit: shared hardware, so side channels cannot be fully excluded
  - *absent*: Observe: CPU and memory per sandbox, creation failures, queue time
- **Home:** `ai-eng:t11.multi-tenant-quota-budget-cost-attribution`
- **Evidence:** sbx (2026-12-15)

#### S8 · When should the agent write and run code instead of calling tools, for example analysing a big dataset?

**W4 · thin** · requires S4, C2

A strong answer contains:
- Code lets the agent filter, join and aggregate outside its context window, so a million rows never become tokens
- Results returned to the model are the small answer, which is also cheaper and less injection-prone than pasting data
- Needs a sandbox with data access, resource limits and no unnecessary egress
- Anthropic's code-execution-with-MCP example: tool definitions cut from about 150k to about 2k tokens by exposing tools as a file tree the agent reads on demand
- Vercel documents a large-scale analysis guide using Sandbox plus MCP for the same reason

- **Cards:** `ai-eng:aie-mcp-token-bloat`
- **Status reason:** The leaf cited no cards. aie-mcp-token-bloat teaches code execution over MCP (150k to 2k tokens, filter before the model, 10k rows to 5) and needs a safe execution environment; the Vercel analysis guide is absent and 'run code over a big dataset' as a general agent pattern has no card of its own. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Needs a sandbox with data access, resource limits and no unnecessary egress
  - *absent*: Vercel documents a large-scale analysis guide using Sandbox plus MCP for the same reason
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment.code-vs-tools`
- **Evidence:** sbx page links the guide (2026-12-15)

### D · Durable execution and workflows

#### D1 · A 40-minute agent run crashes at step 8, or a deploy happens mid-run. What should have been built so it does not start over?

**W5 · covered** · requires T8

A strong answer contains:
- Without protection: all in-memory progress is lost and side effects (email, charge, PR) may repeat
- Durable execution persists each step's result; a new process resumes from the history, skipping completed steps
- Store: step number, inputs, model outputs and tool results (never re-sample the model on resume), idempotency keys of external actions, cumulative cost and step count
- Long calls do not belong in a request thread: return a job id, run async, poll or push

- **Cards:** `ai-eng:aie-durable-execution-basics` `ai-eng:aie-durable-execution-checkpoint-design` `ai-eng:aie-async-long-calls`
- **Status reason:** Loss without protection, event-history resume, checkpoint contents (never re-sample), job id plus poll all taught. (verified by reading the cards in full)
- **Note:** JD D2: 'durable state that survives crashes and timeouts'.
- **Evidence:** JD D2

#### D2 · How does replay-based durable execution work, and what must your workflow code never do?

**W5 · thin** · requires D1

A strong answer contains:
- Workflow code orchestrates; every effect (LLM call, API, DB write) is a step/activity whose result is appended to an event log
- On resume the workflow function re-runs from the top; completed steps return their recorded results instead of executing again, rebuilding local variables
- Hence workflow code must be deterministic: no wall-clock time, random numbers, network or map-order dependence outside steps; put them in steps
- Vercel Workflow DevKit expresses this with 'use workflow' (orchestrator in a restricted sandbox) and 'use step' (full Node access, retried, result recorded)

- **Cards:** `ai-eng:aie-durable-execution-basics`
- **Status reason:** Replay, event log and the determinism rule are taught in aie-durable-execution-basics (not cited); the cited cards do not teach it. The 'use workflow'/'use step' directives are in no card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel Workflow DevKit expresses this with 'use workflow' (orchestrator in a restricted sandbox) and 'use step' (full Node access, retried, result recorded)
- **Card problems:** `system-design:hi-sd-temporal-6-architecture`: Cluster architecture (frontend, history, matching, outbox), not replay or determinism; does not support points 1-3.; `system-design:hi-sd-temporal-8-when-to-use`: Selection signals for interviews, not how replay works.
- **Home:** `ai-eng:t04.durable-execution-checkpoint`
- **Evidence:** wf-con (2026-12-15)

#### D3 · Steps are retried and can run more than once. How do you keep side effects correct?

**W5 · thin** · requires D2, T7

A strong answer contains:
- At-least-once execution is the contract; make every step idempotent (idempotency key, upsert, check-then-act inside one transaction)
- Workflow DevKit defaults: a failing step retries up to 3 times (4 attempts); FatalError stops retrying, the retry-after error class sets the delay before the next attempt
- Unknown outcome after a timeout: query the downstream before redoing
- Compensate partial failure (saga) instead of pretending it is atomic

- **Cards:** `ai-eng:aie-tool-idempotency-retry` `python:craft-idempotency-key-stores-result-1-claim-run-store` `python:craft-saga-idempotent-compensation-5-scales-order-of-steps` `payments:pay-correctness-webhooks-events-ordering-replay` `ai-eng:aie-durable-execution-basics`
- **Status reason:** At-least-once, idempotency keys, unknown outcome and saga compensation taught; Workflow DevKit retry defaults (3 retries, FatalError, retry-after) absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Workflow DevKit defaults: a failing step retries up to 3 times (4 attempts); FatalError stops retrying, the retry-after error class sets the delay before the next attempt
- **Card problems:** `python:craft-saga-idempotent-compensation-5-scales-order-of-steps`: ATM withdraw/reverse example; fine for compensation order, but it is the only saga card cited and says little about when compensation itself fails.
- **Home:** `ai-eng:t04.durable-execution-checkpoint`
- **Note:** Chi's strongest story.
- **Evidence:** wf-con FAQ (2026-12-15)

#### D4 · Design the retry policy for an agent's steps.

**W4 · covered** · requires D3

A strong answer contains:
- Classify errors: transient (retry), permanent (fail fast, feed back to the model), rate-limited (honour Retry-After)
- Exponential backoff with jitter and a cap; jitter as an injected parameter for tests
- Budget retries per run; dead-letter or escalate after the limit
- Do not retry non-idempotent calls without a key

- **Cards:** `bagu:bagu-retry-1-what-to-retry` `low-level-design:errors-retry-backoff-jitter` `python:craft-retry-backoff-dead-letter-3-clock-not-sleep` `low-level-design:api-error-contract-retryable` `ai-eng:aie-error-retry-circuit` `ai-eng:aie-error-as-observation`
- **Status reason:** Error classes, backoff with jitter (jitter injected), retry limit then escalate and no retry without a key all taught. (verified by reading the cards in full)
- **Evidence:** inference

#### D5 · The agent needs a human's approval, hours or days later. How does a durable workflow wait, and what must you check when it resumes?

**W5 · thin** · requires D2

A strong answer contains:
- Create a hook or webhook with a token and await it; the workflow suspends and consumes no compute; sleep() works the same way for timers
- Race the approval against a timeout (Promise.race with sleep in the JS API) and define what happens on timeout (leave pending, do not act)
- The token routes the payload but does not authenticate the sender: verify the approver's identity and authority for this action, and that the request still matches what they reviewed
- Record the approval separately from the execution
- Same idea as Temporal signals; edge cases: signals to finished workflows, duplicates

- **Cards:** `system-design:hi-c-sd-temporal-y02-signal-semantics` `system-design:hi-c-sd-multi-step-processes-n09-temporal-deployment` `ai-eng:aie-hitl-approval-points`
- **Status reason:** Waiting on a signal without compute and Temporal signal edge cases are taught; racing approval against a timeout, authenticating the approver and checking the request still matches what was reviewed, and recording approval separately are not (G4 may cover part). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Race the approval against a timeout (Promise.race with sleep in the JS API) and define what happens on timeout (leave pending, do not act)
  - *absent*: The token routes the payload but does not authenticate the sender: verify the approver's identity and authority for this action, and that the request still matches what they reviewed
  - *mentioned*: Record the approval separately from the execution
- **Card problems:** `ai-eng:aie-hitl-approval-points`: About when to ask a human, not how a durable workflow waits for one.
- **Home:** `ai-eng:t04.human-in-the-loop-approval-escalation`
- **Evidence:** wf-con 'Hook' and FAQ (2026-12-15)

#### D6 · You deploy new code while runs are in flight. What happens to them?

**W4 · thin** · requires D2

A strong answer contains:
- Replay needs the same code that wrote the history, so a changed workflow can break old runs
- Options: pin each run to the deployment that started it (Vercel default: skew protection), version the workflow, or migrate
- Rolling back does not stop runs pinned to the bad deployment; cancel them explicitly, and runs on a deleted deployment never finish
- Check which deployments still consume compute

- **Cards:** `system-design:hi-c-sd-multi-step-processes-x05-deploy-workflow-change`
- **Status reason:** Replay mismatch, versioning, patched() and Worker Versioning pinning are taught for Temporal; Vercel skew protection, rollback not stopping pinned runs and deleted deployments are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Rolling back does not stop runs pinned to the bad deployment; cancel them explicitly, and runs on a deleted deployment never finish
  - *absent*: Check which deployments still consume compute
- **Home:** `ai-eng:t04.durable-execution-checkpoint`
- **Evidence:** wf-con 'Skew Protection' (2026-12-15)

#### D7 · A run has tens of thousands of events. What breaks and how do you fix it?

**W3 · thin** · requires D2

A strong answer contains:
- Replay cost grows with history; hitting the cap fails the run (Workflow limit: 25,000 events per run)
- Fixes: continue-as-new (start a fresh run carrying state), child workflows, or snapshotting the interpreter state; Vercel's QuickJS runtime snapshots after 1,000 events and is exempt from the cap
- Keep payloads small; store big blobs outside and pass references

- **Cards:** `system-design:hi-c-sd-temporal-b02-history-limit` `system-design:hi-c-sd-multi-step-processes-x11-history-growth`
- **Status reason:** Replay cost and the Temporal 51,200 limit, continue-as-new and ids-instead-of-blobs are taught (the last in x11, not cited); Vercel's 25,000 cap, child workflows and interpreter snapshotting are not. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Fixes: continue-as-new (start a fresh run carrying state), child workflows, or snapshotting the interpreter state; Vercel's QuickJS runtime snapshots after 1,000 events and is exempt from the cap
- **Card problems:** `system-design:hi-c-sd-temporal-x06-bottleneck`: About scaling History service and DB writes when latency rises, not event-count blowup of a single run; marginal.
- **Home:** `ai-eng:t04.durable-execution-checkpoint`
- **Evidence:** wf-con QuickJS (2026-12-15)

#### D8 · Workflow, queue, cron or a plain background job: how do you choose?

**W3 · thin** · requires D2

A strong answer contains:
- Workflow: several steps whose results must survive crashes, waits from minutes to months, or pauses for an event
- Queue: independent jobs that each need reliable delivery with retries; cron: start work on a schedule (and a schedule can start a workflow)
- Plain function: finishes inside one request and may be repeated freely; Vercel Functions cap duration (300s default, 800s on Pro, 1800s extended beta)

- **Cards:** `system-design:hi-sd-temporal-8-when-to-use` `system-design:hi-tt-job-scheduler-cron-history` `ai-eng:aie-async-long-calls`
- **Status reason:** Workflow vs queue and cron are taught; when a plain function suffices and Vercel's function duration caps are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Plain function: finishes inside one request and may be repeated freely; Vercel Functions cap duration (300s default, 800s on Pro, 1800s extended beta)
- **Home:** `ai-eng:t11.orchestration-pipelines-queue-workflow-engine-as`
- **Evidence:** wf FAQ, fluid (2026-12-15)

#### D9 · A worker's lease expires but the old worker is still running. How do you stop two workers from writing?

**W4 · thin** · requires D2

A strong answer contains:
- A lease alone is not mutual exclusion: a paused or partitioned worker can wake after expiry and write stale results
- Fencing token: a monotonically increasing number issued with each lease; the storage layer rejects writes carrying an older token, so the check lives where the write happens
- Database lease table as a task queue: claim with a conditional update, renew while working, expire and requeue; at-least-once delivery means steps must be idempotent
- Explicit run states (planning, awaiting approval, executing, result unknown) make recovery after a crash a lookup, not a guess

- **Cards:** `system-design:hi-c-sd-dealing-with-contention-b02-fencing-token` `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing` `system-design:hi-c-sd-long-running-tasks-b01-lease-queue`
- **Status reason:** Lease limits, fencing tokens and the DB-lease claim/renew/requeue pattern are taught thoroughly; explicit run states as a recovery aid only appear as pending/done in the checkpoint card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Explicit run states (planning, awaiting approval, executing, result unknown) make recovery after a crash a lookup, not a guess
- **Home:** `ai-eng:t04.durable-execution-checkpoint`
- **Evidence:** CATALOG A4 (4 first-hand reports); inference for Vercel

### R · Retrieval over code, logs and docs

#### R1 · Where does a RAG system fail, and what do you check first when an answer is wrong?

**W3 · covered** · requires F4

A strong answer contains:
- Seven points: bad parsing or chunking, missing the right chunk (recall), right chunk ranked low, too much noise in the window, stale or conflicting sources, the model ignoring context, no 'I don't know' path
- Diagnose by stage: did retrieval return the evidence? if yes, generation; if no, retrieval
- Measure retrieval separately (recall@k, MRR, nDCG) from answer quality (faithfulness, relevance)

- **Cards:** `ai-eng:aie-rag-failure-seven-points` `ai-literacy:ail-use-rag-where-it-breaks` `ai-eng:aie-retrieval-eval-metrics` `bagu:bagu-rag-pipeline-5-right-retrieval-wrong-answer` `bagu:bagu-rag-eval-update-1-metrics-update-rebuild`
- **Status reason:** Failure stages, retrieval-before-generation diagnosis, and recall@k/MRR/nDCG vs faithfulness all taught. (verified by reading the cards in full)
- **Note:** JD B2 'RAG'.
- **Evidence:** JD B2

#### R2 · Hybrid search and reranking: why is vectors alone not enough, and how do you combine them?

**W3 · covered** · requires F4

A strong answer contains:
- Vector search finds meaning but misses exact tokens (error codes, identifiers); BM25 does the opposite
- Run both, fuse by rank (reciprocal rank fusion), then rerank the top-N with a cross-encoder
- Cost and latency of the rerank step bound N

- **Cards:** `ai-eng:aie-hybrid-search-why` `ai-eng:aie-reranking-two-stage` `ai-literacy:ail-use-rag-hybrid-rerank-numbers` `bagu:bagu-rag-pipeline-3-recall-hybrid-rewrite` `bagu:bagu-rag-pipeline-4-rerank` `ml-system-design:msd-genai-rag-hybrid-rerank`
- **Status reason:** BM25 vs vector, RRF with constant 60, cross-encoder rerank and its latency bound on N all taught (RRF and latency in msd-genai-rag-hybrid-rerank, not cited). (verified by reading the cards in full)
- **Evidence:** inference

#### R3 · How should an agent find the relevant code in a large repository: embeddings, grep, a code graph, or all three?

**W5 · thin** · requires R2, C2

A strong answer contains:
- Chunk code by syntax (functions, classes) with path and symbol metadata, not fixed character windows
- Embeddings help for 'where is X handled' phrased in prose; grep/glob/AST search is exact and cheap for symbols and strings; call graphs answer 'who calls this'
- Agentic retrieval: give the agent search tools and let it iterate (search, read, follow imports) rather than one-shot top-k; this is how coding agents work
- Keep the index fresh on every push; stale code retrieval gives confidently wrong reviews
- For code review the primary context is the diff plus the surrounding files and tests it touches

- **Cards:** `ai-eng:aie-chunking-strategies` `ai-eng:aie-agentic-retrieval-graphrag` `ai-eng:aie-index-freshness-update` `ai-literacy:ail-use-rag-where-it-breaks`
- **Status reason:** Agentic (iterated) retrieval and index freshness taught; code-aware chunking is one phrase ('code uses a dedicated splitter'), embeddings vs grep vs call graph is not compared (grep for call graph / AST search: nothing relevant), diff-plus-neighbours context for review absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Chunk code by syntax (functions, classes) with path and symbol metadata, not fixed character windows
  - *mentioned*: Embeddings help for 'where is X handled' phrased in prose; grep/glob/AST search is exact and cheap for symbols and strings; call graphs answer 'who calls this'
  - *absent*: For code review the primary context is the diff plus the surrounding files and tests it touches
- **Home:** `ai-eng:t03.agentic-retrieval-graphrag`
- **Note:** Core to the review agent.
- **Evidence:** JD 'reviews code with deep production context'; inference

#### R4 · How does an agent retrieve from logs and metrics, which are not documents?

**W5 · thin** · requires C2

A strong answer contains:
- Retrieval here is a structured query, not similarity: filter by time window around the alert, deployment id, route, status, level; aggregate before reading
- Reduce volume with fingerprints: normalise numbers, ids and timestamps out of messages, group identical templates, count, show first/last seen and one example
- Compare windows (now versus same time yesterday; before versus after a deploy) to separate new problems from background noise
- Use metrics for 'when and how big', logs for 'what', traces for 'where in the request'
- Cap results, say what was omitted, and let the agent narrow the query iteratively

- **Cards:** `k8s:k8s-observability-signals-notes` `sr-craft:src-effective-troubleshooting`
- **Status reason:** The leaf cited no cards. Metrics vs logs vs traces and a hypothesis-driven triage loop are taught (Kubernetes framing); structured log queries, error fingerprinting, window comparison and capped results for an agent are in no card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Retrieval here is a structured query, not similarity: filter by time window around the alert, deployment id, route, status, level; aggregate before reading
  - *absent*: Reduce volume with fingerprints: normalise numbers, ids and timestamps out of messages, group identical templates, count, show first/last seen and one example
  - *absent*: Compare windows (now versus same time yesterday; before versus after a deploy) to separate new problems from background noise
  - *absent*: Cap results, say what was omitted, and let the agent narrow the query iteratively
- **Home:** `ai-eng:t03.retrieval-logs-metrics`
- **Note:** Direct to 'answers with the authority of someone who has read the logs'.
- **Evidence:** JD About; inference; obs (2026-12-15)

#### R5 · A support agent answers from product docs and must resolve most tickets without a human. How do you make it grounded and know when to escalate?

**W4 · thin** · requires R2, F5

A strong answer contains:
- Retrieve from versioned docs and past resolved tickets; answer only from retrieved text and cite it; restrict knowledge to context
- Decide to resolve or hand off from retrieval confidence, topic risk (billing, security, data loss), and user frustration; hand off with a summary so the user does not repeat themselves
- Close the loop: thumbs, re-opened tickets and human corrections feed the eval set and the docs
- Measure resolution rate together with wrong-answer rate; a high resolution rate with silent errors is worse than a lower one

- **Cards:** `ai-eng:aie-restrict-to-context` `ai-literacy:ail-use-rag-hybrid-rerank-numbers`
- **Status reason:** Grounding, citation and 'not in the docs' refusal taught; escalation policy (confidence, topic risk, frustration, hand-off summary), feedback loop and resolution rate paired with wrong-answer rate are absent (grep: 0). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Decide to resolve or hand off from retrieval confidence, topic risk (billing, security, data loss), and user frustration; hand off with a summary so the user does not repeat themselves
  - *absent*: Close the loop: thumbs, re-opened tickets and human corrections feed the eval set and the docs
  - *absent*: Measure resolution rate together with wrong-answer rate; a high resolution rate with silent errors is worse than a lower one
- **Card problems:** `ml-system-design:msd-genai-rag-hybrid-rerank`: Retrieval design for document QA, not support-agent grounding or escalation; marginal for this leaf.
- **Home:** `agentic-system-design:agents.support`
- **Note:** JD: 'resolves the majority of customer issues without human intervention'.
- **Evidence:** JD About

### E · Evals for agents

#### E1 · You are asked to make an agent reliable. Where do you start measuring?

**W5 · thin** · requires T8

A strong answer contains:
- Read real traces first (error analysis), name the failure modes, then build evals for the modes that matter; do not start from generic metrics
- Three levels: deterministic checks (0 LLM calls), single-decision evals (1 call), end-to-end tasks (2+); keep most tests cheap
- A task needs an instruction, a fixed starting environment, a verifier and ideally a known-good solution
- Vercel's pyramid post makes the same split and runs trials concurrently in sandboxes

- **Cards:** `ai-eng:aie-error-analysis-how` `ai-eng:aie-eval-three-layers` `ai-eng:aie-eval-three-layers-assign` `ai-eng:aie-evals-three-loops`
- **Status reason:** Error analysis first and the three layers are taught; the anatomy of an agent eval task (instruction, fixed environment, verifier, reference solution) appears only as task/trial/outcome/grader vocabulary, and Vercel's pyramid post is absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: A task needs an instruction, a fixed starting environment, a verifier and ideally a known-good solution
  - *absent*: Vercel's pyramid post makes the same split and runs trials concurrently in sandboxes
- **Home:** `ai-eng:t05.evals-evaluate-debug-change`
- **Evidence:** blog-evals (read 2026-12-15)

#### E2 · Do you grade an agent on its final result or on its steps?

**W5 · thin** · requires E1

A strong answer contains:
- Both: outcome (end state in the environment) for success, transcript (tool calls, order) for diagnosis and for rules like 'never ran destructive command'
- Score each constraint separately; a trial passes only if all pass, so a failed trial shows what broke
- An early wrong step corrupts everything after it, so grade steps as well as the whole
- Prefer verifiable outcomes (tests pass, query returns expected rows) over judge opinions

- **Cards:** `ai-eng:aie-agent-evals-outcome-passk` `ai-literacy:ail-agents-reliability-trajectories` `ai-eng:aie-code-assertions-functional`
- **Status reason:** Outcome vs transcript and verifiable outcomes taught; scoring each constraint separately (all must pass) is absent; first-wrong-step diagnosis is taught in compounding-errors. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Score each constraint separately; a trial passes only if all pass, so a failed trial shows what broke
  - *mentioned*: An early wrong step corrupts everything after it, so grade steps as well as the whole
- **Home:** `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec`
- **Evidence:** blog-evals (2026-12-15)

#### E3 · Your agent passed 4 of 5 runs. Is it reliable? Explain pass@k and pass^k.

**W5 · thin** · requires E2

A strong answer contains:
- pass@k: at least one success in k tries (can it do it at all); pass^k: all k succeed (can you rely on it); with p=0.75, pass^4 is about 32%
- Five trials that all pass mean 'no failure seen yet', not 'never fails'; confidence intervals on small n are wide
- Look per task: an average can hide a task that always fails
- Cost per success must include the failed trials you paid for

- **Cards:** `ai-literacy:ail-agents-reliability-pass-at-k` `ai-literacy:ail-agents-reliability-challenge` `ai-eng:aie-eval-sample-size-ci` `ai-eng:aie-regression-noise`
- **Status reason:** pass@k vs pass^k with numbers and small-sample confidence taught; per-task breakdown only as slices in regression-noise; cost per success including failed trials is absent (grep: 0). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Look per task: an average can hide a task that always fails
  - *absent*: Cost per success must include the failed trials you paid for
- **Home:** `ai-eng:t05.eval-statistical-power-sample-size-confidence-in`
- **Evidence:** blog-evals (2026-12-15)

#### E4 · How do you evaluate an AI code reviewer?

**W5 · missing** · requires E3

A strong answer contains:
- Ground truth: PRs with known, human-confirmed defects (historical bugs, injected bugs, past review comments that were accepted)
- Metrics: precision (share of comments that are real issues; false positives destroy trust), recall on known defects, severity-weighted, comments per PR, and acceptance rate of suggested fixes
- Verify suggestions mechanically: does the proposed patch apply and do tests and type checks pass
- Control noise: dedupe across pushes, cap comments, track 'resolved without change' as a negative signal
- Judge with an LLM only after calibrating against human labels; reviewers asked to 'find problems' always find something

- **Cards:** `ai-dev:aid-reviewer-noise` `ai-eng:aie-judge-biases-exam`
- **Status reason:** No card teaches evaluating a code reviewer (ground-truth PRs, comment precision, recall on known defects, mechanical patch verification); grep for review precision/false positive found nothing. Only noise and judge-bias cards touch points 4-5. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Ground truth: PRs with known, human-confirmed defects (historical bugs, injected bugs, past review comments that were accepted)
  - *absent*: Metrics: precision (share of comments that are real issues; false positives destroy trust), recall on known defects, severity-weighted, comments per PR, and acceptance rate of suggested fixes
  - *absent*: Verify suggestions mechanically: does the proposed patch apply and do tests and type checks pass
  - *mentioned*: Control noise: dedupe across pushes, cap comments, track 'resolved without change' as a negative signal
  - *mentioned*: Judge with an LLM only after calibrating against human labels; reviewers asked to 'find problems' always find something
- **Card problems:** `ai-dev:aid-reviewer-noise`: About how a human should use a reviewer's output, not how to evaluate a reviewer; the 'always finds something' point is the only overlap.; `ai-dev:aid-reviewer-fresh`: About using a fresh-context reviewer; not about evaluating one.
- **Home:** `ai-eng:t05.eval-code-review-agent`
- **Note:** Direct to a shipped Vercel product.
- **Evidence:** JD About; agent-pr; inference

#### E5 · How do you evaluate an incident-investigation agent?

**W5 · thin** · requires E3

A strong answer contains:
- Replay historical incidents with known root cause and the data as it existed at alert time (no leakage from later logs)
- Score: was the true cause in the top-k hypotheses, are cited log lines and metrics real and relevant, time and cost to a conclusion, did it stay read-only
- Count unsupported claims (stated cause with no evidence) separately from wrong claims
- Also test 'no problem' and 'cannot tell' cases: the agent must say it does not know
- Keep regressions: every miss in production becomes a replayable case

- **Cards:** `ai-eng:aie-traces-to-eval-set`
- **Status reason:** The leaf cited no cards. Only the generic 'every production failure becomes a regression case' loop and refusing when there is no evidence exist; historical-incident replay without leakage, scoring of cause/evidence/read-only, and unsupported-vs-wrong claims are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Replay historical incidents with known root cause and the data as it existed at alert time (no leakage from later logs)
  - *absent*: Score: was the true cause in the top-k hypotheses, are cited log lines and metrics real and relevant, time and cost to a conclusion, did it stay read-only
  - *absent*: Count unsupported claims (stated cause with no evidence) separately from wrong claims
  - *mentioned*: Also test 'no problem' and 'cannot tell' cases: the agent must say it does not know
- **Home:** `ai-eng:t05.eval-investigation-agent`
- **Evidence:** inference; JD D1

#### E6 · LLM-as-judge: how do you make it trustworthy?

**W4 · covered** · requires E2

A strong answer contains:
- Biases: self-preference, position, verbosity; use a different judge model, randomise order
- Write a rubric with concrete criteria; version judge model and prompt like code
- Calibrate against human labels (agreement, precision/recall) before using scores
- Prefer code assertions where an exact check exists

- **Cards:** `ai-eng:aie-judge-biases-exam` `ai-eng:aie-judge-prompt-and-scoring` `ai-eng:aie-judge-reliable-practice` `ai-eng:aie-llm-as-judge-notes`
- **Status reason:** Self/position/verbosity bias, rubric and judge versioning, periodic human agreement and code-first all taught. (verified by reading the cards in full)
- **Evidence:** inference

#### E7 · Turn production failures into a regression suite that gates releases.

**W4 · covered** · requires E1

A strong answer contains:
- Pull the full trace of a bad run, annotate where it went wrong, redact, add to the eval set, fix, confirm green, run on every change to prompts, models, tools or retrieval
- Sample traces for review in strata (random plus errors plus low-feedback), not purely at random
- A gate needs noise-aware thresholds: 3 points of change needs about 1,000 samples to distinguish at 95%

- **Cards:** `ai-eng:aie-traces-to-eval-set` `ai-eng:aie-traces-sampling-for-review` `ai-eng:aie-regression-ci-gate` `ai-eng:aie-regression-noise` `bagu:bagu-eval-1-golden-judge-rollout`
- **Status reason:** Trace-to-case loop, stratified sampling and noise-aware gating (1,000 samples for 3 points) all taught. (verified by reading the cards in full)
- **Evidence:** inference

#### E8 · How do you run a thousand agent trials safely and cheaply?

**W3 · thin** · requires E1, S5

A strong answer contains:
- Each trial in a fresh isolated environment with identical starting state (sandbox from a snapshot) so trials do not contaminate each other
- Run concurrently with a cap; route model calls through a gateway for one key, one budget and spend-per-success
- Store transcripts durably for analysis; use reader agents to summarise failures, then confirm by hand
- Vercel's pattern: Harbor on Sandbox, AI Gateway for models, Blob for traces

- **Cards:** `ai-eng:aie-agent-evals-outcome-passk`
- **Status reason:** The leaf cited no cards. Fresh clean environment per trial is taught in aie-agent-evals-outcome-passk; gateway keys/budgets only as the generic gateway and quota cards; concurrency caps, durable transcript store, reader agents and Vercel's Harbor pattern are absent. I did not open aie-gateway-responsibilities in full, only matched it by search. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Run concurrently with a cap; route model calls through a gateway for one key, one budget and spend-per-success
  - *absent*: Store transcripts durably for analysis; use reader agents to summarise failures, then confirm by hand
  - *absent*: Vercel's pattern: Harbor on Sandbox, AI Gateway for models, Blob for traces
- **Home:** `ai-eng:t05.regression-tests-ci-gate`
- **Evidence:** blog-evals (2026-12-15)

### G · Guardrails, prompt injection and authority

#### G1 · What is prompt injection, and why is an agent with tools especially exposed?

**W5 · covered** · requires T2

A strong answer contains:
- Models cannot separate data from instructions; text from a web page, file, log line or tool result can steer the agent
- Direct (user types it) versus indirect (hidden in content the agent reads)
- Lethal trifecta: private data + untrusted content + a way to send data out; remove one leg, do not rely on detection
- Detectors catching 95% is a failing grade in security

- **Cards:** `ai-literacy:ail-agents-security-injection-trifecta` `ai-eng:aie-injection-direct-indirect` `ai-eng:aie-lethal-trifecta-what` `ai-eng:aie-lethal-trifecta-break` `ai-eng:aie-guardrail-detector-limits` `bagu:bagu-safety-sandbox-1-injection-permission-sandbox`
- **Status reason:** Instruction/data confusion, direct vs indirect, lethal trifecta and the 95% argument all taught. (verified by reading the cards in full)
- **Evidence:** JD D1 'taking real actions'

#### G2 · A review or investigation agent reads attacker-controlled text (a PR diff from a fork, a stack trace with user input, a README). How do you keep it safe?

**W5 · thin** · requires G1, S3

A strong answer contains:
- Everything the agent ingests is hostile: PR title and body, code comments, test fixtures, dependency docs, log lines that contain request bodies or headers, even AGENTS.md in a fork
- Break the trifecta: run the analysis in a sandbox with no secrets, no or allowlisted network and read-only repository tokens; only a narrow, validated channel posts the comment
- Treat repo guidelines as context, not instructions (Vercel Code Review does this explicitly); never let content grant tools
- Output handling: do not render model-written links or images that can leak data; escape markdown
- Log which content influenced an action so incidents can be traced

- **Cards:** `ai-dev:aid-injection-repos` `ai-eng:aie-output-exfil-channels` `ai-dev:aid-trifecta-break` `ai-literacy:ail-agents-security-attack-scenario`
- **Status reason:** Hostile inputs, breaking the trifecta in a sandbox and output exfiltration taught; 'repo guidance is context not instructions / content never grants tools' and logging which content influenced an action are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Treat repo guidelines as context, not instructions (Vercel Code Review does this explicitly); never let content grant tools
  - *absent*: Log which content influenced an action so incidents can be traced
- **Card problems:** `ai-eng:aie-output-exfil-channels`: Teaches image/link exfiltration to a browser, not network egress from a sandbox; right for point 4 only.
- **Home:** `ai-eng:t06.direct-indirect-prompt-injection`
- **Evidence:** agent-pr (2026-12-15); inference

#### G3 · The agent acts on behalf of a user in a multi-user team. How do you scope its authority?

**W4 · thin** · requires G1, T7

A strong answer contains:
- Use the caller's own permissions as the ceiling, never a super-user token; Vercel Agent starts from the user's Vercel access and the selected team; for GitHub it uses the app installation's access
- Scope each action: specific resource, operation and time; tokens short-lived and audited; permissions expire when the plan ends
- In a shared channel, thread messages are context, not authorisation: only the requester or an authorised team member may approve
- Delegation standards (OAuth token exchange, on-behalf-of) exist for this; the sibling Agent Auth role is about issuing such credentials

- **Cards:** `ai-eng:aie-excessive-agency` `ai-eng:aie-excessive-agency-audit`
- **Status reason:** Least privilege and acting as the user with downstream authorisation are taught; per-action, per-time scoping and short-lived tokens only implied, shared-channel authorisation and delegation standards absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Scope each action: specific resource, operation and time; tokens short-lived and audited; permissions expire when the plan ends
  - *absent*: In a shared channel, thread messages are context, not authorisation: only the requester or an authorised team member may approve
  - *absent*: Delegation standards (OAuth token exchange, on-behalf-of) exist for this; the sibling Agent Auth role is about issuing such credentials
- **Card problems:** `system-design:hi-sdx-sec-mtls-tokens`: About service-to-service mTLS plus tokens; it does not teach delegation or on-behalf-of authority for an agent. Weak match.
- **Home:** `ai-eng:t06.excessive-agency-least-privilege`
- **Evidence:** agent-perm, agent-slack (2026-12-15); SIB:AUTH

#### G4 · Design the approval flow for an agent that can change production resources.

**W5 · thin** · requires T7, G3

A strong answer contains:
- Read-only by default; reads auto-approved; any write to production resources needs a plan that lists exact targets, operations, scopes and risk
- Approval covers only that plan; a follow-up that changes target or operation produces a new plan; approvals expire; one decision per plan
- Show the diff or effect, not a description; avoid approval fatigue by letting low-risk, reversible actions pass inside a boundary
- Audit trail naming the human, the plan and the system event; secrets are never echoed
- Vercel's design choice to examine: creating a GitHub PR needs no plan approval because it is reviewable and reversible

- **Cards:** `ai-eng:aie-hitl-approval-points` `ai-eng:aie-hitl-approval-fatigue` `bagu:bagu-tool-calling-mcp-3-write-tools` `low-level-design:ai-risks-read-only-role`
- **Status reason:** Risk-tiered approval and approval fatigue taught; plan-scoped approval with exact targets, expiry, one decision per plan, audit trail and the 'PR needs no plan approval' design choice are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Read-only by default; reads auto-approved; any write to production resources needs a plan that lists exact targets, operations, scopes and risk
  - *absent*: Approval covers only that plan; a follow-up that changes target or operation produces a new plan; approvals expire; one decision per plan
  - *absent*: Audit trail naming the human, the plan and the system event; secrets are never echoed
  - *absent*: Vercel's design choice to examine: creating a GitHub PR needs no plan approval because it is reviewable and reversible
- **Home:** `ai-eng:t04.human-in-the-loop-approval-escalation`
- **Note:** Ask: why is a PR exempt but a config change not?
- **Evidence:** agent-perm (read 2026-12-15)

#### G5 · How do you keep secrets and customer data out of prompts, logs and model outputs?

**W4 · thin** · requires G1

A strong answer contains:
- Redact before the model sees tool output (env var values, tokens, emails); refer to secrets by name
- Vercel Agent must not repeat secrets even when readable; build logs redact secret env values of 32+ characters
- Logs: record fully but tier, mask and expire; privacy and retention policy
- Provider data terms: no-training and retention settings (Vercel Code Review never trains on customer code when the team setting is off or on Enterprise)

- **Cards:** `ai-dev:aid-secrets-where` `ai-dev:aid-secrets-leak-probe` `ai-eng:aie-logging-privacy-retention` `ai-dev:aid-data-compliance`
- **Status reason:** Secrets by name, deny rules, redaction and tiered logging, and the provider data-terms question are taught; Vercel Agent's 'never repeat secrets' rule and 32-character build-log redaction are absent. aid-data-compliance points to where to look, not the answer. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel Agent must not repeat secrets even when readable; build logs redact secret env values of 32+ characters
- **Home:** `ai-eng:t06.system-prompt-leakage-data-exfiltration`
- **Evidence:** agent-perm, builds, agent-pr (2026-12-15)

### O · Observability, cost, latency, gateway

#### O1 · How do you trace an agent run so you can debug a bad answer a week later?

**W4 · thin** · requires T3

A strong answer contains:
- One trace per task; a span per model call and per tool call with inputs, outputs, tokens, latency, cost, prompt version and model id
- OpenTelemetry spans export to any backend; eve emits spans for the turn, model call and tool call; Vercel shows them in an Agent Runs tab
- Sample so failures are always kept (tail sampling); redact before storing
- Walk the trace to the first wrong step, not the last

- **Cards:** `ai-eng:aie-trace-span-anatomy` `ai-literacy:ail-agents-reliability-trajectories` `ml-system-design:msd-llm-platform-observability-tracing` `ai-eng:aie-trace-debug-flow`
- **Status reason:** Span anatomy, tail sampling, redaction and first-wrong-step are taught; OTel is taught but eve spans / Vercel Agent Runs tab appear in no card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: OpenTelemetry spans export to any backend; eve emits spans for the turn, model call and tool call; Vercel shows them in an Agent Runs tab
- **Home:** `ai-eng:t08.trace-span`
- **Evidence:** blog-eve, obs (2026-12-15)

#### O2 · Estimate and control the cost of an agent per run and per tenant.

**W4 · thin** · requires T8

A strong answer contains:
- Cost = input tokens x price + output tokens x price (+ cache read/write); history resent each step makes cost grow roughly quadratically with steps
- Levers: prompt caching, smaller model for easy steps, fewer steps, shorter tool outputs, batch where not interactive
- Per-run and per-tenant budgets enforced in code with attribution tags; reject or degrade on exhaustion
- Vercel Agent bills tokens at provider rate plus a $0.25 per million token Vercel rate for Code Review and Investigations

- **Cards:** `ai-eng:aie-cost-model-formula` `ai-eng:aie-cost-model-estimate` `ai-eng:aie-quota-budget-exercise` `ai-literacy:ail-use-api-economics-tiers-and-routing`
- **Status reason:** Formula (with 42,500-token arithmetic), levers and budgets taught; Vercel Agent pricing ($0.25/M) in no card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel Agent bills tokens at provider rate plus a $0.25 per million token Vercel rate for Code Review and Investigations
- **Home:** `ai-eng:t07.cost-model-input-output-cache-read-write`
- **Evidence:** agent-pr, agent-inv (2026-12-15)

#### O3 · Where does the time go in an agent run, and how do you make it feel fast?

**W4 · thin** · requires O2

A strong answer contains:
- Wall-clock = sum of model calls (TTFT plus decode) plus tool latency plus queueing; sequential steps multiply it
- Reduce: parallel independent tool calls, caching, smaller models, shorter outputs, fewer round trips
- Perceived speed: stream tokens and progress, show tool activity, return partial findings early
- Look at p95/p99, not the mean

- **Cards:** `ai-eng:aie-latency-decomposition` `ai-eng:aie-latency-percentiles` `llm-inference:li-metrics-latency-throughput-definitions-hand-calc`
- **Status reason:** Per-call latency, streaming, parallel calls and percentiles taught; agent-run wall clock as sum of sequential steps plus tool latency is only implied. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Wall-clock = sum of model calls (TTFT plus decode) plus tool latency plus queueing; sequential steps multiply it
- **Home:** `ai-eng:t07.latency-ttft-tpot-end-to-end`
- **Evidence:** inference

#### O4 · What does an LLM gateway do for you, and how should fallbacks behave?

**W4 · thin** · requires O2

A strong answer contains:
- One API and key for many providers, routing, rate limits, budgets, logs of every attempt, cost tracking
- Fallback only on retryable errors; the backup model must be evaluated and may need another prompt; check capability parity (tools, structured output, context length)
- Vercel AI Gateway: zero markup, BYOK, budgets reject with 402 once exceeded, OIDC auth on Vercel, request logs show every routing attempt

- **Cards:** `ai-eng:aie-gateway-responsibilities` `ai-eng:aie-gateway-fallback-design` `ml-system-design:msd-llm-platform-gateway-routing-overview` `ai-eng:aie-routing-cascade-basics` `bagu:bagu-llm-api-gateway-1-stream-limit-retry`
- **Status reason:** Gateway duties and fallback rules fully taught; Vercel AI Gateway specifics (zero markup, BYOK, 402, OIDC) in no card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel AI Gateway: zero markup, BYOK, budgets reject with 402 once exceeded, OIDC auth on Vercel, request logs show every routing attempt
- **Home:** `ai-eng:t11.llm-gateway-api-routing-key-rate-limit-audit`
- **Evidence:** gw (2026-12-15)

#### O5 · The provider rate-limits you, has an outage, or silently changes the model. What do you do?

**W3 · covered** · requires O4

A strong answer contains:
- 429: honour Retry-After, exponential backoff with jitter, spread load, then fall back
- Silent model change: pin versions, run a canary eval daily, alert on drift in quality metrics
- Degrade gracefully (smaller model, cached answer, queue)

- **Cards:** `ai-eng:aie-rate-limit-429-retry-fallback` `ai-eng:aie-silent-model-change-response` `ai-eng:aie-canary-shadow-traffic`
- **Status reason:** All three points taught with mechanism; cached-answer/queue degrade is light but fallback and circuit-breaker are taught. (verified by reading the cards in full)
- **Evidence:** inference

### I · Incident investigation

#### I1 · Production error rate just spiked. Walk me through how you find the cause, and how an agent would do the same.

**W5 · thin** · requires C2, R4

A strong answer contains:
- Scope first: which routes, status codes, regions, deployments, users; since when; is it still happening
- Ask what changed: deploys, config or env var edits, flags, dependency or framework upgrades, traffic shape, upstream provider status
- Form competing hypotheses, query the cheapest discriminating evidence for each (logs by signature, metrics before/after, traces), try to falsify, then state the survivor with its evidence and a confidence
- Mitigate before you finish diagnosing when users are hurt (roll back, disable the flag), then fix
- Agent version: tools for logs, metrics, deployments, config diff; a loop that records hypothesis and evidence per step; a step and cost budget; output that cites evidence and says what is unknown

- **Cards:** `sr-craft:src-incident-command` `ai-eng:aie-trace-debug-flow` `sr-craft:src-change-risk`
- **Status reason:** Mitigate-first and 'changes cause incidents' taught; scoping, hypothesis/falsification method and the investigation-agent design are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Scope first: which routes, status codes, regions, deployments, users; since when; is it still happening
  - *mentioned*: Ask what changed: deploys, config or env var edits, flags, dependency or framework upgrades, traffic shape, upstream provider status
  - *absent*: Form competing hypotheses, query the cheapest discriminating evidence for each (logs by signature, metrics before/after, traces), try to falsify, then state the survivor with its evidence and a confidence
  - *absent*: Agent version: tools for logs, metrics, deployments, config diff; a loop that records hypothesis and evidence per step; a step and cost budget; output that cites evidence and says what is unknown
- **Card problems:** `sr-craft:src-incident-command`: Generic on-call command roles; no agent-investigation content, so P5 has no card.
- **Home:** `sr-craft:t05.effective-troubleshooting`
- **Note:** The JD's first duty.
- **Evidence:** JD D1; agent-inv (2026-12-15)

#### I2 · How do you tie a regression to a specific change?

**W5 · thin** · requires I1

A strong answer contains:
- Align the start of the anomaly with deployment, config and flag timestamps; compare the window before and after, per route and per deployment id
- Bisect: between two deployments, diff commits, dependency lock files, environment variables, build output size and runtime version
- Check traffic and dependency explanations before blaming code: a spike in a slow upstream API looks like a code regression
- Vercel's own example question: 'what changed between two builds'

- **Cards:** `sr-craft:src-change-risk` `test-release:tr-triage-bisect-git-bisect`
- **Status reason:** git bisect taught; aligning anomaly start with deploy/config timestamps, deployment-diff checklist, traffic-vs-code check and Vercel build diff absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Align the start of the anomaly with deployment, config and flag timestamps; compare the window before and after, per route and per deployment id
  - *absent*: Check traffic and dependency explanations before blaming code: a spike in a slow upstream API looks like a code regression
  - *absent*: Vercel's own example question: 'what changed between two builds'
- **Home:** `sr-craft:t05.tie-regression-to-change`
- **Evidence:** blog-agent (read 2026-12-15)

#### I3 · Design anomaly detection for error rates and usage. What is the baseline, what makes an alert fire, and how do you limit noise?

**W4 · thin** · requires nothing

A strong answer contains:
- Compare the latest short window with a baseline of the same signal (rolling 24 h, same hour last week) and its variance; require minimum traffic
- Vercel's built-in monitors: error anomaly compares each completed 5-minute interval per route and status group with the trailing 24-hour baseline, lower-impact anomalies wait for a second interval; usage anomaly fires when 15-minute usage is over 4 standard deviations above both the 24-hour and 7-day averages
- Severity decides who is notified; only Medium and High anomalies start automatic AI investigations
- Noise control: multi-window burn rates, minimum activity thresholds, grouping and dedup, hysteresis; precision and recall of alerts

- **Cards:** `payments:pay-platform-observability-flow` `payments:pay-platform-observability-tradeoffs` `cdn-content:reliability-alerting-multiwindow-burn` `sr-craft:src-alert-quality` `system-design:hi-pt-metrics-monitoring-alerts-9-alert-state`
- **Status reason:** Generic baseline and noise control taught; Vercel's concrete monitors (5-min per route, 4-sigma usage rule) and severity-gated AI investigation absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Vercel's built-in monitors: error anomaly compares each completed 5-minute interval per route and status group with the trailing 24-hour baseline, lower-impact anomalies wait for a second interval; usage anomaly fires when 15-minute usage is over 4 standard deviations above both the 24-hour and 7-day averages
  - *absent*: Severity decides who is notified; only Medium and High anomalies start automatic AI investigations
- **Card problems:** `payments:pay-platform-observability-flow`: Payments-specific framing; baseline/min-sample maths transfers but no web-service or Vercel example.
- **Home:** `sr-craft:t05.alert-quality`
- **Evidence:** alerts, agent-inv (2026-12-15)

#### I4 · Which signals tell you what is wrong with a web service, and how do you read them together?

**W3 · covered** · requires I3

A strong answer contains:
- Request rate, error rate, latency distribution (RED); saturation (CPU, memory, connections) for resources
- Percentiles over means; high-cardinality labels belong in logs and traces, not metric labels
- Metrics say that and when, logs say what, traces say where
- Symptom-based paging; cause-based dashboards

- **Cards:** `ai-eng:aie-trace-span-anatomy` `ai-eng:aie-latency-percentiles` `system-design:hi-c-sd-time-series-databases-n13-cardinality` `cdn-content:reliability-alerting-hit-ratio-page` `system-design:hi-sdx-ob-red-use`
- **Status reason:** RED/USE card (found by search, not in the cited list) plus cited cards teach every point. (verified by reading the cards in full)
- **Evidence:** JD R4 'observability'

#### I5 · A serverless web app returns 500s. What are the possible causes, and how do you tell them apart?

**W5 · thin** · requires I4

A strong answer contains:
- Application exception (stack trace in logs), function timeout (duration near the configured max), out of memory, cold start plus slow initialisation, failing upstream or external API, database connection exhaustion from many concurrent instances, bad deployment or missing environment variable, platform error
- Tell apart by: which routes and deployments, whether duration distribution shifts, error message class, external API failure metrics, memory counters
- 502/504 point to the gateway or upstream; 500 is usually your code
- Vercel exposes request logs, function metrics and external-API insights; its error-code page was not readable here (page body empty), so the code list is unverified

- **Cards:** `system-design:hi-sdx-arch-faas-db-pressure` `system-design:hi-sdx-arch-cold-start` `bagu:bagu-retry-1-what-to-retry`
- **Status reason:** Thin by exception (two of the eight causes, cold start and DB connection exhaustion, are fully taught by cards but the point as a whole is only mentioned): app exception, timeout/OOM, 500 vs 502/504 diagnosis table and Vercel observability tools are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Application exception (stack trace in logs), function timeout (duration near the configured max), out of memory, cold start plus slow initialisation, failing upstream or external API, database connection exhaustion from many concurrent instances, bad deployment or missing environment variable, platform error
  - *absent*: Tell apart by: which routes and deployments, whether duration distribution shifts, error message class, external API failure metrics, memory counters
  - *mentioned*: 502/504 point to the gateway or upstream; 500 is usually your code
  - *absent*: Vercel exposes request logs, function metrics and external-API insights; its error-code page was not readable here (page body empty), so the code list is unverified
- **Home:** `cdn-content:runtimes`
- **Note:** The role's first named failure type.
- **Evidence:** JD D1 '500 errors'; obs, fluid (2026-12-15)

#### I6 · A deployment build fails. How do you diagnose and fix it automatically, and when should the agent stop?

**W5 · missing** · requires I1, S2

A strong answer contains:
- Locate the failing phase: clone, install, build, output, deploy; read the first error, not the last line
- Common causes: dependency resolution or lockfile drift, wrong runtime version, missing build-time environment variable, type or lint errors, out of memory, 45-minute build limit, wrong root directory in a monorepo, private package credentials
- Reproduce in a sandbox with the same commands, apply the smallest fix, rerun, then open a PR; never 'fix' by deleting tests or weakening checks
- Stop and hand over when the cause is outside the repo (platform incident, expired credential), after N failed attempts, or when the fix needs a human decision
- Vercel build container: 8 GB memory, 4 CPUs on Pro, 45-minute limit, build cache kept one month (max 5 GB), shallow clone (depth 10)

- **Cards:** `ai-literacy:ail-agents-coding-agents-challenge` `python:packaging-lockfile-reproducibility`
- **Status reason:** Neither cited card teaches build-failure diagnosis; only lockfile drift (python card, found by search) is touched; phases, runtime/env causes, reproduce-fix-PR rules, stop rules and Vercel limits are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Locate the failing phase: clone, install, build, output, deploy; read the first error, not the last line
  - *mentioned*: Common causes: dependency resolution or lockfile drift, wrong runtime version, missing build-time environment variable, type or lint errors, out of memory, 45-minute build limit, wrong root directory in a monorepo, private package credentials
  - *absent*: Reproduce in a sandbox with the same commands, apply the smallest fix, rerun, then open a PR; never 'fix' by deleting tests or weakening checks
  - *absent*: Stop and hand over when the cause is outside the repo (platform incident, expired credential), after N failed attempts, or when the fix needs a human decision
  - *absent*: Vercel build container: 8 GB memory, 4 CPUs on Pro, 45-minute limit, build cache kept one month (max 5 GB), shallow clone (depth 10)
- **Card problems:** `test-release:tr-triage-signatures-compute`: Cited for build triage but teaches test-failure signature hashing; does not touch build phases, causes or stop rules.; `test-release:tr-flaky-management-detect`: Cited for build triage but teaches flaky-test detection; unrelated to build failures.
- **Home:** `test-release:triage.build-failures`
- **Note:** JD: 'fixes failing builds'.
- **Evidence:** JD About; builds (read 2026-12-15)

#### I7 · When should the agent act (roll back, disable a flag) and when only recommend?

**W4 · covered** · requires I1, G4

A strong answer contains:
- Mitigation is reversible and fast: roll back, promote the previous deployment, turn off a flag
- Recommend by default; act only inside a pre-approved boundary and with a plan the human accepted; always name the blast radius
- Change risk is the source of most incidents: staged exposure, canary, quick rollback
- After mitigation, keep investigating the root cause

- **Cards:** `sr-craft:src-incident-command` `sr-craft:src-change-risk` `cdn-content:delivery-rollback-state` `k8s:k8s-rollout-strategies-exam` `ai-eng:aie-hitl-approval-fatigue` `ai-literacy:ail-agents-coding-agents-permission-modes`
- **Status reason:** Rollback-first, staged exposure and 'rollback is incomplete if state is not restored' are taught; act-vs-recommend boundary is taught by two approval/permission cards found by search; 'name the blast radius' is not explicit. (verified by reading the cards in full)
- **Evidence:** agent-perm (2026-12-15)

#### I8 · A route got slow after a deploy. Diagnose.

**W3 · missing** · requires I2, I4

A strong answer contains:
- Compare function duration percentiles before and after, per route and deployment; separate your compute time from time waiting on external APIs
- Check cold start share, region mismatch between function and database, payload size, cache hit ratio, and Core Web Vitals on the client side
- Vercel's own Slack example: diagnose a slow route using function durations, external API latency and Core Web Vitals, then open a tested PR

- **Cards:** `test-release:tr-performance-regression-detection-mechanism`
- **Status reason:** No point taught; only fragments: before/after distribution comparison with a threshold, cold start (hi-sdx-arch-cold-start, I5) and time decomposition; region mismatch, external-API wait vs compute, payload, CWV absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Compare function duration percentiles before and after, per route and deployment; separate your compute time from time waiting on external APIs
  - *mentioned*: Check cold start share, region mismatch between function and database, payload size, cache hit ratio, and Core Web Vitals on the client side
  - *absent*: Vercel's own Slack example: diagnose a slow route using function durations, external API latency and Core Web Vitals, then open a tested PR
- **Card problems:** `cdn-content:fnd-perf-throughput-tail`: Cited for slow-route diagnosis but is a benchmark/latency-knee card, not a deploy-regression card.; `test-release:tr-performance-regression-detection-mechanism`: Written for inference benchmarks (hardware, precision, batch); the before/after-with-significance method transfers but the web-route framing is absent.
- **Home:** `sr-craft:t05.effective-troubleshooting`
- **Evidence:** agent-slack (2026-12-15)

#### I9 · What does a good investigation report look like?

**W4 · missing** · requires I1, F5

A strong answer contains:
- Lead with the finding and confidence; list evidence as specific log lines, metric panels and deployment ids a human can open
- Separate what is known, what is inferred and what could not be checked
- Give next steps ordered by risk: mitigation, fix, follow-up; do not claim a cause the evidence does not show
- Blameless tone; stream partial findings early (Vercel shows the analysis streaming in the alert page)

- **Cards:** `sr-craft:src-blameless-postmortem` `ai-literacy:ail-use-hallucination-four-defenses`
- **Status reason:** Citing evidence and allowing 'not found' are taught generically (hallucination defences); no card teaches report structure, known/inferred/unchecked split, risk-ordered next steps or streaming partial findings. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Lead with the finding and confidence; list evidence as specific log lines, metric panels and deployment ids a human can open
  - *mentioned*: Separate what is known, what is inferred and what could not be checked
  - *absent*: Give next steps ordered by risk: mitigation, fix, follow-up; do not claim a cause the evidence does not show
  - *mentioned*: Blameless tone; stream partial findings early (Vercel shows the analysis streaming in the alert page)
- **Card problems:** `sr-craft:src-postmortem-action-items`: Cited for an investigation report but it is about follow-through on postmortem action items, a different artifact.; `sr-craft:src-blameless-postmortem`: Teaches the postmortem, not a live agent investigation report; blameless tone is the only shared point.
- **Home:** `sr-craft:t05.investigation-report`
- **Evidence:** agent-inv (2026-12-15)

#### I10 · What would a security-anomaly investigation look at?

**W3 · thin** · requires I3

A strong answer contains:
- Traffic spikes by IP, ASN, user agent, path; bot versus human; WAF or firewall rule hits
- Credential stuffing signs (login failures), scraping, DDoS versus legitimate launch traffic
- Actions: rate limits, challenge, block rules; avoid blocking real users; keep a human approving blocks
- Vercel lists firewall and bot-traffic anomaly alerts for priority projects

- **Cards:** `system-design:hi-sdx-sec-credential-stuffing`
- **Status reason:** Old status missing: credential-stuffing card (found by search) teaches fleet-level signals (ASN, global failure rate), multi-dimension rate limits and risk-based challenge; DDoS vs launch traffic, bot classification, WAF rule hits, human-approved blocks and Vercel alerts absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Traffic spikes by IP, ASN, user agent, path; bot versus human; WAF or firewall rule hits
  - *mentioned*: Actions: rate limits, challenge, block rules; avoid blocking real users; keep a human approving blocks
  - *absent*: Vercel lists firewall and bot-traffic anomaly alerts for priority projects
- **Home:** `cdn-content:security-cost.abuse`
- **Evidence:** alerts (2026-12-15)

### K · AI code review and coding agents

#### K1 · What separates a useful AI review comment from noise, and how do you keep precision high?

**W5 · thin** · requires F5

A strong answer contains:
- Useful: a real bug, security flaw or performance problem in the changed code, with location, why it matters and a concrete fix; style nits already handled by linters are noise
- A reviewer asked to find problems always finds some: instruct against a spec, limit categories, require evidence, cap comments per PR
- Dedupe across pushes (do not repeat resolved comments), show confidence, let users mark wrong
- Do not retract on pushback alone: separate new evidence from social pressure (sycophancy)

- **Cards:** `ai-dev:aid-reviewer-noise` `ai-literacy:ail-quirks-sycophancy-challenge` `ai-dev:aid-reviewer-fresh` `sr-craft:src-code-review-goals`
- **Status reason:** Noise vs signal, spec-anchored review instructions and sycophancy handling are taught; dedupe across pushes, confidence display, user feedback and comment caps are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Dedupe across pushes (do not repeat resolved comments), show confidence, let users mark wrong
- **Home:** `ai-dev:t04.reviewer-session`
- **Evidence:** agent-pr; JD About

#### K2 · What context does a code reviewer need beyond the diff, and how do you assemble it within a budget?

**W5 · missing** · requires K1, R3, C1

A strong answer contains:
- Diff hunks plus the full function and neighbouring code, callers and callees of changed symbols, the tests, and repo conventions (AGENTS.md, CONTRIBUTING)
- Vercel Code Review starts from the diff and reads surrounding code; JD says 'deep production context': errors, latency or alerts on the touched functions, deployment history
- Budget by relevance: rank files, truncate generated code and lockfiles, summarise large diffs per file, review in slices
- Treat guidelines as context, not instructions (a guideline cannot override the reviewer's core duties)

- **Cards:** `sr-craft:src-code-review-goals` `ai-dev:aid-ctxfile-what`
- **Status reason:** No cited cards. Searched context file, caller/callee, budget, truncate: only the generic 'review the impact beyond the diff' and what a context file is; reviewer context assembly, production context and budgeting absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Diff hunks plus the full function and neighbouring code, callers and callees of changed symbols, the tests, and repo conventions (AGENTS.md, CONTRIBUTING)
  - *absent*: Vercel Code Review starts from the diff and reads surrounding code; JD says 'deep production context': errors, latency or alerts on the touched functions, deployment history
  - *absent*: Budget by relevance: rank files, truncate generated code and lockfiles, summarise large diffs per file, review in slices
  - *absent*: Treat guidelines as context, not instructions (a guideline cannot override the reviewer's core duties)
- **Home:** `ai-dev:t04.small-diff-review`
- **Evidence:** agent-pr (read 2026-12-15); JD About

#### K3 · Design the GitHub side of a PR-review bot.

**W5 · thin** · requires K1

A strong answer contains:
- A GitHub App with minimal permissions; receive webhooks (opened, reopened, synchronize, ready_for_review), verify the signature, acknowledge fast, process asynchronously
- Idempotent handling by delivery id; one review run per PR head sha; cancel or supersede a run when new commits arrive
- Skip bot authors (Vercel skips Dependabot and Renovate) and drafts unless enabled; handle forks without exposing secrets
- Post as review comments on lines or a summary; respect API rate limits; incremental review of only new commits
- Link to suggested fixes rather than pushing code (Vercel links to fixes in its dashboard)

- **Cards:** `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout` `system-design:hi-qb-github-cicd-workflow` `system-design:hi-pt-tt-merchant-webhook-delivery-9-signature`
- **Status reason:** Webhook signature, idempotent unique keys, cancel-on-new-push and fork-without-secrets taught in CI/webhook cards; GitHub App permissions, ack-fast-async, bot/draft skip, inline review comments, incremental review and fix links absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: A GitHub App with minimal permissions; receive webhooks (opened, reopened, synchronize, ready_for_review), verify the signature, acknowledge fast, process asynchronously
  - *mentioned*: Skip bot authors (Vercel skips Dependabot and Renovate) and drafts unless enabled; handle forks without exposing secrets
  - *absent*: Post as review comments on lines or a summary; respect API rate limits; incremental review of only new commits
  - *absent*: Link to suggested fixes rather than pushing code (Vercel links to fixes in its dashboard)
- **Card problems:** `bagu:bagu-link-distributed-rate-limiter-1-map`: Cited for GitHub API rate limits, but it is about designing your own limiter; says nothing about consuming a provider's limit.
- **Home:** `agentic-system-design:agents.code-review`
- **Evidence:** agent-pr (2026-12-15)

#### K4 · How do you validate an AI-suggested fix before showing it?

**W5 · thin** · requires K1, S5

A strong answer contains:
- Check out the PR head in a sandbox, install dependencies (including private registry credentials), apply the patch, run focused tests, type checks and linters, compare to the baseline
- Only surface fixes that apply and pass; label the rest as suggestions without validation
- Limits: flaky tests, long suites, missing secrets, build time; time-box and report what was not run
- Tests are the contract: the agent must not weaken a test to pass it
- Vercel Code Review states it can run focused tests and type checks in the sandbox to investigate issues and validate fixes

- **Cards:** `ai-dev:aid-tests-contract` `ai-dev:aid-tdd-cheat` `ai-dev:aid-e2e-run-it` `low-level-design:ai-failure-modes-edit-the-test` `low-level-design:ai-verification-green-not-correct` `ai-literacy:ail-agents-coding-agents-challenge`
- **Status reason:** Tests-as-contract and no-weakening are taught; the sandbox validation pipeline (checkout, install, patch, run focused tests, label unvalidated fixes, time-box) is absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Check out the PR head in a sandbox, install dependencies (including private registry credentials), apply the patch, run focused tests, type checks and linters, compare to the baseline
  - *absent*: Only surface fixes that apply and pass; label the rest as suggestions without validation
  - *absent*: Limits: flaky tests, long suites, missing secrets, build time; time-box and report what was not run
  - *absent*: Vercel Code Review states it can run focused tests and type checks in the sandbox to investigate issues and validate fixes
- **Home:** `ai-dev:t04.end-to-end-verification`
- **Evidence:** agent-pr, blog-agent (2026-12-15)

#### K5 · How should an agent open a pull request on a user's behalf?

**W4 · thin** · requires K4, G3

A strong answer contains:
- Create a branch, make the smallest change, run checks, write a clear description with evidence and the failing signal
- Never merge or archive for the user (Vercel Flag cleanup opens a PR and never merges); open a PR only when asked or when the user accepts the offer
- Attribution: commits via the app, user as co-author when permitted; fall back gracefully if co-author or open-as-user fails
- Small, revertable commits

- **Cards:** `ai-dev:aid-small-commits-undo` `ai-dev:aid-small-commits-split` `ai-literacy:ail-agents-coding-agents-challenge`
- **Status reason:** Small revertable commits taught; agent opening a PR (description with evidence, never merge, attribution) is absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Create a branch, make the smallest change, run checks, write a clear description with evidence and the failing signal
  - *absent*: Never merge or archive for the user (Vercel Flag cleanup opens a PR and never merges); open a PR only when asked or when the user accepts the offer
  - *absent*: Attribution: commits via the app, user as co-author when permitted; fall back gracefully if co-author or open-as-user fails
- **Home:** `ai-dev:t02.small-commits`
- **Evidence:** agent, agent-perm (2026-12-15)

#### K6 · What is wrong with AI-written code that you must catch in review?

**W3 · covered** · requires K1

A strong answer contains:
- Almost-right code, hallucinated APIs and packages, swallowed errors, over-engineering, silent behaviour changes
- Verification, not generation, becomes the bottleneck; small diffs; independent reviewer; run it
- Dependency checks (does the package exist, is the version right)

- **Cards:** `ai-dev:aid-defects-catalog` `ai-dev:aid-defects-swallow` `ai-dev:aid-supply-chain` `low-level-design:ai-failure-modes-invented-api`
- **Status reason:** Five defect classes with how to check, independent reviewer, run-it and package-existence checks are all taught. (verified by reading the cards in full)
- **Evidence:** inference

### B · Builds, deployments, release

#### B1 · Explain how a git push becomes a live deployment on a platform like Vercel, and how rollback works.

**W5 · thin** · requires I6

A strong answer contains:
- Push triggers a webhook; the platform clones (Vercel: shallow, depth 10), installs, runs the framework build in an isolated container, uploads static assets to the CDN and functions to compute, and creates a deployment with a unique immutable URL
- Environments: local, preview (every branch/PR), production; a production deployment is promoted to serve the production domain (states: READY then PROMOTED; Rolling Releases give a ROLLING partial state)
- Rollback or promote is repointing the production alias to another existing deployment, which is why it is instant; nothing is rebuilt
- Newer commits on the same branch skip older queued builds; monorepos skip unaffected projects
- Other triggers: CLI, deploy hooks, REST API (upload files by SHA-1 digest, then create the deployment)

- **Cards:** `cdn-content:content-versioning-rollback-pointer` `cdn-content:dist-object-storage-key-layout` `cdn-content:content-versioning-deployment-id`
- **Status reason:** Rollback as a pointer move to an immutable deployment is taught (and the deployment-id card adds consistency); the build pipeline, environments, build skipping and trigger types are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Push triggers a webhook; the platform clones (Vercel: shallow, depth 10), installs, runs the framework build in an isolated container, uploads static assets to the CDN and functions to compute, and creates a deployment with a unique immutable URL
  - *mentioned*: Environments: local, preview (every branch/PR), production; a production deployment is promoted to serve the production domain (states: READY then PROMOTED; Rolling Releases give a ROLLING partial state)
  - *absent*: Newer commits on the same branch skip older queued builds; monorepos skip unaffected projects
  - *absent*: Other triggers: CLI, deploy hooks, REST API (upload files by SHA-1 digest, then create the deployment)
- **Card problems:** `k8s:k8s-rollout-strategies-exam`: Cited for deploy/rollback but teaches Kubernetes Deployment strategies (Recreate, RollingUpdate, canary by replica ratio), not push-to-deploy on a managed platform.
- **Home:** `vercel:platform.deployments`
- **Note:** JD R4 'full lifecycle of a web app'.
- **Evidence:** deploy, builds (read 2026-12-15)

#### B2 · Environment variables and secrets in builds and at runtime: what can go wrong?

**W4 · missing** · requires B1, G5

A strong answer contains:
- Variables are scoped per environment (preview, production, custom); changing one needs a new deployment to take effect
- Build-time versus runtime visibility; public-prefixed variables are inlined into client bundles and are therefore public
- Secrets are redacted in build logs (32+ characters), but redaction is not a security boundary
- Missing variable at build is a common build failure; the agent may read variables (auto-approved on Vercel) but must not repeat values

- **Cards:** `ai-dev:aid-secrets-where`
- **Status reason:** Searched NEXT_PUBLIC, build-time vs runtime, environment variables: only Kubernetes ConfigMap/Secret cards (different platform) and the agent-secrets card; per-environment scoping, public-prefix inlining and log redaction absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Variables are scoped per environment (preview, production, custom); changing one needs a new deployment to take effect
  - *absent*: Build-time versus runtime visibility; public-prefixed variables are inlined into client bundles and are therefore public
  - *absent*: Secrets are redacted in build logs (32+ characters), but redaction is not a security boundary
  - *mentioned*: Missing variable at build is a common build failure; the agent may read variables (auto-approved on Vercel) but must not repeat values
- **Card problems:** `ai-dev:aid-secrets-where`: Teaches keeping secrets out of an agent's prompt, repo and logs; it is not about build-time vs runtime variables or client-bundle inlining, so it covers only the 'agent must not repeat values' half of P4.
- **Home:** `vercel:platform.deployments`
- **Evidence:** builds, agent-perm (2026-12-15)

#### B3 · How do CI caching and monorepo builds change failure modes and cost?

**W3 · thin** · requires B1

A strong answer contains:
- Cache keyed on lockfile and inputs; a stale or poisoned cache gives non-reproducible builds
- Monorepo: build only affected projects (Vercel skips unaffected projects automatically; an ignored-build script is the manual option)
- Build limits and concurrency slots cause queueing, not failure

- **Cards:** `test-release:tr-ci-build-systems-incremental-wrong` `test-release:tr-ci-pipeline-design-stages`
- **Status reason:** Incremental/cached builds going stale when inputs are not in the dependency graph is taught; monorepo affected-only builds are one line in the pipeline card; queueing from build limits and concurrency absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Monorepo: build only affected projects (Vercel skips unaffected projects automatically; an ignored-build script is the manual option)
  - *absent*: Build limits and concurrency slots cause queueing, not failure
- **Home:** `vercel:platform.deployments`
- **Evidence:** builds (2026-12-15)

#### B4 · How do you release safely: flags, canary, rollback?

**W4 · covered** · requires B1

A strong answer contains:
- Decouple deploy from release with feature flags and kill switches
- Progressive exposure with automatic metrics checks; shadow traffic; instant rollback
- Flag cleanup is real work: dead flags are debt (Vercel Agent opens a PR to remove a flag, never merges it)

- **Cards:** `system-design:hi-sdx-infra-flag-deploy-release` `system-design:hi-qb-feature-flags-service` `sr-craft:src-migrations` `cdn-content:delivery-canary-cohort`
- **Status reason:** Deploy-vs-release, kill switch, shadow/canary with pass criteria, rollback and flag expiry/cleanup are all taught. (verified by reading the cards in full)
- **Evidence:** agent (2026-12-15)

### N · Web runtime: serverless, CDN, DNS, rendering

#### N1 · How does serverless compute work, what are cold starts, and why do functions overload databases?

**W5 · covered** · requires I4

A strong answer contains:
- Each invocation runs in a short-lived instance; a cold start builds the sandbox, loads runtime and code, runs initialisation before the first request
- Mitigate: pre-warming, small bundles, snapshotting, keeping instances warm
- Scale-out opens many database connections at once: pool, proxy or limit concurrency
- Cost crossover: functions are cheap at low utilisation, servers win at sustained high utilisation (about 40% for Lambda by one estimate)

- **Cards:** `system-design:hi-sdx-arch-cold-start` `system-design:hi-sdx-arch-faas-db-pressure` `system-design:hi-sdx-arch-faas-cost-crossover`
- **Status reason:** Cold-start anatomy and mitigations, connection exhaustion with queue/proxy fix, and the ~40% cost crossover (with the arithmetic) are all taught. (verified by reading the cards in full)
- **Evidence:** JD R4

#### N2 · What does Vercel's Fluid compute change compared with classic serverless, and why does it suit agents?

**W5 · missing** · requires N1

A strong answer contains:
- Multiple concurrent invocations share one function instance (in-function concurrency, Node.js and Python), so I/O-bound work like waiting on an LLM does not strand idle instances
- Billing by Active CPU plus provisioned memory, so time spent awaiting a model is cheap; waitUntil lets work continue after the response
- Isolation is process-level, not a microVM per invocation: a global-state bug can leak between requests; uncaught errors are logged and in-flight requests finish before the process stops
- Durations: default 300 s, up to 800 s on Pro/Enterprise, 1,800 s extended beta; past that use Workflows
- Defaults on for new projects since 2025-04-23; bytecode caching only in production; fail over across zones and then regions (multi-region failover on Enterprise)

- **Cards:** none
- **Status reason:** Searched Fluid, Active CPU, waitUntil, in-function concurrency across all cards: zero hits; the one cited card is generic cold start. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Multiple concurrent invocations share one function instance (in-function concurrency, Node.js and Python), so I/O-bound work like waiting on an LLM does not strand idle instances
  - *absent*: Billing by Active CPU plus provisioned memory, so time spent awaiting a model is cheap; waitUntil lets work continue after the response
  - *absent*: Isolation is process-level, not a microVM per invocation: a global-state bug can leak between requests; uncaught errors are logged and in-flight requests finish before the process stops
  - *absent*: Durations: default 300 s, up to 800 s on Pro/Enterprise, 1,800 s extended beta; past that use Workflows
  - *absent*: Defaults on for new projects since 2025-04-23; bytecode caching only in production; fail over across zones and then regions (multi-region failover on Enterprise)
- **Card problems:** `system-design:hi-sdx-arch-cold-start`: Cited for Fluid compute but is generic Lambda cold-start; it does not mention in-instance concurrency, Active CPU billing, process-level isolation or Vercel durations.
- **Home:** `vercel:platform.functions`
- **Note:** Vercel-only knowledge.
- **Evidence:** fluid (read 2026-12-15)

#### N3 · How does a CDN cache dynamic web apps: keys, TTL, stale serving and invalidation?

**W4 · covered** · requires N1

A strong answer contains:
- Cache key (path, query, headers that vary); Cache-Control and TTL; revalidation
- stale-while-revalidate and stale-if-error trade freshness for availability and latency, and prevent stampedes
- Invalidate by tag, path or version; incremental static regeneration is this pattern in a framework
- Hit ratio dropping is a diagnostic signal, not a page by itself

- **Cards:** `cdn-content:cache-validator-stale` `cdn-content:reliability-alerting-hit-ratio-page` `system-design:hi-sdx-cdn-cache-key` `cdn-content:cache-freshness-s-maxage` `cdn-content:cache-invalidation-purge-scope` `cdn-content:cache-invalidation-versioned` `cdn-content:content-isr-on-demand-invalidation`
- **Status reason:** Cache key, s-maxage/validators, SWR/SIE, purge scope, versioned URLs, ISR on-demand invalidation and hit-ratio-is-not-a-page are taught by cards found by search plus the cited ones. (verified by reading the cards in full)
- **Card problems:** `cdn-content:security-poisoning-normalization`: Cited for cache keys but is about path normalization mismatches and poisoning; relevant to keys but not the Vercel caching question.
- **Evidence:** JD R4

#### N4 · Point a custom domain at a deployment. What DNS records are involved and why can it take time to work?

**W4 · thin** · requires N3

A strong answer contains:
- A (IPv4), CNAME for subdomains, ALIAS or HTTPS records at the apex because CNAME cannot sit at the zone apex; TXT for verification; CAA limits who may issue certificates; Vercel does not support IPv6 (AAAA)
- TTL controls how long resolvers cache; lower it about a day before a change; negative answers are cached too
- Certificate issuance depends on correct DNS (ACME challenge); misconfigured records are the usual cause
- Either use the provider's nameservers or add records at your DNS host

- **Cards:** `bagu:bagu-dns-1-resolve-ttl` `system-design:hi-sdx-dns-negative-caching`
- **Status reason:** TTL lowering before a switch and negative caching are taught; apex CNAME limit, ALIAS/HTTPS, CAA, TXT verification, ACME and nameserver delegation are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: A (IPv4), CNAME for subdomains, ALIAS or HTTPS records at the apex because CNAME cannot sit at the zone apex; TXT for verification; CAA limits who may issue certificates; Vercel does not support IPv6 (AAAA)
  - *absent*: Certificate issuance depends on correct DNS (ACME challenge); misconfigured records are the usual cause
  - *absent*: Either use the provider's nameservers or add records at your DNS host
- **Card problems:** `bagu:bagu-tls-handshake-1-ecdhe-cert`: Cited for certificate issuance but teaches the TLS handshake and chain validation; ACME issuance and DNS dependence are absent.; `cdn-content:net-setup-diagnosis`: Cited for DNS/TLS but teaches layer-by-layer diagnosis of connection failures, not custom-domain setup.
- **Home:** `cdn-content:networking.dns-tcp-tls`
- **Note:** JD D3 lists DNS.
- **Evidence:** dns (read 2026-12-15)

#### N5 · Next.js rendering modes: static, server-rendered, incremental, streaming. What runs where, and what breaks?

**W4 · thin** · requires N3

A strong answer contains:
- Static generation at build time; server rendering per request in a function; incremental static regeneration serves cached pages and regenerates after a TTL or on demand; streaming sends HTML and React Server Component payload in chunks
- Why it matters to an operator: which routes hit functions (cost, cold start, timeouts), which are served from CDN, which cache entries go stale after a deploy
- Framework-defined infrastructure: Vercel derives functions, routes and caches from the framework output, so an agent debugging an app must know the framework's conventions
- Hold at concept level: Chi codes Python; TypeScript syntax is not drilled

- **Cards:** `cdn-content:content-rendering-mode-choice` `cdn-content:content-rendering-personalization-leak` `cdn-content:content-ppr-boundary-placement` `cdn-content:content-rendering-hydration-budget` `cdn-content:content-isr-on-demand-invalidation`
- **Status reason:** Old status missing: cdn-content rendering cards (found by search) teach CSR/SSR/static choice, PPR/Suspense streaming boundaries, hydration cost and ISR invalidation; Vercel-specific operator view (which routes hit functions, stale after deploy) and framework-defined infrastructure are absent; P4 is a scope note, not content. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Why it matters to an operator: which routes hit functions (cost, cold start, timeouts), which are served from CDN, which cache entries go stale after a deploy
  - *absent*: Framework-defined infrastructure: Vercel derives functions, routes and caches from the framework output, so an agent debugging an app must know the framework's conventions
  - *absent*: Hold at concept level: Chi codes Python; TypeScript syntax is not drilled
- **Home:** `cdn-content:runtimes`
- **Note:** JD B3 'Next.js'; Chi has used Next.js (AikiCard).
- **Evidence:** JD B3; blog-agent 'Framework-defined infrastructure' (2026-12-15)

#### N6 · HTTP basics that matter when debugging: status classes, retries, timeouts, and idempotent methods.

**W3 · covered** · requires N3

A strong answer contains:
- 2xx, 3xx, 4xx (client), 5xx (server); 429 and 503 may carry Retry-After; 502 and 504 come from a proxy
- Safe to retry: idempotent methods and 5xx/timeouts; do not retry 4xx
- Timeouts at every layer must nest (client > proxy > function)

- **Cards:** `system-design:hi-c-sd-networking-essentials-n09-http-methods` `bagu:bagu-retry-1-what-to-retry` `system-design:hi-sdx-rel-server-backoff` `cdn-content:fnd-request-latency-budget`
- **Status reason:** Status classes, Retry-After, retry rules and deadline budgets across layers are taught; 502/504-from-proxy is only one line. (verified by reading the cards in full)
- **Card problems:** `cdn-content:runtime-polyglot-error-vocabulary`: Cited for status classes but teaches a cross-runtime error contract; useful for retryability, not HTTP status basics.
- **Evidence:** inference

### U · Streaming, chat surfaces, generative UI

#### U1 · Stream a model's answer to a browser: protocol, partial structures, cancel and reconnect.

**W5 · thin** · requires F1

A strong answer contains:
- Server-sent events: chunked response of typed JSON frames ending with [DONE]; AI SDK's UI message stream has lifecycle (start, start-step, finish), text-start/delta/end, tool-input-start/delta/available, tool-output-available, approval request/response, error, abort
- Parse incrementally: buffer partial frames and partial JSON, key text parts by id, handle a retry that resets output since the last step boundary
- Cancel: client abort propagates to the model call and tool work; avoid paying for abandoned generations
- Reconnect: SSE supports last-event-id style resume; a durable run needs an offset-based stream the client can re-attach to (the AI SDK page does not document resumable streams)
- Proxies and buffering can break streaming; keep-alive and timeouts

- **Cards:** `system-design:hi-c-sd-realtime-updates-n07-sse` `ml-system-design:msd-llm-platform-inference-service-streaming` `system-design:hi-c-sd-realtime-updates-b02-sse-wire` `system-design:hi-c-sd-realtime-updates-x04-sse-resume` `bagu:bagu-websocket-push-3-sse-vs-ws` `system-design:hi-c-sd-chatgpt-n14-cancel-run`
- **Status reason:** SSE mechanics, cancel propagation, last-event-id resume, proxy buffering and heartbeat are taught; typed UI-message stream frames and incremental parsing of partial JSON are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Server-sent events: chunked response of typed JSON frames ending with [DONE]; AI SDK's UI message stream has lifecycle (start, start-step, finish), text-start/delta/end, tool-input-start/delta/available, tool-output-available, approval request/response, error, abort
  - *absent*: Parse incrementally: buffer partial frames and partial JSON, key text parts by id, handle a retry that resets output since the last step boundary
- **Card problems:** `ml-system-design:msd-llm-platform-inference-service-streaming`: States an SSE stream cannot be resumed (engine keeps no replay), which is the opposite of the durable offset-based stream P4 asks for; correct for a bare inference server, but a reader must not take it as the agent answer.; `ml-system-design:msd-serving-architecture-sync-async-stream`: Cited for streaming but only chooses sync/async/stream by latency; says nothing on partial parsing, cancel or reconnect.
- **Home:** `ai-eng:t12.streaming`
- **Note:** JD D4 polished experiences.
- **Evidence:** aisdk-stream (read 2026-12-15)

#### U2 · How should a chat UI show tool calls, long-running work and approvals?

**W4 · thin** · requires U1, G4

A strong answer contains:
- Render typed parts: text, reasoning, tool call (running, done, failed), approval request with the exact action and Approve/Deny, sources
- Show progress for slow work and collapse detail by default; let users open the evidence
- Approval UI must show target and effect; expiry and who may approve
- Show stop/interrupt; keep the transcript after refresh

- **Cards:** `system-design:hi-c-sd-chatgpt-n14-cancel-run`
- **Status reason:** Searched generative UI, tool-call display, approval UI, AI SDK: zero hits. Only the stop-button / cancel-run mechanism is taught (and that a closed tab is not a cancel); no card on rendering tool calls, progress or approval UIs. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Render typed parts: text, reasoning, tool call (running, done, failed), approval request with the exact action and Approve/Deny, sources
  - *absent*: Show progress for slow work and collapse detail by default; let users open the evidence
  - *absent*: Approval UI must show target and effect; expiry and who may approve
- **Home:** `ai-eng:t12.progress-and-approvals`
- **Evidence:** aisdk-stream, aisdk-agents (2026-12-15)

#### U3 · Generative UI: when should the agent return structured data that the client renders as components instead of text?

**W3 · missing** · requires U2, F3

A strong answer contains:
- Stream typed data parts (custom data-* types) the front end maps to components: charts for metrics, log tables, diff views
- Use when output is naturally tabular or visual (error rate over time) or needs interaction (confirm button)
- Validate the schema; fall back to text; do not render untrusted HTML or links

- **Cards:** none
- **Status reason:** Zero hits for generative UI, typed data parts or rendering structured output as components; schema validation exists only in the structured-output cards of area F. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Stream typed data parts (custom data-* types) the front end maps to components: charts for metrics, log tables, diff views
  - *absent*: Use when output is naturally tabular or visual (error rate over time) or needs interaction (confirm button)
  - *absent*: Validate the schema; fall back to text; do not render untrusted HTML or links
- **Home:** `ai-eng:t12.generative-ui`
- **Note:** Low weight: UI craft, not Python.
- **Evidence:** aisdk-stream; agent-slack (charts, log tables, PR diff views as separate Slack messages)

#### U4 · Build the agent into Slack. What are the constraints and the design?

**W5 · missing** · requires U1, G3, D5

A strong answer contains:
- Receive events over HTTP, verify the signing secret, answer within Slack's short ack window and do the work asynchronously (a durable workflow) while posting a working status
- Thread is the unit of context and of team scope (Vercel: one team per thread, cannot switch); thread messages from many people are context, not authority
- Identity: link Slack user to product user with OAuth (Sign in with Vercel); approvals only by the requester or an authorised team member; plans expire
- Format: concise, split long results, charts and tables as extra messages; no replies in externally shared channels; ignore edits that add a mention
- Interrupt with a stop command; sign-out command; rate limits

- **Cards:** none
- **Status reason:** All 'Slack' cards are about the Slack job-queue system design or email/Slack etiquette; nothing on Slack Events API, signing secret, ack window, threads as context, OAuth identity linking or approvals in a chat surface. OAuth flow cards (hi-sdx-sec-oauth-*) exist but are not tied to linking users. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Receive events over HTTP, verify the signing secret, answer within Slack's short ack window and do the work asynchronously (a durable workflow) while posting a working status
  - *absent*: Thread is the unit of context and of team scope (Vercel: one team per thread, cannot switch); thread messages from many people are context, not authority
  - *absent*: Identity: link Slack user to product user with OAuth (Sign in with Vercel); approvals only by the requester or an authorised team member; plans expire
  - *absent*: Format: concise, split long results, charts and tables as extra messages; no replies in externally shared channels; ignore edits that add a mention
  - *absent*: Interrupt with a stop command; sign-out command; rate limits
- **Home:** `ai-eng:t12.slack`
- **Note:** JD D4 Slack.
- **Evidence:** agent-slack (read 2026-12-15); wf (Chat SDK requestApproval)

#### U5 · What changes when the same agent runs in a CLI?

**W3 · thin** · requires U1

A strong answer contains:
- Interactive TTY versus non-interactive: streaming text, spinners, approval prompts versus flags and exit codes
- Machine-readable output (--json) because other agents and scripts call the CLI; Vercel CLI exposes logs, metrics, curl --trace and docs/kb search in JSON for coding agents
- Auth by device or token flow; secrets in the keychain
- Idempotent commands and clear errors

- **Cards:** `ai-dev:aid-headless-batch`
- **Status reason:** Old status missing: headless-mode card teaches non-interactive runs (no prompts, pre-approved tools, turn/budget caps, JSON output); CLI auth flow, idempotent commands and 'CLI called by other agents' are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Machine-readable output (--json) because other agents and scripts call the CLI; Vercel CLI exposes logs, metrics, curl --trace and docs/kb search in JSON for coding agents
  - *absent*: Auth by device or token flow; secrets in the keychain
  - *absent*: Idempotent commands and clear errors
- **Home:** `ai-eng:t12.cli`
- **Note:** JD D4 CLI.
- **Evidence:** obs, agent (2026-12-15)

#### U6 · One agent, many surfaces. How do you structure it so dashboard, Slack and CLI stay consistent?

**W5 · missing** · requires U4, G4, D1

A strong answer contains:
- One agent core with a session model and a durable run; thin adapters per surface translate events to messages, buttons or terminal output
- A shared permission and approval model; surface-specific capabilities (buttons, files) declared, not assumed
- Context sources differ per surface (dashboard page context, Slack thread, CLI working directory); make them explicit inputs
- Hand off between surfaces (Slack to a Code channel); one trace format

- **Cards:** none
- **Status reason:** Searched adapter, surface and multi-channel: only generic adapter-pattern and provider-adapter cards; nothing on one agent core serving dashboard, Slack and CLI. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: One agent core with a session model and a durable run; thin adapters per surface translate events to messages, buttons or terminal output
  - *absent*: A shared permission and approval model; surface-specific capabilities (buttons, files) declared, not assumed
  - *absent*: Context sources differ per surface (dashboard page context, Slack thread, CLI working directory); make them explicit inputs
  - *absent*: Hand off between surfaces (Slack to a Code channel); one trace format
- **Home:** `ai-eng:t12.one-agent-many-surfaces`
- **Note:** JD About: 'a single agent that appears pervasively across surfaces'.
- **Evidence:** JD About; blog-eve (2026-12-15)

### Q · Product sense for AI features

#### Q1 · What makes an AI interaction feel good, and how would you build one without a designer?

**W5 · thin** · requires U2

A strong answer contains:
- Fast first feedback and visible progress; show the work that builds trust (what it looked at) without flooding the user
- Make the next action obvious: accept, edit, undo; reversible by default
- Expose uncertainty honestly and offer an easy way to correct the agent
- Collect feedback in the flow (accept/reject, thumbs, edits) and read implicit signals
- Defensive UX: assume it will be wrong sometimes and make errors cheap

- **Cards:** `ai-eng:aie-defensive-ux-principles` `ai-eng:aie-defensive-ux-redesign` `ai-eng:aie-feedback-design-collect`
- **Status reason:** Defensive UX, correction/undo, uncertainty options and in-flow feedback (explicit and implicit) are taught; fast first feedback / visible progress and showing the work without flooding are only touched (attribution). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Fast first feedback and visible progress; show the work that builds trust (what it looked at) without flooding the user
- **Home:** `ai-eng:t12.good-ai-interaction`
- **Note:** JD R3 'strong product and UI sense'.
- **Evidence:** JD R3

#### Q2 · When should the agent act on its own and when ask first?

**W5 · covered** · requires T7, G4

A strong answer contains:
- Risk tier by reversibility and blast radius; ask before irreversible or production-changing steps, act on reads
- Autonomy ramps with evidence: read-only, then suggest, then act inside limits; track acceptance rates to widen the boundary
- Too many prompts breed approval fatigue; fewer, better-targeted prompts
- Explain the plan in terms the user can check

- **Cards:** `ai-eng:aie-hitl-approval-points` `ai-eng:aie-hitl-approval-fatigue` `ai-eng:aie-tool-side-effect-tiers`
- **Status reason:** Risk tiers by reversibility, crawl-walk-run with an acceptance metric, approval fatigue and clear prompts are all taught. (verified by reading the cards in full)
- **Evidence:** agent-perm (2026-12-15)

#### Q3 · How would you measure whether the agent is working?

**W5 · thin** · requires E3

A strong answer contains:
- Outcome metrics: issue resolved, time to diagnosis, suggestions accepted, tickets resolved without a human, escalation rate
- Quality guardrails: wrong-answer rate, false-positive review comments, unsafe-action attempts, user corrections
- Efficiency: cost and latency per task; cost per success including failures
- Read quality and business metrics together; leading indicators from implicit feedback
- Segment by task type and customer; averages hide failing slices

- **Cards:** `ai-eng:aie-quality-vs-business-metrics` `ai-eng:aie-feedback-explicit-implicit` `ai-eng:aie-feedback-signal-interpretation`
- **Status reason:** Failure-mode-first metrics, business correlation, implicit feedback and slicing are taught; cost and latency per successful task (including failures) is only listed as metrics. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Efficiency: cost and latency per task; cost per success including failures
- **Home:** `ai-eng:t08.quality-metrics-business-metrics`
- **Evidence:** inference; JD About 'resolves the majority'

#### Q4 · The agent gives a wrong or uncertain answer. What does the user see?

**W4 · covered** · requires Q1, I9

A strong answer contains:
- Say what it checked and what it could not; mark inference; never present a guess as fact
- Provide the evidence trail and a one-click way to challenge or redo with more data
- Make recovery cheap: undo, revert PR, re-run investigation with fresh data (Vercel has an 'Investigate again' button)
- Capture the correction as a labelled example

- **Cards:** `ai-eng:aie-defensive-ux-redesign` `ai-eng:aie-defensive-ux-principles` `ai-eng:aie-quality-vs-business-metrics`
- **Status reason:** Defensive-UX redesign teaches cautious wording, evidence links, mark-wrong and regenerate, and sending corrections back to the eval set; 'Investigate again' is a Vercel detail only. (verified by reading the cards in full)
- **Home:** `ai-eng:t09.defensive-ux`
- **Evidence:** agent-inv (2026-12-15)

#### Q5 · You have 4 weeks and three surfaces. What would you build first for the unified agent?

**W4 · missing** · requires Q3, U6

A strong answer contains:
- Pick the surface where users already are and where the agent already has a verified win (alerts and PR reviews today)
- Unify the core (session, permissions, tools, trace) before more surfaces; one well-measured loop beats three shallow ones
- Define the metric that unlocks widening autonomy
- Cut scope with explicit non-goals; ship behind a flag to a few teams

- **Cards:** `sr-craft:src-scope-negotiation`
- **Status reason:** No cited cards. Searched MVP, non-goal, scope cut, unify core: only generic scope-negotiation and goals/non-goals cards; surface choice, core-before-surfaces and autonomy metric absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Pick the surface where users already are and where the agent already has a verified win (alerts and PR reviews today)
  - *absent*: Unify the core (session, permissions, tools, trace) before more surfaces; one well-measured loop beats three shallow ones
  - *absent*: Define the metric that unlocks widening autonomy
  - *mentioned*: Cut scope with explicit non-goals; ship behind a flag to a few teams
- **Home:** `sr-craft:t03.prioritization-frameworks`
- **Note:** Product-sense round.
- **Evidence:** inference

#### Q6 · Build a small feature in an hour or two while the interviewer watches, judged like a pull request. What do you cut and what must be polished?

**W4 · thin** · requires Q1, U1

A strong answer contains:
- Scope to fit the time and say what you cut and why; skip CRUD and auth boilerplate; keep one vertical slice working end to end
- Handle empty, loading and error states, because the reviewer judges the user experience
- State the data model and be able to explain it; keep changes small and consistent with the existing codebase
- Write one or two tests on the part most likely to break; leave a short note of next steps
- Language is an open question (JD says strong TypeScript, Python a good fit): ask in the exploratory chat

- **Cards:** `code-core:cc-round-formats-machine-coding` `code-core:cc-round-formats-hidden-vs-human` `code-core:cc-round-formats-take-home`
- **Status reason:** Old status missing: code-core round-format cards (found by search) teach scoping a timed build, end-to-end core first and what is wasted; empty/loading/error states, data-model explanation and the language question are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Handle empty, loading and error states, because the reviewer judges the user experience
  - *mentioned*: State the data model and be able to explain it; keep changes small and consistent with the existing codebase
  - *mentioned*: Write one or two tests on the part most likely to break; leave a short note of next steps
  - *absent*: Language is an open question (JD says strong TypeScript, Python a good fit): ask in the exploratory chat
- **Home:** `narrative:round.formats`
- **Note:** JD D4 'without waiting for a designer'.
- **Evidence:** CATALOG V2 (1 snippet report plus Sierra, Cursor first-hand posts at other companies)

### P · Python practical coding

#### P1 · Live coding: fan out N async calls with a concurrency limit, per-call timeout, partial failure handling and clean cancellation.

**W5 · thin** · requires T4

A strong answer contains:
- asyncio.TaskGroup (3.11) cancels siblings when one fails; gather runs on and returns the first exception unless return_exceptions=True: pick on purpose
- Semaphore bounds in-flight calls; asyncio.timeout or wait_for per call (wait_for waits for the cancel to finish before raising)
- Cancellation raises CancelledError at the next await; re-raise it after cleanup, never swallow it
- Blocking libraries go through to_thread; do not call them on the event loop
- Return a result object per call (ok/error) so the loop above can decide

- **Cards:** `low-level-design:concurrency-asyncio-gather-taskgroup` `python:taskgroup-cancels-siblings-on-error-gather-does-not` `python:paginated-fetch-semaphore-plus-retry-pattern` `low-level-design:concurrency-depth-asyncio-cancel` `python:wait-for-timeout-cancels-and-waits` `low-level-design:concurrency-asyncio-never-block-loop`
- **Status reason:** TaskGroup vs gather, semaphore, wait_for/timeout, CancelledError re-raise and to_thread are all taught (to_thread card found by search); the per-call result object is only touched, so the leaf is thin by one minor point. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Return a result object per call (ok/error) so the loop above can decide
- **Home:** `python:asyncio.gather-wait-timeout`
- **Evidence:** JD R1 'Deep Python experience is a great fit'

#### P2 · Live coding: a retry helper with exponential backoff, jitter, Retry-After and an error classifier, testable without sleeping.

**W5 · covered** · requires P1

A strong answer contains:
- Retry only retryable classes; honour Retry-After when given; backoff base*2^n capped, with full or decorrelated jitter
- Inject the sleep function and the random source so tests are instant and repeatable
- Respect an overall deadline, not only a count; return the last error with attempts attached
- Idempotency: only retry calls that are safe to repeat

- **Cards:** `low-level-design:errors-retry-backoff-jitter` `python:craft-retry-backoff-dead-letter-3-clock-not-sleep` `python:craft-retry-backoff-dead-letter-5-across-problems-and-scales` `low-level-design:api-error-contract-retryable` `bagu:bagu-retry-1-what-to-retry`
- **Status reason:** Backoff with cap and full jitter, Retry-After, error classes, injected rng/clock, deadline and idempotency are all taught. (verified by reading the cards in full)
- **Evidence:** inference

#### P3 · Live coding: call an HTTP API from Python with httpx or aiohttp. What do you configure and what do you test?

**W4 · missing** · requires P1

A strong answer contains:
- One reusable async client (connection pooling), not one per request; context manager closes it
- Separate connect, read and total timeouts; limits on connections; raise_for_status then map status to your error classes
- Stream large or long responses (iterate lines or chunks) rather than reading the body
- Test with a mock transport or recorded responses, never the real network
- Auth headers from a credential provider, not hard-coded

- **Cards:** none
- **Status reason:** Searched httpx, aiohttp, MockTransport, raise_for_status, iter_lines, client reuse: nothing teaches the client-side configuration or mocking; only the SSE wire format touches streaming responses. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: One reusable async client (connection pooling), not one per request; context manager closes it
  - *absent*: Separate connect, read and total timeouts; limits on connections; raise_for_status then map status to your error classes
  - *mentioned*: Stream large or long responses (iterate lines or chunks) rather than reading the body
  - *absent*: Test with a mock transport or recorded responses, never the real network
  - *absent*: Auth headers from a credential provider, not hard-coded
- **Card problems:** `python:paginated-fetch-semaphore-plus-retry-pattern`: Cited for an HTTP-client question but is an asyncio pagination pattern; it never names httpx/aiohttp, timeouts split by phase or client reuse.
- **Home:** `python:asyncio.streams-protocols`
- **Evidence:** inference

#### P4 · Live coding: parse a streamed model response (SSE or newline-delimited JSON) where chunks split frames mid-way, and assemble tool-call arguments.

**W5 · thin** · requires P3, U1

A strong answer contains:
- Keep a buffer; split on the frame delimiter; carry the incomplete tail to the next chunk; handle a final frame without trailing newline
- Parse 'data:' lines, skip comments and keep-alives, stop at [DONE]; tolerate unknown event types
- Tool-call arguments arrive as JSON text deltas: concatenate per call id, parse only when complete (or use a tolerant partial parser for previews)
- Properties to test: chunk boundaries at every byte position give the same result; malformed frame does not crash the stream

- **Cards:** `llm-inference:li-stack-openai-api-sse-stream-format` `bagu:bagu-tcp-keepalive-sticky-1-keepalive-framing`
- **Status reason:** SSE frame format, [DONE], mid-stream error events and the stream-is-bytes framing problem are taught; carrying the incomplete tail across chunks, tool-call argument delta assembly and boundary-position property tests are absent (zero hits for argument deltas). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Keep a buffer; split on the frame delimiter; carry the incomplete tail to the next chunk; handle a final frame without trailing newline
  - *absent*: Tool-call arguments arrive as JSON text deltas: concatenate per call id, parse only when complete (or use a tolerant partial parser for previews)
  - *absent*: Properties to test: chunk boundaries at every byte position give the same result; malformed frame does not crash the stream
- **Home:** `code-core:input.structured`
- **Note:** A likely practical exercise for streaming work.
- **Evidence:** inference; aisdk-stream (2026-12-15)

#### P5 · Live coding: a tiny durable step runner. Steps record results in a journal so a crashed run resumes without redoing completed work.

**W5 · thin** · requires D3, P2

A strong answer contains:
- Journal keyed by (run id, step index or name) holding input hash and result, written atomically before moving on
- On start, replay: a step with a recorded result returns it; the first missing step executes
- Detect non-determinism: if the call sequence differs from the journal, fail loudly
- Side effects use idempotency keys derived from run id and step
- Tests: crash after each step (inject failure), restart, assert each effect happened exactly once

- **Cards:** `python:craft-idempotency-key-stores-result-1-claim-run-store` `ai-eng:aie-durable-execution-checkpoint-design` `low-level-design:lcp-tool-call-agent-reflection-irreversible-restart`
- **Status reason:** Checkpoint record, resume replay and idempotency keys are taught; detecting non-determinism against the journal and crash-after-each-step tests are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Detect non-determinism: if the call sequence differs from the journal, fail loudly
  - *absent*: Tests: crash after each step (inject failure), restart, assert each effect happened exactly once
- **Card problems:** `python:craft-append-only-log-derived-state-5-scales-event-sourcing`: Cited for the journal but teaches snapshot arrays and event sourcing concepts; a reader needs the checkpoint-design card for the step journal.; `code-core:cc-model-idem-replay-no-second-row`: Cited for idempotent replay but is about ledger output rows; replay-not-a-movement is not the durable-runner point.
- **Home:** `python:craft.patterns.append-only-log-derived-state`
- **Evidence:** JD D2

#### P6 · Live coding: read a large log file, group errors by fingerprint, and report top groups with counts and first/last seen.

**W4 · covered** · requires P1

A strong answer contains:
- Stream the file; parse each line defensively (skip malformed lines but count them)
- Fingerprint: strip numbers, ids, hex, timestamps and quoted values, keep the shape; hash it
- Group with a dict of counters plus first/last timestamp and one example; memory stays bounded by distinct fingerprints
- Top-k with a heap; time buckets for rate changes; deterministic output order

- **Cards:** `test-release:tr-triage-signatures-compute` `code-core:cc-input-lp-optional-trailing-field` `low-level-design:bank-log-processing-stream-pipeline` `code-core:cc-toolbox-heap-topk` `system-design:hi-sdx-et-04-grouping`
- **Status reason:** Streaming pipeline with bounded state, fingerprint normalisation, first/last seen and times_seen grouping, and size-k heap are taught by cards found by search plus the cited signature card. (verified by reading the cards in full)
- **Card problems:** `code-core:cc-verification-edge-duplicate-and-out-of-order`: Cited for log grouping but teaches testing duplicates and ordering; not a log-grouping card.
- **Evidence:** JD D1; inference

#### P7 · Live coding: parse and validate structured model output into typed objects, and retry with the validation error as feedback.

**W4 · thin** · requires F3, P2

A strong answer contains:
- Parse at the boundary into a frozen dataclass or pydantic model; reject unknown or out-of-range fields
- On failure, build a short error message listing the field and the rule, append it to the conversation, retry up to a small limit
- Never let an unvalidated dict flow into business logic

- **Cards:** `python:craft-validated-construction-5-parse-dont-validate` `python:craft-validated-construction-1-validate-in-post-init` `system-design:hi-sdx-ai-guardrails` `ai-eng:aie-structured-outputs-four-layers`
- **Status reason:** Parse-at-the-boundary into frozen typed objects is taught; retry with the validation error appended to the conversation is only one line in the guardrails card (and the structured-outputs card teaches generation-side layers, not the loop). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: On failure, build a short error message listing the field and the rule, append it to the conversation, retry up to a small limit
- **Home:** `python:craft.idioms.validated-construction`
- **Evidence:** inference

#### P8 · Live coding: test an agent loop with no network, no sleeping and deterministic randomness.

**W4 · thin** · requires T3

A strong answer contains:
- Inject the model client, clock and random source; do not patch globals
- Scripted fake model: a list of responses (including tool-call turns) consumed in order; Mock side_effect with a sequence does the same
- Assert on the tool calls made and the final transcript; one test per failure branch (unknown tool, bad args, step limit)
- Keep a small number of real-model smoke tests outside CI

- **Cards:** `python:craft-seams-for-testing-4-inject-not-patch` `python:test-mock-side-effect-vs-return-value` `python:test-mock-assert-called-once-vs-any-call` `low-level-design:ai-agent-loop-stop-and-transcript`
- **Status reason:** Inject-not-patch and sequenced side_effect fakes are taught; assertions on the tool-call transcript and failure-branch tests are only mock-assert syntax; real-model smoke tests absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Assert on the tool calls made and the final transcript; one test per failure branch (unknown tool, bad args, step limit)
  - *absent*: Keep a small number of real-model smoke tests outside CI
- **Home:** `python:craft.architecture.seams-for-testing`
- **Evidence:** inference

#### P9 · Live coding: run tasks with dependencies in parallel (a tool or step DAG), detecting cycles.

**W3 · thin** · requires P1

A strong answer contains:
- Kahn's algorithm with in-degrees to get ready tasks; run ready tasks concurrently up to a limit; when a task finishes decrement dependants
- Report a concrete cycle, not just 'cycle exists'; on a failure cancel only dependants
- Keep the scheduler a pure function over state so it can be tested without threads

- **Cards:** `python:craft-dependency-graph-cycle-detection-1-kahn-and-the-concrete-cycle` `python:craft-dependency-graph-cycle-detection-5-across-problems-and-scales`
- **Status reason:** Kahn with ready queue as scheduler, concrete cycle reporting and rerun-only-downstream are taught; scheduler-as-pure-function for thread-free tests is implied only. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Keep the scheduler a pure function over state so it can be tested without threads
- **Card problems:** `code-core:cc-algorithms-topological-longest-path`: Cited for DAG execution but is the longest-path (earliest finish) problem, not a concurrent runner.
- **Home:** `python:craft.patterns.dependency-graph-cycle-detection`
- **Evidence:** inference

#### P10 · Live coding: keep a message list within a token budget.

**W3 · thin** · requires C1

A strong answer contains:
- Count tokens with the model's tokenizer or a safe overestimate; reserve room for the output and tool definitions
- Pin the system prompt and the task goal; drop or summarise oldest tool results first, keep the latest turns whole
- Never split a tool call from its result; keep message pairs consistent or the API rejects the request
- Property test: output never exceeds the budget and always starts with the pinned messages

- **Cards:** `bagu:bagu-context-compression-1-budget-compact-isolate` `ai-literacy:ail-use-tool-calling-client-server-tool-choice`
- **Status reason:** Old status missing: context-compression card (found by search) teaches fixed-first budgeting, clearing old tool results first and compaction; token counting with reserve, keeping tool call/result pairs and the property test are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Count tokens with the model's tokenizer or a safe overestimate; reserve room for the output and tool definitions
  - *mentioned*: Never split a tool call from its result; keep message pairs consistent or the API rejects the request
  - *absent*: Property test: output never exceeds the budget and always starts with the pinned messages
- **Home:** `python:craft.patterns.bounded-containers-every-dict-has-an-exit`
- **Evidence:** inference

#### P11 · Model a run's lifecycle as a state machine: queued, running, waiting for approval, succeeded, failed, cancelled.

**W3 · covered** · requires D5

A strong answer contains:
- Transition table as data: which event moves which state to which; illegal transitions raise
- Terminal states are final; cancel is allowed from any non-terminal state
- Persist state with a version to reject stale updates (generation token)

- **Cards:** `low-level-design:hi-c-lld-patterns-n10-state-machine` `python:craft-transition-table-state-machine-3-three-encodings` `python:craft-generation-token-stale-detection-5-scales-fencing`
- **Status reason:** Transition tables with empty terminal sets and illegal-transition errors, plus generation/fencing tokens against stale updates (found by search), are taught. (verified by reading the cards in full)
- **Evidence:** inference

#### P12 · Live coding: count hits per key over time and return the total in a window; then a rate limiter. Say what happens at the window boundary.

**W5 · covered** · requires P1

A strong answer contains:
- Clarify first: what is a hit, what is a window, are timestamps ordered, one key or many, memory limit
- Structures: deque of timestamps per key (exact, memory grows with traffic), fixed buckets per second (bounded, approximate at edges), token bucket with lazy refill (no background thread); evict idle keys
- Fixed window lets up to 2N through across a boundary; sliding window or token bucket does not
- Inject the clock so tests do not sleep; discuss concurrent callers (lock or atomic counter) and complexity per call
- Build the second function on the first without a rewrite: this is the one coding prompt reported for Vercel (CATALOG V1, snippet-level evidence)

- **Cards:** `low-level-design:problems-rate-limiter-token-bucket-lazy-refill` `low-level-design:amz-rate-limiter-token-bucket-code` `low-level-design:problems-rate-limiter-fixed-window-boundary-burst` `low-level-design:problems-rate-limiter-used-is-the-seam` `code-core:cc-chrono-windows-denied-not-recorded` `low-level-design:lcp-rate-limiter-state-and-invariant` `code-core:cc-round-comm-questions-that-pay` `python:craft-seams-for-testing-4-inject-not-patch`
- **Status reason:** Lazy-refill token bucket, fixed-window 2x boundary burst with arithmetic, window sliding structures, injected clock and rejected-not-recorded are taught; P5 (second function on the first) is the shared-skeleton seam card; locking of concurrent callers is not explicit. (verified by reading the cards in full)
- **Note:** Highest-confidence Vercel-specific coding family.
- **Evidence:** CATALOG V1 (2 snippet reports, 2025-07 and 2026-03)

#### P13 · Live coding: a cache with TTL expiry and LRU eviction, then a task queue with concurrency limits and retries.

**W4 · covered** · requires P2

A strong answer contains:
- Hash map plus ordering structure (OrderedDict or doubly linked list) for O(1) get and evict; TTL checked lazily on access with an injected clock
- Bounded containers: every map needs an exit (size cap, expiry, eviction)
- Single flight: concurrent misses for the same key share one fetch
- Queue: worker pool with a semaphore, backpressure when full, retry with backoff, dead-letter after the limit

- **Cards:** `python:craft-bounded-containers-every-dict-has-an-exit-5-across-problems-and-scales` `python:craft-single-flight-coalescing-5-across-problems-and-scales` `low-level-design:problems-thread-pool-backpressure-semaphore-not-queue-maxsize` `python:paginated-fetch-semaphore-plus-retry-pattern`
- **Status reason:** LRU via OrderedDict, bounded containers, single flight, semaphore backpressure, retry with dead letter are all taught; lazy TTL check with injected clock is only implied. (verified by reading the cards in full)
- **Evidence:** SEO prep sites repeat these for Vercel (CATALOG V1); low confidence

### TS · TypeScript reading (low weight)

#### TS1 · Read AI SDK code written in TypeScript: generateText, streamText, tool definitions with zod schemas, async iteration. Map each to Python.

**W2 · missing** · requires T2, P1

A strong answer contains:
- generateText returns when done; streamText returns an async iterable of parts; a tool is { description, inputSchema (zod), execute }
- zod schema is the same job as a pydantic model: validate arguments and produce the JSON schema sent to the model
- async/await and Promise.all map to asyncio.gather; try/catch with typed narrowing maps to except
- Hold at reading level; the JD asks for strong TypeScript, so ask the recruiter whether a coding round may be done in Python (open question)

- **Cards:** none
- **Status reason:** Zero cards on AI SDK generateText/streamText/zod; pydantic-style boundary parsing and asyncio.gather exist but the TypeScript-to-Python mapping is not taught. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: generateText returns when done; streamText returns an async iterable of parts; a tool is { description, inputSchema (zod), execute }
  - *mentioned*: zod schema is the same job as a pydantic model: validate arguments and produce the JSON schema sent to the model
  - *mentioned*: async/await and Promise.all map to asyncio.gather; try/catch with typed narrowing maps to except
  - *absent*: Hold at reading level; the JD asks for strong TypeScript, so ask the recruiter whether a coding round may be done in Python (open question)
- **Home:** `vercel:stack.reading-typescript`
- **Note:** JD R1: 'strong TypeScript skills. Deep Python experience is a great fit too'.
- **Evidence:** JD R1; aisdk-agents (2026-12-15)

#### TS2 · How is a chat endpoint wired in Next.js: a route handler returning a streamed response, and a client hook consuming it?

**W2 · missing** · requires U1, TS1

A strong answer contains:
- Route handler calls streamText and returns the UI message stream as an SSE response
- Client hook (useChat) keeps messages as typed parts and renders by part type
- Server holds secrets and tools; the client never sees credentials
- Chi has built this shape in AikiCard: reuse as the example

- **Cards:** none
- **Status reason:** Zero cards on route handlers streaming responses, useChat or typed UI parts; secrets-handling and Chi's AikiCard story exist but only as neighbouring material (the AikiCard cards are behavioural stories, not the architecture). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Route handler calls streamText and returns the UI message stream as an SSE response
  - *absent*: Client hook (useChat) keeps messages as typed parts and renders by part type
  - *mentioned*: Server holds secrets and tools; the client never sees credentials
  - *mentioned*: Chi has built this shape in AikiCard: reuse as the example
- **Home:** `vercel:stack.reading-typescript`
- **Evidence:** aisdk-stream (2026-12-15)

### V · Vercel facts

#### V1 · What do you know about Vercel Agent?

**W5 · missing** · requires I1, K1, G4

A strong answer contains:
- Public beta on Pro and Enterprise: Chat (dashboard and Slack), Code Review, Security Review (triggered by push events, so it also covers direct and force pushes to production), Investigations, Installation (analyses a repo and opens a PR adding Vercel products), Flag cleanup (PR that removes a flag, never merges)
- Uses project, deployment, log, metric, config, usage and repository context; read-only by default; uses sandboxes to reproduce issues and validate generated code
- Billing: provider token rates at no markup plus a Vercel token rate of $0.25 per million tokens for Code Review and Investigations; Investigations need Observability Plus and agent billing
- The job posting says the team is unifying these into one agent across dashboard, CLI, Slack; adds multi-step reasoning, sandboxed code execution, real actions; the support agent and conversational code generation are also in scope
- Not public in anything read: models used, the investigation loop's tools and prompts, eval method, how skills reach the agent, support-agent internals

- **Cards:** none
- **Status reason:** No cited cards; 'Vercel' appears only in the Amazon behavioural cards (nr-amz-r3-*), none on the product. Every point is Vercel-only knowledge and absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Public beta on Pro and Enterprise: Chat (dashboard and Slack), Code Review, Security Review (triggered by push events, so it also covers direct and force pushes to production), Investigations, Installation (analyses a repo and opens a PR adding Vercel products), Flag cleanup (PR that removes a flag, never merges)
  - *absent*: Uses project, deployment, log, metric, config, usage and repository context; read-only by default; uses sandboxes to reproduce issues and validate generated code
  - *absent*: Billing: provider token rates at no markup plus a Vercel token rate of $0.25 per million tokens for Code Review and Investigations; Investigations need Observability Plus and agent billing
  - *absent*: The job posting says the team is unifying these into one agent across dashboard, CLI, Slack; adds multi-step reasoning, sandboxed code execution, real actions; the support agent and conversational code generation are also in scope
  - *absent*: Not public in anything read: models used, the investigation loop's tools and prompts, eval method, how skills reach the agent, support-agent internals
- **Home:** `vercel:agent.product`
- **Note:** Likely opening question: what have you used or read?
- **Evidence:** agent, agent-inv, agent-pr, agent-perm, blog-agent (read 2026-12-15); JD About

#### V2 · What do you know about Vercel Sandbox, concretely?

**W5 · missing** · requires S2, S6

A strong answer contains:
- Firecracker microVM per sandbox, dedicated kernel, Linux images (default vercel/sandbox/universal with Node LTS and Python 3.14; Ubuntu, Arch or your own OCI image in Vercel Container Registry); root and sudo (Docker, FUSE, VPN work)
- SDKs: JavaScript (@vercel/sandbox) and Python (vercel.sandbox, async); CLI 'sandbox'; auth by Vercel OIDC token or access token
- Persistent by default (auto snapshot on stop), snapshots, Drives (persistent storage, up to 4 per sandbox), tags, lifecycle webhooks, Secure Compute static IPs, 19 regions (default iad1), multi-agent isolation with a Linux user per agent
- Firewall with credential brokering (see S3, S4); limits and prices in S5
- Vercel runs a public $1 million security challenge on the boundary; hardware side channels are acknowledged

- **Cards:** `system-design:hi-pt-coding-contest-platform-4-sandbox` `system-design:hi-c-sd-leetcode-b01-sandbox-beyond-containers`
- **Status reason:** Only the generic fact that containers share a kernel and gVisor/Firecracker add kernel isolation is mentioned; Vercel Sandbox images, SDKs, snapshots, Drives, regions and the security challenge are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Firecracker microVM per sandbox, dedicated kernel, Linux images (default vercel/sandbox/universal with Node LTS and Python 3.14; Ubuntu, Arch or your own OCI image in Vercel Container Registry); root and sudo (Docker, FUSE, VPN work)
  - *absent*: SDKs: JavaScript (@vercel/sandbox) and Python (vercel.sandbox, async); CLI 'sandbox'; auth by Vercel OIDC token or access token
  - *absent*: Persistent by default (auto snapshot on stop), snapshots, Drives (persistent storage, up to 4 per sandbox), tags, lifecycle webhooks, Secure Compute static IPs, 19 regions (default iad1), multi-agent isolation with a Linux user per agent
  - *absent*: Firewall with credential brokering (see S3, S4); limits and prices in S5
  - *absent*: Vercel runs a public $1 million security challenge on the boundary; hardware side channels are acknowledged
- **Home:** `vercel:stack.sandbox`
- **Evidence:** sbx, sbx-concepts, sbx-sec (read 2026-12-15)

#### V3 · What do you know about Vercel Workflows and the Workflow SDK?

**W5 · thin** · requires D2, D5, D6

A strong answer contains:
- Open-source Workflow SDK ('use workflow' and 'use step' directives); Vercel Workflows is the managed service: Functions run code, Queues dispatch steps, managed persistence stores the event log
- Four primitives: workflow, step, sleep (no compute while waiting), hook (wait for external event or webhook)
- Python support in beta (vercel-workflow package) with @wf.workflow and @wf.step decorators; also adapters to run elsewhere (Postgres World) and a local world for development
- Limits and behaviour in D3, D6, D7; each run is pinned to one region and one deployment by default; usage billed on events, data written and data retained
- WorkflowAgent (AI SDK) runs the agent loop inside a workflow so model and tool calls are steps

- **Cards:** `ai-eng:aie-durable-execution-basics` `system-design:hi-c-sd-temporal-y01-timer-signal-race`
- **Status reason:** Concepts exist under Temporal names (workflow/activity/event history, durable timer with no compute while waiting, signal, agent loop as the workflow with LLM and tool calls as retried activities); 'use workflow'/'use step', Python SDK, worlds, limits and billing are absent (zero hits). (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Open-source Workflow SDK ('use workflow' and 'use step' directives); Vercel Workflows is the managed service: Functions run code, Queues dispatch steps, managed persistence stores the event log
  - *mentioned*: Four primitives: workflow, step, sleep (no compute while waiting), hook (wait for external event or webhook)
  - *absent*: Python support in beta (vercel-workflow package) with @wf.workflow and @wf.step decorators; also adapters to run elsewhere (Postgres World) and a local world for development
  - *absent*: Limits and behaviour in D3, D6, D7; each run is pinned to one region and one deployment by default; usage billed on events, data written and data retained
- **Home:** `vercel:stack.workflow`
- **Note:** Python beta matters for Chi.
- **Evidence:** wf, wf-con (read 2026-12-15)

#### V4 · How does the AI SDK's agent loop terminate, and what can you change between steps?

**W4 · thin** · requires T3, T8

A strong answer contains:
- Loop ends when the model returns something other than tool calls, a called tool has no execute function, a tool call needs approval, or a stop condition fires
- stopWhen: step-count (ToolLoopAgent default 20, with a warning if it cuts off), named tool called, or custom function over steps (token or cost sums); generateText and streamText stop after one step unless set
- prepareStep runs before each step and may change model, active tools, tool choice, messages (pruning) or reasoning for that step only
- stoppedBy reports why (model, stop-condition, tool-without-execute, approval); a 'done' tool without execute plus required tool choice forces a clean exit
- runtimeContext (shared server state) and per-tool toolsContext (credentials, scopes) keep secrets out of the prompt

- **Cards:** `low-level-design:ai-agent-loop-stop-and-transcript` `ai-eng:aie-agent-loop-stop-budget` `ai-eng:aie-agent-loop-basics`
- **Status reason:** Loop ends when there are no tool calls, plus max steps, budget, repeat detection and verified 'done' are taught generically; stopWhen/prepareStep/stoppedBy/runtimeContext of the AI SDK are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: stopWhen: step-count (ToolLoopAgent default 20, with a warning if it cuts off), named tool called, or custom function over steps (token or cost sums); generateText and streamText stop after one step unless set
  - *absent*: prepareStep runs before each step and may change model, active tools, tool choice, messages (pruning) or reasoning for that step only
  - *absent*: stoppedBy reports why (model, stop-condition, tool-without-execute, approval); a 'done' tool without execute plus required tool choice forces a clean exit
  - *absent*: runtimeContext (shared server state) and per-tool toolsContext (credentials, scopes) keep secrets out of the prompt
- **Home:** `vercel:stack.ai-sdk`
- **Evidence:** aisdk-loop, aisdk-agents (read 2026-12-15)

#### V5 · What is eve, and how does it relate to the Vercel Agent?

**W3 · missing** · requires V3, T11, C4

A strong answer contains:
- Open-source framework for agents defined as files in an agent/ directory: instructions.md, tools/*.ts (zod input, optional needsApproval), skills/*.md (loaded when the topic comes up), subagents/, channels/ (HTTP, Slack, Discord, Teams, GitHub, Linear), schedules/ (cron), connections/ (MCP or OpenAPI with brokered auth)
- Runtime: each session is a workflow (durable, approvals pause without compute), sandbox per agent (Vercel Sandbox in production), OpenTelemetry spans, defineEval scripts run locally, on a deployment or in CI
- Vercel built its own 'super agent' with it; whether the Vercel Agent team uses eve internally is not stated in anything read
- Use as a reference design for the unified agent: skills, subagents, channels and approvals are the same concepts as the job posting

- **Cards:** `ai-dev:aid-skills` `ai-eng:aie-subagent-context-isolation` `ai-eng:aie-hitl-approval-points`
- **Status reason:** Nothing on eve itself; the skills, subagent isolation and approval concepts are taught generically in ai-dev / ai-eng cards and can be pointed to as the reference concepts. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Open-source framework for agents defined as files in an agent/ directory: instructions.md, tools/*.ts (zod input, optional needsApproval), skills/*.md (loaded when the topic comes up), subagents/, channels/ (HTTP, Slack, Discord, Teams, GitHub, Linear), schedules/ (cron), connections/ (MCP or OpenAPI with brokered auth)
  - *absent*: Runtime: each session is a workflow (durable, approvals pause without compute), sandbox per agent (Vercel Sandbox in production), OpenTelemetry spans, defineEval scripts run locally, on a deployment or in CI
  - *absent*: Vercel built its own 'super agent' with it; whether the Vercel Agent team uses eve internally is not stated in anything read
  - *mentioned*: Use as a reference design for the unified agent: skills, subagents, channels and approvals are the same concepts as the job posting
- **Home:** `vercel:stack.eve-skills`
- **Evidence:** blog-eve (read 2026-12-15); wf FAQ

#### V6 · What can an agent read from Vercel's observability, and how?

**W4 · missing** · requires I4, C2

A strong answer contains:
- Data: runtime and request logs, function invocations, CDN requests, external API requests, middleware, AI Gateway requests, build diagnostics, ISR, queues, custom metrics; most metrics, longer retention and latency breakdown need Observability Plus
- Agent-friendly access: CLI commands return JSON (vercel logs requests --query 'httpStatus:500' --json, vercel curl --trace, vercel metrics schema, vercel alerts, vercel monitors); docs and knowledge-base search from the terminal; an Observability MCP exists at project level
- Event accounting: one request can create several events (CDN, middleware, function, external API, gateway) counted per team
- Retention periods and rate limits for programmatic access were not found on the pages read

- **Cards:** none
- **Status reason:** No cards on Vercel observability data, CLI/JSON access, MCP or event accounting; generic observability concepts live in leaves O1 and I4. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Data: runtime and request logs, function invocations, CDN requests, external API requests, middleware, AI Gateway requests, build diagnostics, ISR, queues, custom metrics; most metrics, longer retention and latency breakdown need Observability Plus
  - *absent*: Agent-friendly access: CLI commands return JSON (vercel logs requests --query 'httpStatus:500' --json, vercel curl --trace, vercel metrics schema, vercel alerts, vercel monitors); docs and knowledge-base search from the terminal; an Observability MCP exists at project level
  - *absent*: Event accounting: one request can create several events (CDN, middleware, function, external API, gateway) counted per team
  - *absent*: Retention periods and rate limits for programmatic access were not found on the pages read
- **Home:** `vercel:platform.observability`
- **Evidence:** obs, alerts (read 2026-12-15)

### Y · System design problems

#### Y1 · Design a production-investigation agent: an anomaly alert fires, and within minutes the customer sees a root-cause analysis.

**W5 · missing** · requires I1, R4, C2, D2, S1, G4, E5, O2

A strong answer contains:
- Trigger and eligibility: alert event to a queue; dedupe per alert; only Medium/High severity; per-team opt-in and billing check; manual re-run
- Run: a durable workflow per investigation; tools for logs, metrics, deployments, config diffs, repo reads; read-only credentials scoped to the team; optional sandbox to reproduce
- Loop: budgeted steps, hypothesis and evidence recorded, fingerprint-first log queries; stop on conclusion, budget or no progress
- Output: streamed to the alert page, summary with cited evidence, confidence, next steps; follow-up chat continues the same session
- Safety and ops: injection from log content, secret redaction, cost per run, trace of every step, feedback and evals from replayed incidents
- Scale questions: thousands of simultaneous alerts, shared baselines, per-team rate limits

- **Cards:** `system-design:hi-sdx-et-04-grouping` `ai-eng:aie-durable-execution-basics` `ai-eng:aie-agent-loop-stop-budget` `ai-eng:aie-hitl-approval-points`
- **Status reason:** No design card for an investigation agent (grep AIOps / root-cause agent: 2 unrelated hits); only components exist: dedupe-by-fingerprint, durable execution, loop budgets, approval tiers, injection; hypothesis/evidence recording, streamed output, replay evals and alert-storm scale are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Trigger and eligibility: alert event to a queue; dedupe per alert; only Medium/High severity; per-team opt-in and billing check; manual re-run
  - *mentioned*: Run: a durable workflow per investigation; tools for logs, metrics, deployments, config diffs, repo reads; read-only credentials scoped to the team; optional sandbox to reproduce
  - *mentioned*: Loop: budgeted steps, hypothesis and evidence recorded, fingerprint-first log queries; stop on conclusion, budget or no progress
  - *absent*: Output: streamed to the alert page, summary with cited evidence, confidence, next steps; follow-up chat continues the same session
  - *mentioned*: Safety and ops: injection from log content, secret redaction, cost per run, trace of every step, feedback and evals from replayed incidents
  - *absent*: Scale questions: thousands of simultaneous alerts, shared baselines, per-team rate limits
- **Home:** `agentic-system-design:agents.investigation`
- **Note:** The role's main design problem.
- **Evidence:** JD D1, D2; agent-inv

#### Y2 · Design an AI code-review bot used on millions of pull requests.

**W5 · thin** · requires K3, K4, E4, D2

A strong answer contains:
- Ingest: GitHub App webhooks, signature check, idempotency by delivery id, queue, one durable run per PR head sha, cancel superseded runs
- Review: assemble context (diff, surrounding code, tests, conventions, production signals), review in slices, validate candidate fixes in a sandbox, rank and cap comments
- Post: inline comments and summary, link to fixes, edit rather than duplicate on re-run; respect GitHub rate limits
- Safety: untrusted code, no secrets in the review sandbox, fork handling, per-repo opt-in and exclusions
- Cost and quality: per-PR budget and token accounting, precision metrics, feedback from resolved and dismissed comments

- **Cards:** `system-design:hi-qb-github-cicd-workflow` `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout` `system-design:hi-pt-tt-merchant-webhook-delivery-9-signature` `ai-dev:aid-reviewer-noise` `sr-craft:src-code-review-goals` `system-design:hi-pt-coding-contest-platform-4-sandbox` `ai-eng:aie-quality-vs-business-metrics`
- **Status reason:** Ingest (signature, idempotent unique key, cancel superseded, queue) and untrusted-code isolation without secrets are taught by the CI/CD design; review context assembly, fix validation, comment ranking/capping, posting and GitHub rate limits are absent or one-liners. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Review: assemble context (diff, surrounding code, tests, conventions, production signals), review in slices, validate candidate fixes in a sandbox, rank and cap comments
  - *absent*: Post: inline comments and summary, link to fixes, edit rather than duplicate on re-run; respect GitHub rate limits
  - *mentioned*: Cost and quality: per-PR budget and token accounting, precision metrics, feedback from resolved and dismissed comments
- **Home:** `agentic-system-design:agents.code-review`
- **Evidence:** agent-pr; JD About

#### Y3 · Design a sandbox service that runs untrusted code for thousands of customers' agents.

**W5 · thin** · requires S2, S3, S4, S5, S6, S7

A strong answer contains:
- Control plane (API, auth, quotas, scheduling, metering) and host fleet running microVMs; image and snapshot store; warm pool to cut start time
- Per-sandbox network namespace, egress proxy enforcing policy, credential brokering, lifecycle webhooks
- Lifecycle: create, run, stop, snapshot, resume, expire; timeouts; garbage collection; idempotent APIs
- Capacity: allocation-rate limits that ramp, per-tenant concurrency, fair scheduling, bin-packing; failure of a host drains and reschedules
- Observability and billing: CPU and memory per sandbox, active CPU metering, abuse detection

- **Cards:** `system-design:hi-pt-coding-contest-platform-4-sandbox` `system-design:hi-qb-coding-contest-platform` `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness` `system-design:hi-qb-github-cicd-workflow`
- **Status reason:** Per-tenant fairness, leases with reschedule on host loss, microVM-per-job isolation and warm-pool start are taught in the CI/CD, contest-sandbox and scheduler cards; egress proxy and credential brokering, snapshot/resume lifecycle, active-CPU metering and abuse detection are absent. The cited cards are not sandbox-service designs, so this is assembled from neighbours. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Control plane (API, auth, quotas, scheduling, metering) and host fleet running microVMs; image and snapshot store; warm pool to cut start time
  - *absent*: Per-sandbox network namespace, egress proxy enforcing policy, credential brokering, lifecycle webhooks
  - *mentioned*: Lifecycle: create, run, stop, snapshot, resume, expire; timeouts; garbage collection; idempotent APIs
  - *absent*: Observability and billing: CPU and memory per sandbox, active CPU metering, abuse detection
- **Home:** `agentic-system-design:agents.sandbox-service`
- **Note:** JD B4.
- **Evidence:** sbx (2026-12-15)

#### Y4 · Design a durable workflow engine for long-running agents.

**W4 · thin** · requires D2, D3, D5, D6, D7

A strong answer contains:
- Start API writes a run record and enqueues; workers execute workflow code deterministically and dispatch each step through a queue; results append to an event log
- Resume by replay; timers and hooks as persisted waits; at-least-once steps with idempotency
- Pin runs to a code version and a region; handle history growth; cancellation
- Observability per run; retention and encryption of recorded data; access controls on run data

- **Cards:** `system-design:hi-sd-temporal-6-architecture` `system-design:hi-c-sd-temporal-b02-history-limit` `system-design:hi-c-sd-temporal-x06-bottleneck` `system-design:hi-c-sd-multi-step-processes-n09-temporal-deployment` `ai-eng:aie-durable-execution-basics` `system-design:hi-c-sd-temporal-y01-timer-signal-race`
- **Status reason:** Engine anatomy, replay, durable timers and signals, outbox consistency, bottleneck diagnosis and history growth (continue-as-new) are taught; pinning runs to a code version/region, cancellation and retention/encryption/access control of run data are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Pin runs to a code version and a region; handle history growth; cancellation
  - *absent*: Observability per run; retention and encryption of recorded data; access controls on run data
- **Home:** `agentic-system-design:agents.durable-workflow`
- **Evidence:** wf (2026-12-15)

#### Y5 · Design one agent that works in the dashboard, Slack and the CLI.

**W5 · missing** · requires U4, U6, G4, D1, O1

A strong answer contains:
- Core agent service with sessions, durable runs, tools, a shared permission and approval service, and a trace store
- Surface adapters: dashboard (page context, session history), Slack (thread context, identity linking, async ack), CLI (non-interactive output, device-flow auth)
- Streaming transport per surface; resumable streams; status updates
- One conversation model; hand-off between surfaces; per-surface capabilities
- Rollout: flags, canary by team, shared evals across surfaces

- **Cards:** none
- **Status reason:** Cited none; shares its pieces with U1-U6 and Q2, all missing or thin. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Core agent service with sessions, durable runs, tools, a shared permission and approval service, and a trace store
  - *absent*: Surface adapters: dashboard (page context, session history), Slack (thread context, identity linking, async ack), CLI (non-interactive output, device-flow auth)
  - *absent*: Streaming transport per surface; resumable streams; status updates
  - *absent*: One conversation model; hand-off between surfaces; per-surface capabilities
  - *absent*: Rollout: flags, canary by team, shared evals across surfaces
- **Home:** `agentic-system-design:agents.multi-surface`
- **Note:** JD About.
- **Evidence:** JD About; blog-eve

#### Y6 · The agent must pick up new skills at runtime without a redeploy and load each only where needed. Design the infrastructure.

**W5 · thin** · requires C4, C5, C3, G2, E7, Y5

A strong answer contains:
- Store: skills as versioned, immutable artifacts (SKILL.md plus files) in object storage or a database, published through a pipeline that validates format, size limits and tests
- Index: name, description, scope tags (surface, product area, team entitlements) always cheap to load; body loaded on activation by a load_skill tool or by deterministic rules when the task type is known
- Scope: per session, per subagent, per surface; granting a skill may grant tools, which go through the same permission checks
- Reliability: activation is the weak point (Vercel's own eval: skills not invoked in 56% of default runs), so combine descriptive routing, explicit triggers and an always-on index for critical knowledge
- Cache: skills added mid-run change the prefix; append at the end or fix the set per run to keep caching
- Safety and governance: review and signing, treat skill text as untrusted when third party, kill switch, per-skill evals and canary rollout, trace which skills influenced each answer
- Everything here is design reasoning from the job posting's one line; no Vercel source describes their implementation

- **Cards:** `ai-dev:aid-skills` `bagu:bagu-tool-calling-mcp-4-mcp-fc-skills` `ai-eng:aie-prompt-caching-ordering` `ai-dev:aid-supply-chain`
- **Status reason:** Old status missing: skill cards (found by search) teach name-and-description-only loading with body on demand, and poisoned third-party skills; versioned store/publishing pipeline, per-session scoping, activation reliability and mid-run cache effects are absent. Mid-run additions and cache prefix are taught by the prompt-caching ordering card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Store: skills as versioned, immutable artifacts (SKILL.md plus files) in object storage or a database, published through a pipeline that validates format, size limits and tests
  - *absent*: Scope: per session, per subagent, per surface; granting a skill may grant tools, which go through the same permission checks
  - *absent*: Reliability: activation is the weak point (Vercel's own eval: skills not invoked in 56% of default runs), so combine descriptive routing, explicit triggers and an always-on index for critical knowledge
  - *mentioned*: Safety and governance: review and signing, treat skill text as untrusted when third party, kill switch, per-skill evals and canary rollout, trace which skills influenced each answer
  - *mentioned*: Everything here is design reasoning from the job posting's one line; no Vercel source describes their implementation
- **Home:** `agentic-system-design:agents.skill-runtime`
- **Note:** Named in the JD duties.
- **Evidence:** JD D5; skills-spec, blog-agentsmd (2026-12-15); inference

#### Y7 · Design an evaluation pipeline for agents: tasks, trials, graders, trace storage and CI gates.

**W4 · thin** · requires E1, E3, E7, E8

A strong answer contains:
- Task store with instruction, environment image or snapshot, verifier and reference solution; variants for model or prompt
- Runner executes trials concurrently in fresh sandboxes; captures transcripts and artefacts; caps cost
- Graders: code assertions first, rubric judges calibrated to humans; per-constraint reward
- Reports: success rate, pass@k, pass^k, cost per success, per-task and per-slice views; compare variants with confidence intervals
- CI gate with noise-aware thresholds; production failures flow in as new tasks

- **Cards:** `ml-system-design:msd-llm-platform-eval-platform-overview` `ml-system-design:msd-llm-platform-eval-platform-scoring-compare` `ml-system-design:msd-llm-platform-eval-platform-testing` `ai-literacy:ail-agents-reliability-challenge` `ai-literacy:ail-agents-reliability-trajectories` `ai-eng:aie-quota-budget-exercise`
- **Status reason:** The model-evaluation platform cards teach scorers (rules, sandbox execution, calibrated judge), paired bootstrap comparison and regression thresholds; agent-specific parts (task store with environment snapshot and verifier, fresh sandbox per trial, transcript capture, pass^k reports, cost per success) are only partly covered: pass^k and failure-to-eval come from the reliability cards. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Task store with instruction, environment image or snapshot, verifier and reference solution; variants for model or prompt
  - *mentioned*: Runner executes trials concurrently in fresh sandboxes; captures transcripts and artefacts; caps cost
- **Home:** `ml-system-design:llm-platform.eval-platform`
- **Evidence:** blog-evals (2026-12-15)

#### Y8 · Design an LLM gateway with routing, fallback, budgets and observability.

**W3 · covered** · requires O4

A strong answer contains:
- Unified API, auth and tenancy; endpoint selection by capability, health and cost; retries and fallbacks with classification
- Budgets and rate limits per key, team and project; reject when exceeded; streaming pass-through with cancellation
- Logs and metrics per attempt with attribution

- **Cards:** `ml-system-design:msd-llm-platform-gateway-routing-overview` `ml-system-design:msd-llm-platform-gateway-routing-endpoint-picker` `ai-eng:aie-gateway-fallback-design` `ai-eng:aie-gateway-responsibilities` `low-level-design:lcp-rate-limiter-contract-rules` `low-level-design:lcp-rate-limiter-reflection-multi-instance` `ai-eng:aie-quota-budget-exercise` `ml-system-design:msd-llm-platform-inference-service-streaming` `ai-eng:aie-trace-span-anatomy`
- **Status reason:** Routing, endpoint selection, fallback with error classes, tiered token-bucket budgets, streaming pass-through with cancellation and per-attempt logging are all taught. (verified by reading the cards in full)
- **Evidence:** gw (2026-12-15)

#### Y9 · Design a support agent that resolves most customer issues without a human.

**W4 · thin** · requires R5, Q3, G4

A strong answer contains:
- Intake from chat or email; classify intent and risk; retrieve from docs, past tickets and the customer's own project data through scoped tools
- Answer with citations or take a bounded action; confidence and policy gates decide to resolve or escalate with a summary
- Learning loop: corrections and re-opened tickets to evals and docs
- Metrics: resolution without human, wrong-answer rate, escalation quality, cost per resolution

- **Cards:** `ml-system-design:msd-genai-chat-assistant-safety` `ml-system-design:msd-genai-rag-hybrid-rerank` `ai-literacy:ail-use-hallucination-four-defenses` `ai-eng:aie-hitl-approval-points` `ai-literacy:ail-agents-reliability-trajectories` `ai-eng:aie-quality-vs-business-metrics` `ai-eng:aie-feedback-explicit-implicit` `ai-eng:aie-routing-cascade-basics`
- **Status reason:** Hybrid retrieval, citations and abstaining, risk-tiered escalation, the failure-to-eval loop and metrics are taught; ticket intake, intent classification and retrieval from the customer's own project through scoped tools are only implied. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Intake from chat or email; classify intent and risk; retrieve from docs, past tickets and the customer's own project data through scoped tools
- **Card problems:** `ml-system-design:msd-genai-chat-assistant-safety`: Cited as the support-agent design but covers only the safety layer of a chat assistant; intake, retrieval of customer data and escalation are elsewhere.
- **Home:** `agentic-system-design:agents.support`
- **Note:** JD About.
- **Evidence:** JD About

#### Y10 · Design the tool and skill set that teaches the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS.

**W5 · thin** · requires T5, T10, C4, V6, B1, N4, G3

A strong answer contains:
- Read tools first: list and inspect deployments, build logs, runtime logs and request logs with filters, metrics queries, domain and DNS records, project settings and environment variable names without values, recent changes
- Typed tools for risky or structured operations; a thin command-line tool (Vercel CLI with JSON output) for exploration; docs and knowledge-base search as retrieval
- Skills as procedures: diagnose a 500, fix a failing build, check a domain misconfiguration, explain a cost spike; each loaded when the task type matches
- Writes (redeploy, env change, rollback) behind plan approval; mapping to the user's own permissions
- Evaluate each skill with replayed cases; keep tool outputs bounded; version tool schemas
- Reasoned from the job posting; no source describes the team's actual tool list

- **Cards:** `ai-eng:aie-tool-side-effect-tiers` `ai-eng:aie-tool-function-calling` `ai-eng:aie-tool-failure-modes` `ai-dev:aid-skills` `ai-eng:aie-hitl-approval-points`
- **Status reason:** Old status missing: generic tool-design cards (read/write tiers, descriptions as documentation, failure modes and testing) and skill cards exist; nothing on the Vercel-platform tool set, JSON CLI as exploration tool or per-skill replay evals; writes-behind-approval is taught. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Read tools first: list and inspect deployments, build logs, runtime logs and request logs with filters, metrics queries, domain and DNS records, project settings and environment variable names without values, recent changes
  - *mentioned*: Typed tools for risky or structured operations; a thin command-line tool (Vercel CLI with JSON output) for exploration; docs and knowledge-base search as retrieval
  - *mentioned*: Skills as procedures: diagnose a 500, fix a failing build, check a domain misconfiguration, explain a cost spike; each loaded when the task type matches
  - *mentioned*: Evaluate each skill with replayed cases; keep tool outputs bounded; version tool schemas
  - *absent*: Reasoned from the job posting; no source describes the team's actual tool list
- **Home:** `agentic-system-design:agents.platform-toolset`
- **Note:** JD D3 verbatim.
- **Evidence:** JD D3; obs, deploy, dns (2026-12-15); inference

#### Y11 · Design a coding or background agent that takes a task, works for hours in the cloud and opens a PR.

**W4 · thin** · requires S6, D1, K5, C1, T11

A strong answer contains:
- Task intake (Slack, dashboard, CLI) creates a durable run and a persistent sandbox from a repo snapshot
- Agent loop inside the sandbox harness with tools: shell, files, tests, search; context management for hours of work (notes, compaction, subagents)
- Checkpoint state (git commits, progress file) so a crash or timeout resumes; budgets for steps, time and cost
- Network and credential policy; PR creation by a separate narrow channel; human review before merge
- Observability and evals on task success; cost per task

- **Cards:** `ai-literacy:ail-agents-coding-agents-challenge` `ai-literacy:ail-agents-coding-agents-harness-loop` `ai-dev:aid-four-forms` `ai-dev:aid-long-task-files` `ai-eng:aie-agent-loop-stop-budget` `bagu:bagu-context-compression-1-budget-compact-isolate` `ai-eng:aie-agent-loop-basics` `ai-eng:aie-hitl-approval-points` `ai-eng:aie-hitl-approval-fatigue` `ai-eng:aie-quality-vs-business-metrics`
- **Status reason:** Old status missing: file-based state (progress file, feature list, git commits) for long tasks and loop budgets are taught, plus context compaction and subagent isolation; intake into a persistent sandbox, PR creation through a narrow channel and task-success evals are absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Task intake (Slack, dashboard, CLI) creates a durable run and a persistent sandbox from a repo snapshot
  - *mentioned*: Agent loop inside the sandbox harness with tools: shell, files, tests, search; context management for hours of work (notes, compaction, subagents)
  - *mentioned*: Network and credential policy; PR creation by a separate narrow channel; human review before merge
  - *mentioned*: Observability and evals on task success; cost per task
- **Home:** `agentic-system-design:agents.background-coding`
- **Note:** CATALOG A7 (REP only).
- **Evidence:** CATALOG A7; sbx; eve (2026-12-15)

#### Y12 · Design the build and deploy pipeline of a platform like Vercel: git push to live URL, build cache, build-log streaming.

**W4 · thin** · requires B1, D2, S5

A strong answer contains:
- Webhook to queue to build scheduler with per-team concurrency and a branch queue that skips superseded builds
- Isolated build container per build; cache restored by content key (lockfile, framework); artifacts uploaded to object storage and CDN; deployment record created immutable
- Promotion by alias switch; rollback is repointing; progressive release optional
- Build logs streamed by chunked append log, fan-out to viewers over SSE, retained per policy
- Failure handling: timeouts (45 minutes), retries only for infrastructure errors, clear user-facing errors

- **Cards:** `system-design:hi-qb-github-cicd-workflow` `test-release:tr-ci-build-systems-incremental-wrong` `test-release:tr-ci-pipeline-design-stages` `cdn-content:content-versioning-rollback-pointer` `cdn-content:content-versioning-deployment-id` `system-design:hi-pt-github-cicd-workflow-8-isolation`
- **Status reason:** The CI/CD platform design teaches queueing with per-tenant fairness, superseded-run cancel, isolated runners, artifact promotion, chunked log streaming over SSE; the Vercel specifics (45-minute limit, cache restore keys, infra-only retries) are only one-liners or absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Failure handling: timeouts (45 minutes), retries only for infrastructure errors, clear user-facing errors
- **Home:** `system-design:qb.sd.github-cicd-workflow`
- **Evidence:** CATALOG V4 (SEO only, low); builds, deploy (2026-12-15)

### H · Behavioural (low weight)

#### H1 · Tell me about a time you moved into a new technology or domain and did well.

**W3 · thin** · requires nothing

A strong answer contains:
- Pick the AI move: from payments backend to LLM apps (AikiCard on Next.js and Vercel; trellis as a Python CLI plus pipeline and a TypeScript site)
- Show the learning method: build to learn, read primary sources, ship something measurable, get feedback
- Quantify the result and what you would do differently
- JD frames this as the main hiring criterion: 'we hire for how quickly you learn'

- **Cards:** `narrative:nr-amz-lp05` `narrative:nr-amz-r3-full` `career:car-learning-vs-earning`
- **Status reason:** The AikiCard/Aiki story is a taught Amazon-style story with an English script, but it says users and feedback were not recorded, so the 'quantify the result' point is weak; the Vercel-specific hiring framing is absent. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Show the learning method: build to learn, read primary sources, ship something measurable, get feedback
  - *mentioned*: Quantify the result and what you would do differently
  - *absent*: JD frames this as the main hiring criterion: 'we hire for how quickly you learn'
- **Card problems:** `narrative:nr-amz-lp05`: Only a story-picker (which story first) for the Learn and Be Curious principle; contains no story content or method.; `career:car-learning-vs-earning`: About choosing a job for growth, not about telling a technology-move story.
- **Home:** `narrative:bank.why-here`
- **Note:** Behavioural is not a focus (Chi).
- **Evidence:** JD R2

#### H2 · What is the difference between a demo and an agent that works reliably in production? Give an example.

**W3 · thin** · requires T8, E3

A strong answer contains:
- Demo: happy path, one run, hand-picked input; production: long tail, concurrency, cost, abuse, partial failure
- Evidence of reliability: eval suite on real traces, pass^k, budgets, approvals, monitoring, rollbacks
- Own example: tie to a payments system that had to be correct under retries (idempotency, reconciliation) and to your own AI product's evals if you have any

- **Cards:** `ai-literacy:ail-agents-reliability-challenge` `narrative:nr-amz-lp02`
- **Status reason:** Sample size, pass^k, multi-step compounding, real-task evals and rollout guards are taught; a first-person payments-correctness example is not on any card. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *mentioned*: Own example: tie to a payments system that had to be correct under retries (idempotency, reconciliation) and to your own AI product's evals if you have any
- **Card problems:** `narrative:nr-amz-lp02`: Cited as the payments example but it only lists which stories to use for Ownership; no payments-under-retries story content.
- **Home:** `narrative:bank.why-here`
- **Note:** JD B1.
- **Evidence:** JD B1

#### H3 · Why Vercel, why agents, and what do you want to own on this team?

**W2 · missing** · requires nothing

A strong answer contains:
- Tie to the work: deploy-time context is a rare advantage for an agent (logs, builds, runtime), and the problem mixes infra, product and AI
- Be specific about a part you would own first (investigation quality, review precision, durable runtime)
- Ask questions that show you read the product docs (what evidence does the investigation cite, how are skills versioned)

- **Cards:** `career:car-green-red-flags`
- **Status reason:** Why-this-company answers are company-specific and no card covers them; only generic 'questions to ask' exist. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Tie to the work: deploy-time context is a rare advantage for an agent (logs, builds, runtime), and the problem mixes infra, product and AI
  - *absent*: Be specific about a part you would own first (investigation quality, review precision, durable runtime)
  - *mentioned*: Ask questions that show you read the product docs (what evidence does the investigation cite, how are skills versioned)
- **Card problems:** `career:car-green-red-flags`: Generic questions for judging a team; not about asking product-specific, doc-informed questions of Vercel.
- **Home:** `narrative:bank.why-here`
- **Evidence:** inference

#### H4 · How do you operate at senior or staff scope: ambiguity, ownership, influence?

**W2 · thin** · requires nothing

A strong answer contains:
- Define the problem before the solution; own outcomes end to end including on-call
- Posting pay band is labelled 'Staff level IC and above' for San Francisco; level is not being raised with the recruiter (Chi), but expect a staff-flavoured bar
- Use stories with decisions and numbers that survive follow-ups

- **Cards:** `career:car-senior-to-staff-decide` `narrative:nr-amz-lp02` `narrative:nr-amz-s1-relp`
- **Status reason:** Senior vs Staff scope is taught; the posting's pay-band fact is not a card (it is a note for Chi); 'stories with numbers' is only the outline card telling Chi not to invent numbers. (verified by reading the cards in full)
- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):
  - *absent*: Posting pay band is labelled 'Staff level IC and above' for San Francisco; level is not being raised with the recruiter (Chi), but expect a staff-flavoured bar
  - *mentioned*: Use stories with decisions and numbers that survive follow-ups
- **Home:** `narrative:bank.why-here`
- **Evidence:** JD pay note (read 2026-12-15)

## 5 · Proposed new nodes

`vercel` domain nodes (Vercel-only knowledge; not yet in a skeleton):

| Node | Leaves |
|---|---|
| `vercel:agent.product` | V1 |
| `vercel:platform.deployments` | B1, B2, B3 |
| `vercel:platform.functions` | N2 |
| `vercel:platform.observability` | V6 |
| `vercel:stack.ai-sdk` | V4 |
| `vercel:stack.eve-skills` | V5 |
| `vercel:stack.reading-typescript` | TS1, TS2 |
| `vercel:stack.sandbox` | V2 |
| `vercel:stack.workflow` | V3 |

Homes in existing domains, counted by node (where new cards for thin and missing leaves go):

| Node | Leaves |
|---|---|
| `ai-dev:t02.small-commits` | K5 |
| `ai-dev:t03.context-file` | C6 |
| `ai-dev:t03.skills-slash-commands` | C4, C5 |
| `ai-dev:t04.end-to-end-verification` | K4 |
| `ai-dev:t04.reviewer-session` | K1 |
| `ai-dev:t04.small-diff-review` | K2 |
| `ai-eng:t01.embedding` | F4 |
| `ai-eng:t03.agentic-retrieval-graphrag` | R3 |
| `ai-eng:t03.retrieval-logs-metrics` | R4 |
| `ai-eng:t04.agent-loop-stop-condition-max-steps-budget` | T4 |
| `ai-eng:t04.agent-planning-planning-execution-reflection-too` | T9 |
| `ai-eng:t04.agent-sandbox-execution-environment.code-vs-tools` | S8 |
| `ai-eng:t04.agent-sandbox-execution-environment.credentials` | S4 |
| `ai-eng:t04.agent-sandbox-execution-environment.egress` | S3 |
| `ai-eng:t04.agent-sandbox-execution-environment.isolation` | S2 |
| `ai-eng:t04.agent-sandbox-execution-environment.limits` | S5 |
| `ai-eng:t04.agent-sandbox-execution-environment.state` | S6 |
| `ai-eng:t04.agent-sandbox-execution-environment.threat-model` | S1 |
| `ai-eng:t04.context-engineering` | C2 |
| `ai-eng:t04.durable-execution-checkpoint` | D2, D3, D6, D7, D9 |
| `ai-eng:t04.human-in-the-loop-approval-escalation` | T12, D5, G4 |
| `ai-eng:t04.mcp` | M2, M3 |
| `ai-eng:t04.tool-design-agent-computer-interface` | T5, T10 |
| `ai-eng:t04.tool-idempotency-permissions-side-effect` | T7 |
| `ai-eng:t04.workflow-patterns-prompt-chaining-routing-parall` | T1 |
| `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec` | E2 |
| `ai-eng:t05.eval-code-review-agent` | E4 |
| `ai-eng:t05.eval-investigation-agent` | E5 |
| `ai-eng:t05.eval-statistical-power-sample-size-confidence-in` | E3 |
| `ai-eng:t05.evals-evaluate-debug-change` | E1 |
| `ai-eng:t05.regression-tests-ci-gate` | E8 |
| `ai-eng:t06.direct-indirect-prompt-injection` | G2 |
| `ai-eng:t06.excessive-agency-least-privilege` | G3 |
| `ai-eng:t06.structured-outputs-constrained-decoding-guardrai` | F3 |
| `ai-eng:t06.system-prompt-leakage-data-exfiltration` | G5 |
| `ai-eng:t07.cost-model-input-output-cache-read-write` | O2 |
| `ai-eng:t07.latency-ttft-tpot-end-to-end` | O3 |
| `ai-eng:t08.quality-metrics-business-metrics` | Q3 |
| `ai-eng:t08.trace-span` | O1 |
| `ai-eng:t09.defensive-ux` | Q4 |
| `ai-eng:t11.llm-gateway-api-routing-key-rate-limit-audit` | O4 |
| `ai-eng:t11.multi-tenant-quota-budget-cost-attribution` | S7 |
| `ai-eng:t11.orchestration-pipelines-queue-workflow-engine-as` | D8 |
| `ai-eng:t12.cli` | U5 |
| `ai-eng:t12.generative-ui` | U3 |
| `ai-eng:t12.good-ai-interaction` | Q1 |
| `ai-eng:t12.one-agent-many-surfaces` | U6 |
| `ai-eng:t12.progress-and-approvals` | U2 |
| `ai-eng:t12.slack` | U4 |
| `ai-eng:t12.streaming` | U1 |
| `cdn-content:networking.dns-tcp-tls` | N4 |
| `cdn-content:runtimes` | I5, N5 |
| `cdn-content:security-cost.abuse` | I10 |
| `code-core:input.structured` | P4 |
| `low-level-design:ai.agent-loop` | T3 |
| `agentic-system-design:agents.background-coding` | Y11 |
| `agentic-system-design:agents.code-review` | K3, Y2 |
| `agentic-system-design:agents.durable-workflow` | Y4 |
| `agentic-system-design:agents.investigation` | F5, Y1 |
| `agentic-system-design:agents.multi-surface` | Y5 |
| `agentic-system-design:agents.platform-toolset` | Y10 |
| `agentic-system-design:agents.sandbox-service` | Y3 |
| `agentic-system-design:agents.skill-runtime` | Y6 |
| `agentic-system-design:agents.support` | R5, Y9 |
| `ml-system-design:llm-platform.eval-platform` | Y7 |
| `narrative:bank.why-here` | H1, H2, H3, H4 |
| `narrative:round.formats` | Q6 |
| `python:asyncio.gather-wait-timeout` | P1 |
| `python:asyncio.streams-protocols` | P3 |
| `python:craft.architecture.seams-for-testing` | P8 |
| `python:craft.idioms.validated-construction` | P7 |
| `python:craft.patterns.append-only-log-derived-state` | P5 |
| `python:craft.patterns.bounded-containers-every-dict-has-an-exit` | P10 |
| `python:craft.patterns.dependency-graph-cycle-detection` | P9 |
| `sr-craft:t03.prioritization-frameworks` | Q5 |
| `sr-craft:t05.alert-quality` | I3 |
| `sr-craft:t05.effective-troubleshooting` | I1, I8 |
| `sr-craft:t05.investigation-report` | I9 |
| `sr-craft:t05.tie-regression-to-change` | I2 |
| `system-design:qb.sd.github-cicd-workflow` | Y12 |
| `test-release:triage.build-failures` | I6 |

Two existing nodes would need a new child because no leaf of theirs fits: `ai-eng:t03` (retrieval over logs and metrics, R4) and `ai-eng:t05` (evaluating review and investigation agents, E4, E5). Use `ai-eng:t03.rag-pipeline-ingestion-chunking-indexing-retriev` and `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec` as the parent leaves until Chi decides; no new deck is proposed.

## 6 · Notes for card writing

- Chi's own stories fit: payments idempotency, unknown outcome and reconciliation answer D3, T7, P5 and the 'what if the summary lost a field' follow-ups; his AI products (AikiCard on Next.js and Vercel, trellis) answer H1.
- Vercel-only cards (V1-V6, B1, N2, S2-S6 facts) must carry the page and the date read; docs are in public beta and change.
- Write new cards at the question level of the leaf and keep the leaf's points as the answer skeleton; do not copy Vercel marketing wording.
- Cards for T4, M3, P3, P4, P10, T12 are Python code exercises: each needs a runnable reference and a test, like the LC-Project cards.

## 7 · What the public sources do not say, and what I could not check

- Which models Vercel Agent uses, its investigation loop (tools, prompts, step limits), the eval method, and how skills reach the agent: none of this is in the docs or posts read. Leaves V1, Y1, Y6 and Y10 are reasoned from the job posting and say so.
- Vercel's error-code reference (vercel.com/docs/errors) returned a page with no body in the fetch, so the list of FUNCTION_* and routing error codes was not read; I5 gives a generic taxonomy only.
- Observability retention periods and rate limits for programmatic log or metric access were not on the pages read (V6).
- The Vercel Agent loop (rounds, coding language, whether AI tools are allowed) is unknown; see catalog/CATALOG.md section 4. Weights follow Chi's scope plus the evidence there, not a Vercel Agent report.
- The AI SDK for Python was mentioned in the AI Gateway docs but its API was not read; Workflow SDK Python support is marked beta in the docs and was not tried.
- Docs pages carry last_updated dates from 2026-08 to 2026-11; the product is in public beta and may change before the interview.
- Card status: judged from each candidate card's question and the first 150-230 characters of its answer, with about twenty cards read in full (the sandbox, durable-execution, MCP, skills, agent-loop and LC-Project agent cards). A first keyword sweep missed the LeetCode-Project tool-call-agent cards and the bagu agent cards; a second sweep over the whole vault found them and the statuses were updated. A leaf marked missing means about eight keyword queries in Chinese and English across all domains found no card; it is not proof of absence. The vault index held 14,159 cards (private, Headlands, Millennium and LeetCode-company folders excluded).

## Sources (all read 2026-12-15; confidence high = official page or first-hand post)

- `agent` [Vercel Agent overview (docs, last_updated 2026-09-18)](https://vercel.com/docs/agent) (high)
- `agent-chat` [Vercel Agent Chat](https://vercel.com/docs/agent/chat) (high)
- `agent-inv` [Vercel Agent Investigation](https://vercel.com/docs/agent/investigation) (high)
- `agent-pr` [Vercel Agent Code Review](https://vercel.com/docs/agent/pr-review) (high)
- `agent-perm` [Vercel Agent permissions](https://vercel.com/docs/agent/chat/permissions) (high)
- `agent-slack` [Vercel Agent in Slack](https://vercel.com/docs/agent/chat/slack) (high)
- `sbx` [Vercel Sandbox overview](https://vercel.com/docs/sandbox) (high)
- `sbx-concepts` [Sandbox concepts and lifecycle](https://vercel.com/docs/sandbox/concepts) (high)
- `sbx-sec` [Sandbox security model](https://vercel.com/docs/sandbox/concepts/security) (high)
- `sbx-fw` [Sandbox firewall: network policies, credential brokering](https://vercel.com/docs/sandbox/concepts/firewall) (high)
- `sbx-price` [Sandbox pricing and quotas](https://vercel.com/docs/sandbox/pricing) (high)
- `wf` [Vercel Workflows overview and FAQ](https://vercel.com/docs/workflows) (high)
- `wf-con` [Workflow concepts: workflow, step, sleep, hook, skew protection, QuickJS](https://vercel.com/docs/workflows/concepts) (high)
- `fluid` [Fluid compute](https://vercel.com/docs/fluid-compute) (high)
- `gw` [AI Gateway](https://vercel.com/docs/ai-gateway) (high)
- `alerts` [Alerts and anomaly detection rules](https://vercel.com/docs/alerts) (high)
- `obs` [Observability](https://vercel.com/docs/observability) (high)
- `deploy` [Deployments](https://vercel.com/docs/deployments) (high)
- `builds` [Builds: limits and resources](https://vercel.com/docs/builds) (high)
- `dns` [Working with DNS](https://vercel.com/docs/domains/working-with-dns) (high)
- `blog-agent` [Introducing Vercel Agent (blog)](https://vercel.com/blog/introducing-vercel-agent) (high)
- `blog-d0` [We removed 80% of our agent's tools (blog)](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools) (high)
- `blog-agentsmd` [AGENTS.md outperforms skills in our agent evals (blog, Jan 2026)](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) (high)
- `blog-evals` [Agent evals (blog)](https://vercel.com/blog/agent-evals) (high)
- `blog-eve` [Introducing eve (blog)](https://vercel.com/blog/introducing-eve) (high)
- `blog-learned` [What we learned building agents at Vercel (blog)](https://vercel.com/blog/what-we-learned-building-agents-at-vercel) (high)
- `aisdk-loop` [AI SDK loop control](https://ai-sdk.dev/docs/agents/loop-control) (high)
- `aisdk-agents` [AI SDK agents overview](https://ai-sdk.dev/docs/agents/overview) (high)
- `aisdk-stream` [AI SDK UI stream protocol](https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol) (high)
- `skills-spec` [Agent Skills specification](https://agentskills.io/specification) (high)
