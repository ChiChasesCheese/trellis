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

**143 leaves**, total weight **593**. Covered **70**, thin **43**, missing **30**.

| Weight | Covered | Thin | Missing | Leaves | Weight sum |
|---|---|---|---|---|---|
| 5 | 22 | 22 | 14 | 58 | 290 |
| 4 | 27 | 18 | 7 | 52 | 208 |
| 3 | 20 | 2 | 7 | 29 | 87 |
| 2 | 1 | 1 | 2 | 4 | 8 |
| **all** | **70** | **43** | **30** | **143** | **593** |

By area:

| Area | Leaves | Weight | Covered | Thin | Missing | Weight still uncovered (thin + missing) |
|---|---|---|---|---|---|---|
| F Foundations for a backend engineer: how an LLM call works | 6 | 20 | 6 | 0 | 0 | 0 |
| T Tool calling and the agent loop | 12 | 51 | 9 | 2 | 1 | 11 |
| C Context engineering and skills | 7 | 30 | 4 | 2 | 1 | 15 |
| M MCP | 3 | 12 | 2 | 0 | 1 | 4 |
| S Sandboxed execution and isolation | 8 | 36 | 1 | 7 | 0 | 31 |
| D Durable execution and workflows | 9 | 38 | 8 | 1 | 0 | 4 |
| R Retrieval over code, logs and docs | 5 | 20 | 2 | 2 | 1 | 14 |
| E Evals for agents | 8 | 36 | 5 | 1 | 2 | 13 |
| G Guardrails, prompt injection and authority | 5 | 23 | 3 | 2 | 0 | 9 |
| O Observability, cost, latency, gateway | 5 | 19 | 5 | 0 | 0 | 0 |
| I Incident investigation | 10 | 41 | 3 | 6 | 1 | 30 |
| K AI code review and coding agents | 6 | 27 | 1 | 4 | 1 | 24 |
| B Builds, deployments, release | 4 | 16 | 2 | 2 | 0 | 9 |
| N Web runtime: serverless, CDN, DNS, rendering | 6 | 25 | 4 | 2 | 0 | 9 |
| U Streaming, chat surfaces, generative UI | 6 | 25 | 0 | 1 | 5 | 25 |
| Q Product sense for AI features | 6 | 27 | 1 | 3 | 2 | 22 |
| P Python practical coding | 13 | 54 | 10 | 0 | 3 | 12 |
| TS TypeScript reading (low weight) | 2 | 4 | 0 | 0 | 2 | 4 |
| V Vercel facts | 6 | 26 | 0 | 0 | 6 | 26 |
| Y System design problems | 12 | 53 | 2 | 6 | 4 | 46 |
| H Behavioural (low weight) | 4 | 10 | 2 | 2 | 0 | 5 |

**80/20 cut.** The smallest set of leaves, taken heaviest first, that carries 80% of the weight (478 of 593) is **105 leaves**: covered 48, thin 36, missing 21. The weight-5 leaves alone are 58 leaves carrying 290.

- **Existing cards to study** (cited on thin leaves in the cut): 82 cards; across all leaves 297 distinct cards are cited.
- **New cards to write** (estimate: missing leaf 4 cards at weight 5, 3 at weight 4, 2 below; thin leaf 3 at weight 5, 2 below): **171** for the cut, **203** for every leaf.
- New cards by home domain: ai-eng 69, vercel 40, ml-system-design 29, ai-dev 21, cdn-content 9, sr-craft 8, narrative 7, test-release 6, system-design 5, python 5, code-core 4.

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
| T1 | 5 | covered | When do you build a fixed workflow and when an agent? What is the simplest thing that works? |
| T2 | 5 | covered | A model can only output text. How does tool calling let it act? Draw one full round trip. |
| T3 | 5 | covered | Live coding: write the agent loop in Python against a model client, with two tools, a step limit and tests tha… |
| T5 | 5 | covered | How do you design a tool for an agent? What makes models call tools badly? |
| T7 | 5 | covered | Which tools may the agent run on its own and which need approval? How do side effects survive retries? |
| C1 | 5 | covered | The agent's context fills up during a long task. What do you put in the window and what do you do when it is n… |
| C2 | 5 | thin | A tool returns 40 MB of logs. How do you let the agent use them without blowing the window? |
| C4 | 5 | thin | What is a skill, how does an agent load it, and how is it different from a tool, an MCP server and a context f… |
| C5 | 5 | missing | Skills or an always-loaded AGENTS.md: which gets the agent to use framework knowledge it was not trained on, a… |
| S1 | 5 | covered | Why does an agent that runs generated code need a sandbox, and what exactly are you defending against? |
| S2 | 5 | thin | Container, gVisor, microVM: compare them as an isolation boundary for untrusted code, and say why Vercel Sandb… |
| S3 | 5 | thin | How do you stop untrusted code in a sandbox from exfiltrating data over the network, and where does a domain a… |
| S4 | 5 | thin | The agent needs to call GitHub and the model API from inside the sandbox. How do you give it access without gi… |
| D1 | 5 | covered | A 40-minute agent run crashes at step 8, or a deploy happens mid-run. What should have been built so it does n… |
| D2 | 5 | covered | How does replay-based durable execution work, and what must your workflow code never do? |
| D3 | 5 | covered | Steps are retried and can run more than once. How do you keep side effects correct? |
| D5 | 5 | covered | The agent needs a human's approval, hours or days later. How does a durable workflow wait, and what must you c… |
| R3 | 5 | thin | How should an agent find the relevant code in a large repository: embeddings, grep, a code graph, or all three… |
| R4 | 5 | missing | How does an agent retrieve from logs and metrics, which are not documents? |
| E1 | 5 | covered | You are asked to make an agent reliable. Where do you start measuring? |
| E2 | 5 | covered | Do you grade an agent on its final result or on its steps? |
| E3 | 5 | covered | Your agent passed 4 of 5 runs. Is it reliable? Explain pass@k and pass^k. |
| E4 | 5 | thin | How do you evaluate an AI code reviewer? |
| E5 | 5 | missing | How do you evaluate an incident-investigation agent? |
| G1 | 5 | covered | What is prompt injection, and why is an agent with tools especially exposed? |
| G2 | 5 | covered | A review or investigation agent reads attacker-controlled text (a PR diff from a fork, a stack trace with user… |
| G4 | 5 | thin | Design the approval flow for an agent that can change production resources. |
| I1 | 5 | thin | Production error rate just spiked. Walk me through how you find the cause, and how an agent would do the same. |
| I2 | 5 | thin | How do you tie a regression to a specific change? |
| I5 | 5 | thin | A serverless web app returns 500s. What are the possible causes, and how do you tell them apart? |
| I6 | 5 | thin | A deployment build fails. How do you diagnose and fix it automatically, and when should the agent stop? |
| K1 | 5 | thin | What separates a useful AI review comment from noise, and how do you keep precision high? |
| K2 | 5 | missing | What context does a code reviewer need beyond the diff, and how do you assemble it within a budget? |
| K3 | 5 | thin | Design the GitHub side of a PR-review bot. |
| K4 | 5 | thin | How do you validate an AI-suggested fix before showing it? |
| B1 | 5 | thin | Explain how a git push becomes a live deployment on a platform like Vercel, and how rollback works. |
| N1 | 5 | covered | How does serverless compute work, what are cold starts, and why do functions overload databases? |
| N2 | 5 | thin | What does Vercel's Fluid compute change compared with classic serverless, and why does it suit agents? |
| U1 | 5 | thin | Stream a model's answer to a browser: protocol, partial structures, cancel and reconnect. |
| U4 | 5 | missing | Build the agent into Slack. What are the constraints and the design? |
| U6 | 5 | missing | One agent, many surfaces. How do you structure it so dashboard, Slack and CLI stay consistent? |
| Q1 | 5 | thin | What makes an AI interaction feel good, and how would you build one without a designer? |
| Q2 | 5 | covered | When should the agent act on its own and when ask first? |
| Q3 | 5 | thin | How would you measure whether the agent is working? |
| P1 | 5 | covered | Live coding: fan out N async calls with a concurrency limit, per-call timeout, partial failure handling and cl… |
| P2 | 5 | covered | Live coding: a retry helper with exponential backoff, jitter, Retry-After and an error classifier, testable wi… |
| P4 | 5 | missing | Live coding: parse a streamed model response (SSE or newline-delimited JSON) where chunks split frames mid-way… |
| P5 | 5 | covered | Live coding: a tiny durable step runner. Steps record results in a journal so a crashed run resumes without re… |
| P12 | 5 | covered | Live coding: count hits per key over time and return the total in a window; then a rate limiter. Say what happ… |
| V1 | 5 | missing | What do you know about Vercel Agent? |
| V2 | 5 | missing | What do you know about Vercel Sandbox, concretely? |
| V3 | 5 | missing | What do you know about Vercel Workflows and the Workflow SDK? |
| Y1 | 5 | missing | Design a production-investigation agent: an anomaly alert fires, and within minutes the customer sees a root-c… |
| Y2 | 5 | thin | Design an AI code-review bot used on millions of pull requests. |
| Y3 | 5 | thin | Design a sandbox service that runs untrusted code for thousands of customers' agents. |
| Y5 | 5 | missing | Design one agent that works in the dashboard, Slack and the CLI. |
| Y6 | 5 | missing | The agent must pick up new skills at runtime without a redeploy and load each only where needed. Design the in… |
| Y10 | 5 | missing | Design the tool and skill set that teaches the agent how the Vercel platform works: deployments, functions, lo… |
| F1 | 4 | covered | You call an LLM API once. Walk me through what happens between your request and the tokens you get back, and w… |
| F3 | 4 | covered | How do you get an LLM to return JSON your code can parse, and what still goes wrong? |
| T4 | 4 | thin | The model returns three tool calls in one turn. How do you run them, and when must you not run them in paralle… |
| T6 | 4 | covered | A tool call fails or the model sends bad arguments. What does the loop do next? |
| T8 | 4 | covered | An agent run took 60 steps and cost far more than expected. What controls do you build in? |
| T10 | 4 | thin | You have 17 specialised tools and the agent is slow and brittle. What would you try? |
| T11 | 4 | covered | When do you split work across subagents, and what do you pay for it? |
| C3 | 4 | covered | What does prompt caching cache, why does the order of the prompt matter, and what breaks it in an agent loop? |
| M1 | 4 | covered | What is MCP, what problem does it solve, and how does it relate to plain tool calling? |
| M2 | 4 | covered | You connect 20 MCP servers. What breaks, and what is the security posture? |
| M3 | 4 | missing | Live coding: write a small MCP server in Python that exposes two tools. What must it get right? |
| S5 | 4 | thin | What limits and lifecycle controls does a sandbox service need so one run cannot hurt the fleet or the bill? |
| S6 | 4 | thin | Sandbox state: ephemeral or persistent? How do snapshots and warm pools cut startup and setup time? |
| S7 | 4 | thin | You run sandboxes for thousands of customers' agents. What do you build for fairness, isolation and cost attri… |
| S8 | 4 | thin | When should the agent write and run code instead of calling tools, for example analysing a big dataset? |
| D4 | 4 | covered | Design the retry policy for an agent's steps. |
| D6 | 4 | thin | You deploy new code while runs are in flight. What happens to them? |
| D9 | 4 | covered | A worker's lease expires but the old worker is still running. How do you stop two workers from writing? |
| R5 | 4 | thin | A support agent answers from product docs and must resolve most tickets without a human. How do you make it gr… |
| E6 | 4 | covered | LLM-as-judge: how do you make it trustworthy? |
| E7 | 4 | covered | Turn production failures into a regression suite that gates releases. |
| G3 | 4 | thin | The agent acts on behalf of a user in a multi-user team. How do you scope its authority? |
| G5 | 4 | covered | How do you keep secrets and customer data out of prompts, logs and model outputs? |
| O1 | 4 | covered | How do you trace an agent run so you can debug a bad answer a week later? |
| O2 | 4 | covered | Estimate and control the cost of an agent per run and per tenant. |
| O3 | 4 | covered | Where does the time go in an agent run, and how do you make it feel fast? |
| O4 | 4 | covered | What does an LLM gateway do for you, and how should fallbacks behave? |
| I3 | 4 | covered | Design anomaly detection for error rates and usage. What is the baseline, what makes an alert fire, and how do… |
| I7 | 4 | covered | When should the agent act (roll back, disable a flag) and when only recommend? |
| I9 | 4 | thin | What does a good investigation report look like? |
| K5 | 4 | thin | How should an agent open a pull request on a user's behalf? |
| B2 | 4 | thin | Environment variables and secrets in builds and at runtime: what can go wrong? |
| B4 | 4 | covered | How do you release safely: flags, canary, rollback? |
| N3 | 4 | covered | How does a CDN cache dynamic web apps: keys, TTL, stale serving and invalidation? |
| N4 | 4 | covered | Point a custom domain at a deployment. What DNS records are involved and why can it take time to work? |
| N5 | 4 | thin | Next.js rendering modes: static, server-rendered, incremental, streaming. What runs where, and what breaks? |
| U2 | 4 | missing | How should a chat UI show tool calls, long-running work and approvals? |
| Q4 | 4 | thin | The agent gives a wrong or uncertain answer. What does the user see? |
| Q5 | 4 | missing | You have 4 weeks and three surfaces. What would you build first for the unified agent? |
| Q6 | 4 | missing | Build a small feature in an hour or two while the interviewer watches, judged like a pull request. What do you… |
| P3 | 4 | missing | Live coding: call an HTTP API from Python with httpx or aiohttp. What do you configure and what do you test? |
| P6 | 4 | covered | Live coding: read a large log file, group errors by fingerprint, and report top groups with counts and first/l… |
| P7 | 4 | covered | Live coding: parse and validate structured model output into typed objects, and retry with the validation erro… |
| P8 | 4 | covered | Live coding: test an agent loop with no network, no sleeping and deterministic randomness. |
| P13 | 4 | covered | Live coding: a cache with TTL expiry and LRU eviction, then a task queue with concurrency limits and retries. |
| V4 | 4 | missing | How does the AI SDK's agent loop terminate, and what can you change between steps? |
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
- **Status reason:** Five cards teach loop, stop conditions, stateless resend, window contents and the price formula; no gap for this question.
- **Note:** Every agent question assumes it.
- **Evidence:** JD B2 'LLM APIs (Anthropic, OpenAI, etc.)'

#### F2 · The same prompt gives different answers on different runs. Is that a bug, and how do you make an agent as repeatable as it can be?

**W3 · covered** · requires F1

A strong answer contains:
- Sampling (temperature, top-p) picks from a probability distribution; it is by design, not a bug
- Temperature 0 narrows but does not remove it: batching, floating-point order and silent provider model updates still change outputs
- Pin the model version, fix sampling settings, use a seed only where the API has one
- Consequence for the team: judge an agent on many trials (pass^k), not on one run

- **Cards:** `ai-literacy:ail-quirks-nondeterminism-sampling` `ai-eng:aie-sampling-temperature` `ai-eng:aie-sampling-pin-down-output` `ai-dev:aid-non-determinism`
- **Status reason:** Four cards cover sampling, pinning and why one run proves nothing.
- **Note:** Leads into evals (E3).
- **Evidence:** inference: standard probe for agent reliability

#### F3 · How do you get an LLM to return JSON your code can parse, and what still goes wrong?

**W4 · covered** · requires F1

A strong answer contains:
- Three levels: ask in the prompt; JSON mode; schema-constrained decoding (the sampler masks tokens that would break the grammar); tool-call arguments are the same idea
- Constrained decoding guarantees syntax, not meaning: a valid enum value can still be the wrong one
- Still validate in code (pydantic) and on failure send the validation error back as feedback for one or two retries
- Truncation at max_tokens and refusals produce invalid or empty output; handle both explicitly

- **Cards:** `ai-eng:aie-structured-outputs-four-layers` `ai-eng:aie-structured-outputs-json-mode` `ai-literacy:ail-use-structured-output-constrained-decoding` `python:craft-validated-construction-5-parse-dont-validate`
- **Status reason:** Cards cover the layers, constrained decoding and parse-don't-validate.
- **Note:** Agents depend on it for tool arguments.
- **Evidence:** JD B2 'prompt engineering'; inference

#### F4 · What is an embedding, what is it good for in an agent product, and what can it not do?

**W3 · covered** · requires F1

A strong answer contains:
- A model maps text to a vector so that similar meaning gives nearby vectors; search is nearest-neighbour by cosine or dot product
- Good for fuzzy matching of questions to docs, dedup of similar errors or tickets, clustering
- Bad at exact identifiers (error codes, request ids, version numbers) and at negation; pair with keyword search
- Index must be rebuilt or updated when the corpus changes, and the embedding model fixes the vector space

- **Cards:** `ai-literacy:ail-use-vector-search-embedding-model` `ai-eng:aie-hybrid-search-why` `ai-eng:aie-index-freshness-update`
- **Status reason:** Embedding, hybrid and freshness cards exist; the question is answered across them.
- **Note:** Backs R-area.
- **Evidence:** JD B2 'retrieval augmented generation (RAG)'

#### F5 · Why do models invent things, and which defences actually reduce it for an agent that reads logs and code?

**W3 · covered** · requires F1

A strong answer contains:
- The model predicts plausible text, not verified facts; a missing fact is filled in
- Defences: ground in retrieved or tool-fetched evidence, require citations to specific lines or ids, verify claims by running a tool, let the model say 'not found'
- Temperature 0 is not a defence
- For incident work the output must point to evidence a human can open in one click (see I9)

- **Cards:** `ai-literacy:ail-use-hallucination-why-models-make-things-up` `ai-literacy:ail-use-hallucination-four-defenses` `ai-eng:aie-rag-failure-seven-points`
- **Status reason:** Why and the four defences are covered; the log-citation application is added in I9.
- **Evidence:** inference

#### F6 · When do you turn on a reasoning model or a large thinking budget, and what does it cost?

**W3 · covered** · requires F1

A strong answer contains:
- Reasoning models spend hidden output tokens thinking first; good for multi-step diagnosis and planning, wasteful for lookups and formatting
- Thinking tokens are billed as output and add latency before the first visible token
- Set effort per step (prepareStep-style): high for planning/root-cause, low for extraction
- Thinking text is not a faithful trace of the real computation; do not audit with it

- **Cards:** `ai-eng:aie-reasoning-budget-tradeoff` `ai-literacy:ail-models-reasoning-overthink-unfaithful` `ai-literacy:ail-models-reasoning-challenge`
- **Status reason:** Budget trade-off, overthinking and the effort challenge are all covered.
- **Evidence:** inference

### T · Tool calling and the agent loop

#### T1 · When do you build a fixed workflow and when an agent? What is the simplest thing that works?

**W5 · covered** · requires F1

A strong answer contains:
- Workflow: code decides the path (chain, route, parallelise, orchestrator-workers, evaluator-optimiser); agent: the model decides the next step in a loop
- Start with one call, then a workflow, and only move to an agent when the path cannot be written down in advance
- Agents cost more latency, money and reliability (errors compound per step), so the reason must be flexibility the task really needs
- Vercel's own lesson: pick tasks with 'low cognitive load and high repetition' and keep a human on the consequential decision

- **Cards:** `ai-literacy:ail-agents-loop-workflow-vs-agent` `ai-eng:aie-workflow-five-patterns` `ai-eng:aie-workflow-pattern-match` `bagu:bagu-loop-react-planning-1-agent-vs-workflow` `bagu:bagu-project-deepdive-2-why-agent`
- **Status reason:** Four cards cover the distinction and five patterns; Vercel's 'sweet spot' quote is added from its blog.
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
- **Status reason:** Round trip, who executes, tool_choice and token cost are covered in three cards.
- **Note:** Foundation of everything in T.
- **Evidence:** JD D2 'coordinate tools, APIs'

#### T3 · Live coding: write the agent loop in Python against a model client, with two tools, a step limit and tests that need no real LLM.

**W5 · covered** · requires T2

A strong answer contains:
- Skeleton: messages list; while step < max_steps: response = model(messages, tools); append the assistant message; if no tool calls: return the text
- For each tool call: look up by name, validate arguments against the schema, execute (with timeout), append a tool message with the matching call id; unknown tool or bad arguments become an error observation, not an exception
- Termination by no-more-calls, max steps, token or cost budget, or a dedicated 'finish' tool; on a limit return partial work and say it stopped
- Test with a scripted fake model that returns a fixed sequence of tool calls; assert on the message transcript, not on prose
- Keep model, tools and loop as separate seams so each can be faked (injected clock, injected model)

- **Cards:** `low-level-design:ai-agent-loop-stop-and-transcript` `low-level-design:ai-agent-loop-budgets` `low-level-design:lcp-tool-call-agent-contract-rules` `low-level-design:lcp-tool-call-agent-state-and-invariant` `bagu:bagu-loop-react-planning-5-write-react`
- **Status reason:** LeetCode-Project tool-call-agent cards give the code (transcript order, tool_call_id pairing, budgets, errors as results, a scripted fake model); a ReAct pseudocode card adds the interview framing.
- **Note:** Chi's scope: practical coding is the high-weight round; Python.
- **Evidence:** JD D2; inference from agent-engineer interview banks (Section B pending)

#### T4 · The model returns three tool calls in one turn. How do you run them, and when must you not run them in parallel?

**W4 · thin** · requires T3

A strong answer contains:
- Independent read-only calls (three log queries) run concurrently with asyncio.gather or a TaskGroup under a semaphore; results go back matched by call id, in any order
- Calls that depend on each other cannot be in the same turn; calls with side effects on the same resource are serialised or rejected
- One failure must not cancel its siblings' results: return per-call errors (return_exceptions or catch inside each task)
- Each call needs its own timeout; a hung tool must not hold the turn

- **Cards:** `low-level-design:lcp-tool-call-agent-contract-rules` `python:taskgroup-cancels-siblings-on-error-gather-does-not`
- **Status reason:** The contract card runs a batch concurrently, returns results in request order and replays by call id (threads); asyncio, per-call timeouts and partial failure inside a batch are not taught.
- **Home:** `ai-eng:t04.agent-loop-stop-condition-max-steps-budget`
- **Evidence:** inference: standard follow-up to T3

#### T5 · How do you design a tool for an agent? What makes models call tools badly?

**W5 · covered** · requires T2

A strong answer contains:
- Name and description are the documentation the model reads; state when to use it, preconditions, and what it returns
- Narrow, typed parameters with enums beat free text; a fat 'run_sql' invites over-reach
- Return concise, relevant, identifiable results (ids the next call can use), not raw dumps
- Failure types: invalid tool, invalid parameters (schema catches), valid call with wrong values (hardest)
- Fewer, well-separated tools beat many overlapping ones

- **Cards:** `ai-eng:aie-tool-function-calling` `ai-eng:aie-tool-failure-modes` `ai-literacy:ail-use-tool-calling-failure-modes` `ai-literacy:ail-use-tool-calling-challenge` `bagu:bagu-tool-calling-mcp-5-tool-registry`
- **Status reason:** Mechanism, three failure types, four online failure modes and a worked challenge.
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
- **Status reason:** Observation pattern, retry classes, backoff and circuit breaking are covered.
- **Evidence:** inference

#### T7 · Which tools may the agent run on its own and which need approval? How do side effects survive retries?

**W5 · covered** · requires T5

A strong answer contains:
- Tier by reversibility: read (auto), reversible write (auto or one-click), irreversible or costly write (explicit approval showing exact target)
- Anything that can be retried or replayed (loop retry, workflow step retry) needs an idempotency key or a check-then-act guard
- Timeout means 'unknown', not 'failed': query the outcome before redoing
- Chi's payments background applies directly: idempotency keys, unknown outcome and reconciliation

- **Cards:** `ai-eng:aie-tool-side-effect-tiers` `ai-eng:aie-tool-idempotency-retry` `ai-eng:aie-hitl-approval-points` `python:craft-idempotency-key-stores-result-1-claim-run-store` `bagu:bagu-tool-calling-mcp-3-write-tools` `low-level-design:lcp-tool-call-agent-reflection-irreversible-restart`
- **Status reason:** Side-effect tiers, idempotency key, approval points and the stored-result pattern.
- **Evidence:** JD D1 'taking real actions on your behalf'

#### T8 · An agent run took 60 steps and cost far more than expected. What controls do you build in?

**W4 · covered** · requires T3

A strong answer contains:
- Hard limits in code, not in the prompt: max steps, max tokens or dollars per run, wall-clock deadline
- Why: with per-step success p, a 20-step run succeeds with p^20 (0.95 gives about 36%)
- On limit: stop, return what was learned, name what is unfinished, never silently continue
- Detect loops (same call, same arguments) and goal drift; log every step for the trace

- **Cards:** `ai-eng:aie-agent-loop-stop-budget` `ai-eng:aie-agent-compounding-errors` `ai-literacy:ail-agents-reliability-challenge` `ai-eng:aie-quota-budget-exercise` `bagu:bagu-loop-react-planning-4-exit-conditions`
- **Status reason:** Stop conditions, compounding error arithmetic and budgets are covered.
- **Evidence:** JD B1 'difference between a demo and a system that works reliably at scale'

#### T9 · Plan first or act step by step? When is reflection worth its cost?

**W3 · covered** · requires T3

A strong answer contains:
- Separate planning from execution when steps are costly or irreversible: generate a plan, validate it (tools exist, order is sane, cost is bounded), then execute
- ReAct-style interleaving is cheaper to build and adapts to surprises but drifts on long tasks
- Reflection (critique the last result) helps when a verifier exists (tests, schema); without ground truth it mostly adds tokens

- **Cards:** `ai-eng:aie-agent-planning-decouple` `bagu:bagu-loop-react-planning-1-agent-vs-workflow` `bagu:bagu-loop-react-planning-3-react-vs-plan`
- **Status reason:** Planning/execution split and ReAct are covered.
- **Evidence:** inference

#### T10 · You have 17 specialised tools and the agent is slow and brittle. What would you try?

**W4 · thin** · requires T5

A strong answer contains:
- Vercel's own data (d0 text-to-SQL agent): 17 tools replaced by one bash tool over a sandbox holding the semantic layer as files plus an ExecuteSQL tool
- Reported: 274.8s to 77.4s, success 80% (4 of 5) to 100% (5 of 5), tokens about 102k to 61k, steps about 12 to 7 (a five-query sample, small)
- Lesson stated: each tool is a decision made for the model; scaffolding that reimplements ls/grep/cat is a liability once the model is strong
- Condition: the files must be well documented; messy data layers produce faster wrong answers
- When custom tools still win: auth-gated or side-effecting operations, results too big to read, need for structured validation

- **Cards:** `ai-eng:aie-mcp-token-bloat` `ai-eng:aie-tool-function-calling`
- **Status reason:** Cards teach tool design and code-execution-over-MCP, but not 'one general tool over a filesystem' as a design choice, nor its limits; the Vercel numbers are only in the blog.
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
- **Status reason:** Five cards: isolation, when to split, orchestrator-workers, hand-off loss and cost.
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
- **Status reason:** No card covers interrupt and steering semantics for a running agent.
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
- **Status reason:** Five cards cover budget, four levers, compaction loss and the 'agent got dumber' diagnosis.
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

- **Cards:** `ai-literacy:ail-use-context-engineering-four-techniques` `ai-literacy:ail-use-tool-calling-failure-modes`
- **Status reason:** Cards say 'clear old tool results' and 'result too big' but nothing teaches how to design a log tool's output (filters, aggregate-first, handles, truncation markers).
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
- **Status reason:** Four cards cover mechanism, ordering and caching vs batch; the agent-loop and dynamic-skill implications are inferred, not in a card.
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

- **Cards:** `ai-dev:aid-skills` `ai-literacy:ail-agents-context-memory-four-levers` `ai-literacy:ail-agents-mcp-vs-neighbours` `bagu:bagu-tool-calling-mcp-4-mcp-fc-skills`
- **Status reason:** Three cards give the idea and the comparison, but not the format limits, the three loading levels or description-writing rules; those come from agentskills.io.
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
- **Status reason:** The comparison of always-on versus on-demand context is not in any card; only the generic 'when does it enter the window' table exists.
- **Home:** `ai-dev:t03.skills-slash-commands`
- **Note:** Directly relevant to the JD's dynamic skill injection.
- **Evidence:** blog-agentsmd (read 2026-12-15)

#### C6 · What goes in a context file like AGENTS.md, and what should you delete?

**W3 · covered** · requires C1

A strong answer contains:
- Only what the agent cannot discover by reading the repo: test and build commands, non-obvious conventions, traps; every line is paid for on every task
- Delete what the code already shows, vague exhortations, and stale instructions
- Cross-tool: AGENTS.md is the shared name; Claude Code reads CLAUDE.md and can import AGENTS.md
- Vercel Code Review reads AGENTS.md, CLAUDE.md and CONTRIBUTING.md for affected areas and treats them as context, not instructions

- **Cards:** `ai-dev:aid-ctxfile-what` `ai-dev:aid-ctxfile-prune` `ai-dev:aid-ctxfile-cross-tool`
- **Status reason:** Three cards.
- **Evidence:** agent-pr (2026-12-15)

#### C7 · What state should live outside the context window, and how does a long task survive a context reset?

**W3 · covered** · requires C1

A strong answer contains:
- Three memories: weights, context (short-term), external stores (retrieved on demand)
- Long tasks: progress file, feature list, git history; a new session reads them and continues, instead of trusting a fuzzy summary
- Do not let a later session declare the job done because it sees partial progress

- **Cards:** `ai-eng:aie-memory-three-kinds` `ai-dev:aid-long-task-files`
- **Status reason:** Two cards.
- **Evidence:** inference

### M · MCP

#### M1 · What is MCP, what problem does it solve, and how does it relate to plain tool calling?

**W4 · covered** · requires T2

A strong answer contains:
- Open protocol: write an MCP server once, any MCP client uses it, so N apps times M tools becomes N plus M
- Server exposes tools (and resources, prompts); the client lists them and the model calls them via normal tool calling
- Tool calling is the message format; MCP is the plug standard; skills are instructions; A2A is agent to agent

- **Cards:** `ai-literacy:ail-agents-mcp-what-and-why` `ai-literacy:ail-agents-mcp-vs-neighbours` `ai-dev:aid-mcp-cli` `bagu:bagu-tool-calling-mcp-4-mcp-fc-skills`
- **Status reason:** Three cards cover purpose, neighbours and CLI-versus-MCP; transports (stdio, streamable HTTP) are not in them.
- **Note:** Vercel supports MCP (Observability MCP exists; eve uses MCP connections).
- **Evidence:** JD D3; docs observability 'MCP'

#### M2 · You connect 20 MCP servers. What breaks, and what is the security posture?

**W4 · covered** · requires M1, C1

A strong answer contains:
- Every tool definition occupies the window (about 300 tokens each is a rule of thumb) and more tools mean more mis-selection; load only what the task needs or let code execution discover tools lazily
- Tool descriptions and tool results come from third parties: treat them as untrusted input (tool poisoning, indirect injection)
- Remote servers need real auth with per-user scoped tokens; the model must never see credentials (eve brokers connections so it does not)
- Intermediate results should not round-trip through the model when code can move them

- **Cards:** `ai-literacy:ail-agents-mcp-cost-and-trust` `ai-eng:aie-mcp-token-bloat` `ai-dev:aid-supply-chain`
- **Status reason:** Cost and trust cards plus token-bloat; credential brokering is added from eve docs.
- **Evidence:** blog-eve (2026-12-15)

#### M3 · Live coding: write a small MCP server in Python that exposes two tools. What must it get right?

**W4 · missing** · requires M1, T5

A strong answer contains:
- Declare tools with names, descriptions and JSON-schema input; return structured content and mark errors as errors rather than throwing transport faults
- Choose transport: stdio for a local subprocess, streamable HTTP for remote; remote needs authentication and rate limits
- Keep tool output bounded; paginate; make write tools idempotent and clearly labelled
- Test by calling the server with a client in-process, not through a model

- **Cards:** none
- **Status reason:** No card shows the server side or the transports.
- **Home:** `ai-eng:t04.mcp`
- **Note:** Likely practical task for an agent-platform role.
- **Evidence:** inference; Vercel docs mention MCP support (Observability MCP)

### S · Sandboxed execution and isolation

#### S1 · Why does an agent that runs generated code need a sandbox, and what exactly are you defending against?

**W5 · covered** · requires T7

A strong answer contains:
- Threats: generated or injected code reading secrets, calling internal services, exfiltrating data, mining or fork-bombing, escaping to the host, or touching another tenant
- Two layers, both required: file isolation (else a compromised agent escapes and then reaches the network) and network isolation (else it sends your SSH key out)
- Approval prompts alone fail through approval fatigue; a boundary where in-bounds actions run freely and out-of-bounds ones are asked about works better
- Multi-tenant platform adds a third threat the single-user cards do not cover: one customer's code attacking another's, and noisy-neighbour abuse

- **Cards:** `ai-eng:aie-agent-sandbox-two-isolations` `ai-dev:aid-sandbox-permissions` `system-design:hi-pt-coding-contest-platform-4-sandbox` `low-level-design:lcp-tool-call-agent-reflection-untrusted-safeguards` `bagu:bagu-safety-sandbox-1-injection-permission-sandbox`
- **Status reason:** Four-plus cards cover file+network isolation, permission modes, untrusted-tool safeguards (process sandbox, wall-clock timeout, output caps, secret isolation, audit). Not covered: the multi-tenant platform threat (another customer's code).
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

- **Cards:** `k8s:k8s-namespaces-cgroups-notes` `k8s:k8s-sandbox-runtimeclass-exam` `k8s:k8s-isolation-layers-notes` `system-design:hi-pt-github-cicd-workflow-8-isolation`
- **Status reason:** Cards give the ladder (securityContext, user namespace, gVisor/Kata, microVM per CI job) and one line on Firecracker; nothing explains why a dedicated guest kernel changes the boundary, nor side channels.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment`
- **Note:** Likely whiteboard knowledge for this team.
- **Evidence:** sbx-concepts, sbx-sec (read 2026-12-15)

#### S3 · How do you stop untrusted code in a sandbox from exfiltrating data over the network, and where does a domain allowlist fall short?

**W5 · thin** · requires S2

A strong answer contains:
- Modes: allow-all, deny-all (no DNS either), user-defined allowlist; an empty allowlist behaves as deny-all; policies can change on a live session (install dependencies with internet, then lock down before running untrusted code)
- Domain rules read the SNI of the TLS handshake; plain HTTP cannot be filtered by domain; a client can send an allowed SNI with a different Host header (domain fronting), so prefer narrow single-purpose hostnames
- IP allow ranges bypass domain rules and any proxy logic; allowing ranges without domains leaves DNS open for exfiltration
- Stronger control: terminate TLS at a proxy for chosen domains so the request itself can be inspected, rewritten, forwarded to your own proxy or answered directly (403) with ordered, first-match rules
- k8s NetworkPolicy is IP-based and cannot express 'only api.github.com'

- **Cards:** `ai-eng:aie-agent-sandbox-two-isolations` `k8s:k8s-networkpolicy-notes` `ai-eng:aie-output-exfil-channels`
- **Status reason:** Cards give the principle (egress allowlist via proxy) and IP-level policy; SNI matching, fronting, DNS leaks and ordered rules are not taught.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment`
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
- **Status reason:** One card mentions the git proxy and one covers secrets in prompts/logs; the general brokering design with matchers, TLS termination and token scoping is missing.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment`
- **Evidence:** sbx-fw, sbx-sec (2026-12-15)

#### S5 · What limits and lifecycle controls does a sandbox service need so one run cannot hurt the fleet or the bill?

**W4 · thin** · requires S2

A strong answer contains:
- Per-sandbox: vCPU and memory caps, disk quota, process count, wall-clock timeout (Vercel: default 5 minutes, extendable; max session 45 minutes on Hobby, 24 hours on Pro/Enterprise; max 8 vCPU on Pro, 32 on Enterprise, 2 GB per vCPU, 64 GB ephemeral disk)
- Per-tenant: concurrent sandboxes (10 Hobby, 10,000 Pro), and a creation-rate quota that ramps with sustained use (150 vCPU/min start, +500/min, cap 5,000) to absorb bursts without letting a new account flood the fleet
- Always stop sandboxes promptly; idle time still costs provisioned memory
- Billing by Active CPU (excludes time waiting for LLM or network) plus provisioned memory is the right model for agents, which mostly wait

- **Cards:** `k8s:k8s-multitenancy-notes` `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`
- **Status reason:** Generic tenancy and fairness cards; no card on agent-sandbox quotas, session limits or Active-CPU billing.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment`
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
- **Status reason:** Cold-start card is FaaS-oriented; k8s snapshots are PVC snapshots; the sandbox persistence model and snapshot-based setup reuse are not covered.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment`
- **Evidence:** sbx-concepts, sbx-price (2026-12-15)

#### S7 · You run sandboxes for thousands of customers' agents. What do you build for fairness, isolation and cost attribution?

**W4 · thin** · requires S5

A strong answer contains:
- Admission control and per-tenant quotas; fair queueing so one tenant's burst does not starve others
- Tenant tags and lifecycle webhooks for attribution and cleanup; usage metered per sandbox, not per request
- Network isolation per sandbox plus egress policy per tenant; optional static egress IPs via a private network so customers can allowlist you
- Honest limit: shared hardware, so side channels cannot be fully excluded
- Observe: CPU and memory per sandbox, creation failures, queue time

- **Cards:** `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness` `ai-eng:aie-quota-budget-exercise` `k8s:k8s-multitenancy-notes`
- **Status reason:** Fairness and quota ideas exist in other contexts; a sandbox fleet is not discussed.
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
- **Status reason:** One card covers the MCP code-execution idea; the data-analysis pattern and its sandbox requirements are not taught.
- **Home:** `ai-eng:t04.agent-sandbox-execution-environment`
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
- **Status reason:** Three cards give need, design and the async pattern.
- **Note:** JD D2: 'durable state that survives crashes and timeouts'.
- **Evidence:** JD D2

#### D2 · How does replay-based durable execution work, and what must your workflow code never do?

**W5 · covered** · requires D1

A strong answer contains:
- Workflow code orchestrates; every effect (LLM call, API, DB write) is a step/activity whose result is appended to an event log
- On resume the workflow function re-runs from the top; completed steps return their recorded results instead of executing again, rebuilding local variables
- Hence workflow code must be deterministic: no wall-clock time, random numbers, network or map-order dependence outside steps; put them in steps
- Vercel Workflow DevKit expresses this with 'use workflow' (orchestrator in a restricted sandbox) and 'use step' (full Node access, retried, result recorded)

- **Cards:** `ai-eng:aie-durable-execution-basics` `system-design:hi-sd-temporal-6-architecture` `system-design:hi-sd-temporal-8-when-to-use`
- **Status reason:** Temporal-based cards teach the same model; the Vercel directive syntax is added in V9.
- **Evidence:** wf-con (2026-12-15)

#### D3 · Steps are retried and can run more than once. How do you keep side effects correct?

**W5 · covered** · requires D2, T7

A strong answer contains:
- At-least-once execution is the contract; make every step idempotent (idempotency key, upsert, check-then-act inside one transaction)
- Workflow DevKit defaults: a failing step retries up to 3 times (4 attempts); FatalError stops retrying, the retry-after error class sets the delay before the next attempt
- Unknown outcome after a timeout: query the downstream before redoing
- Compensate partial failure (saga) instead of pretending it is atomic

- **Cards:** `ai-eng:aie-tool-idempotency-retry` `python:craft-idempotency-key-stores-result-1-claim-run-store` `python:craft-saga-idempotent-compensation-5-scales-order-of-steps` `payments:pay-correctness-webhooks-events-ordering-replay`
- **Status reason:** Idempotency, saga compensation and replay in payments are covered, and this is Chi's home ground.
- **Note:** Chi's strongest story.
- **Evidence:** wf-con FAQ (2026-12-15)

#### D4 · Design the retry policy for an agent's steps.

**W4 · covered** · requires D3

A strong answer contains:
- Classify errors: transient (retry), permanent (fail fast, feed back to the model), rate-limited (honour Retry-After)
- Exponential backoff with jitter and a cap; jitter as an injected parameter for tests
- Budget retries per run; dead-letter or escalate after the limit
- Do not retry non-idempotent calls without a key

- **Cards:** `bagu:bagu-retry-1-what-to-retry` `low-level-design:errors-retry-backoff-jitter` `python:craft-retry-backoff-dead-letter-3-clock-not-sleep` `low-level-design:api-error-contract-retryable`
- **Status reason:** Four cards.
- **Evidence:** inference

#### D5 · The agent needs a human's approval, hours or days later. How does a durable workflow wait, and what must you check when it resumes?

**W5 · covered** · requires D2

A strong answer contains:
- Create a hook or webhook with a token and await it; the workflow suspends and consumes no compute; sleep() works the same way for timers
- Race the approval against a timeout (Promise.race with sleep in the JS API) and define what happens on timeout (leave pending, do not act)
- The token routes the payload but does not authenticate the sender: verify the approver's identity and authority for this action, and that the request still matches what they reviewed
- Record the approval separately from the execution
- Same idea as Temporal signals; edge cases: signals to finished workflows, duplicates

- **Cards:** `system-design:hi-c-sd-temporal-y02-signal-semantics` `system-design:hi-c-sd-multi-step-processes-n09-temporal-deployment` `ai-eng:aie-hitl-approval-points`
- **Status reason:** Signal semantics and human-in-the-loop cards cover waiting; the authentication of the resume call and the 'request changed since review' check come from Vercel's docs.
- **Evidence:** wf-con 'Hook' and FAQ (2026-12-15)

#### D6 · You deploy new code while runs are in flight. What happens to them?

**W4 · thin** · requires D2

A strong answer contains:
- Replay needs the same code that wrote the history, so a changed workflow can break old runs
- Options: pin each run to the deployment that started it (Vercel default: skew protection), version the workflow, or migrate
- Rolling back does not stop runs pinned to the bad deployment; cancel them explicitly, and runs on a deleted deployment never finish
- Check which deployments still consume compute

- **Cards:** `system-design:hi-c-sd-multi-step-processes-x05-deploy-workflow-change`
- **Status reason:** One card covers versioning in-flight workflows; the pin-to-deployment model and the rollback trap come from Vercel's docs.
- **Home:** `ai-eng:t04.durable-execution-checkpoint`
- **Evidence:** wf-con 'Skew Protection' (2026-12-15)

#### D7 · A run has tens of thousands of events. What breaks and how do you fix it?

**W3 · covered** · requires D2

A strong answer contains:
- Replay cost grows with history; hitting the cap fails the run (Workflow limit: 25,000 events per run)
- Fixes: continue-as-new (start a fresh run carrying state), child workflows, or snapshotting the interpreter state; Vercel's QuickJS runtime snapshots after 1,000 events and is exempt from the cap
- Keep payloads small; store big blobs outside and pass references

- **Cards:** `system-design:hi-c-sd-temporal-b02-history-limit` `system-design:hi-c-sd-temporal-x06-bottleneck`
- **Status reason:** Temporal history-limit and bottleneck cards teach the problem and continue-as-new.
- **Evidence:** wf-con QuickJS (2026-12-15)

#### D8 · Workflow, queue, cron or a plain background job: how do you choose?

**W3 · covered** · requires D2

A strong answer contains:
- Workflow: several steps whose results must survive crashes, waits from minutes to months, or pauses for an event
- Queue: independent jobs that each need reliable delivery with retries; cron: start work on a schedule (and a schedule can start a workflow)
- Plain function: finishes inside one request and may be repeated freely; Vercel Functions cap duration (300s default, 800s on Pro, 1800s extended beta)

- **Cards:** `system-design:hi-sd-temporal-8-when-to-use` `system-design:hi-tt-job-scheduler-cron-history` `ai-eng:aie-async-long-calls`
- **Status reason:** When-to-use Temporal and scheduler cards.
- **Evidence:** wf FAQ, fluid (2026-12-15)

#### D9 · A worker's lease expires but the old worker is still running. How do you stop two workers from writing?

**W4 · covered** · requires D2

A strong answer contains:
- A lease alone is not mutual exclusion: a paused or partitioned worker can wake after expiry and write stale results
- Fencing token: a monotonically increasing number issued with each lease; the storage layer rejects writes carrying an older token, so the check lives where the write happens
- Database lease table as a task queue: claim with a conditional update, renew while working, expire and requeue; at-least-once delivery means steps must be idempotent
- Explicit run states (planning, awaiting approval, executing, result unknown) make recovery after a crash a lookup, not a guess

- **Cards:** `system-design:hi-c-sd-dealing-with-contention-b02-fencing-token` `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing` `system-design:hi-c-sd-long-running-tasks-b01-lease-queue`
- **Status reason:** Three cards teach lease queue, fencing token and database leases; reported in Chinese agent interviews as a deep follow-up (CATALOG A4).
- **Evidence:** CATALOG A4 (4 first-hand reports); inference for Vercel

### R · Retrieval over code, logs and docs

#### R1 · Where does a RAG system fail, and what do you check first when an answer is wrong?

**W3 · covered** · requires F4

A strong answer contains:
- Seven points: bad parsing or chunking, missing the right chunk (recall), right chunk ranked low, too much noise in the window, stale or conflicting sources, the model ignoring context, no 'I don't know' path
- Diagnose by stage: did retrieval return the evidence? if yes, generation; if no, retrieval
- Measure retrieval separately (recall@k, MRR, nDCG) from answer quality (faithfulness, relevance)

- **Cards:** `ai-eng:aie-rag-failure-seven-points` `ai-literacy:ail-use-rag-where-it-breaks` `ai-eng:aie-retrieval-eval-metrics` `bagu:bagu-rag-pipeline-5-right-retrieval-wrong-answer` `bagu:bagu-rag-eval-update-1-metrics-update-rebuild`
- **Status reason:** Failure points and retrieval metrics are covered.
- **Note:** JD B2 'RAG'.
- **Evidence:** JD B2

#### R2 · Hybrid search and reranking: why is vectors alone not enough, and how do you combine them?

**W3 · covered** · requires F4

A strong answer contains:
- Vector search finds meaning but misses exact tokens (error codes, identifiers); BM25 does the opposite
- Run both, fuse by rank (reciprocal rank fusion), then rerank the top-N with a cross-encoder
- Cost and latency of the rerank step bound N

- **Cards:** `ai-eng:aie-hybrid-search-why` `ai-eng:aie-reranking-two-stage` `ai-literacy:ail-use-rag-hybrid-rerank-numbers` `bagu:bagu-rag-pipeline-3-recall-hybrid-rewrite` `bagu:bagu-rag-pipeline-4-rerank`
- **Status reason:** Three cards.
- **Evidence:** inference

#### R3 · How should an agent find the relevant code in a large repository: embeddings, grep, a code graph, or all three?

**W5 · thin** · requires R2, C2

A strong answer contains:
- Chunk code by syntax (functions, classes) with path and symbol metadata, not fixed character windows
- Embeddings help for 'where is X handled' phrased in prose; grep/glob/AST search is exact and cheap for symbols and strings; call graphs answer 'who calls this'
- Agentic retrieval: give the agent search tools and let it iterate (search, read, follow imports) rather than one-shot top-k; this is how coding agents work
- Keep the index fresh on every push; stale code retrieval gives confidently wrong reviews
- For code review the primary context is the diff plus the surrounding files and tests it touches

- **Cards:** `ai-eng:aie-chunking-strategies` `ai-eng:aie-agentic-retrieval-graphrag` `ai-eng:aie-index-freshness-update`
- **Status reason:** Generic chunking and agentic-retrieval cards exist; nothing addresses source code (syntax-aware chunks, symbol search, graph).
- **Home:** `ai-eng:t03.agentic-retrieval-graphrag`
- **Note:** Core to the review agent.
- **Evidence:** JD 'reviews code with deep production context'; inference

#### R4 · How does an agent retrieve from logs and metrics, which are not documents?

**W5 · missing** · requires C2

A strong answer contains:
- Retrieval here is a structured query, not similarity: filter by time window around the alert, deployment id, route, status, level; aggregate before reading
- Reduce volume with fingerprints: normalise numbers, ids and timestamps out of messages, group identical templates, count, show first/last seen and one example
- Compare windows (now versus same time yesterday; before versus after a deploy) to separate new problems from background noise
- Use metrics for 'when and how big', logs for 'what', traces for 'where in the request'
- Cap results, say what was omitted, and let the agent narrow the query iteratively

- **Cards:** none
- **Status reason:** No card covers querying logs and metrics as retrieval; closest is failure-signature cards in test-release and the observability triad (see I-area).
- **Home:** `ai-eng:t03.rag-pipeline-ingestion-chunking-indexing-retriev`
- **Note:** Direct to 'answers with the authority of someone who has read the logs'.
- **Evidence:** JD About; inference; obs (2026-12-15)

#### R5 · A support agent answers from product docs and must resolve most tickets without a human. How do you make it grounded and know when to escalate?

**W4 · thin** · requires R2, F5

A strong answer contains:
- Retrieve from versioned docs and past resolved tickets; answer only from retrieved text and cite it; restrict knowledge to context
- Decide to resolve or hand off from retrieval confidence, topic risk (billing, security, data loss), and user frustration; hand off with a summary so the user does not repeat themselves
- Close the loop: thumbs, re-opened tickets and human corrections feed the eval set and the docs
- Measure resolution rate together with wrong-answer rate; a high resolution rate with silent errors is worse than a lower one

- **Cards:** `ai-eng:aie-restrict-to-context` `ai-literacy:ail-use-rag-hybrid-rerank-numbers` `ml-system-design:msd-genai-rag-hybrid-rerank`
- **Status reason:** RAG mechanics are covered; the resolve-versus-escalate policy and metrics for a support agent are not.
- **Home:** `ml-system-design:genai.chat-assistant`
- **Note:** JD: 'resolves the majority of customer issues without human intervention'.
- **Evidence:** JD About

### E · Evals for agents

#### E1 · You are asked to make an agent reliable. Where do you start measuring?

**W5 · covered** · requires T8

A strong answer contains:
- Read real traces first (error analysis), name the failure modes, then build evals for the modes that matter; do not start from generic metrics
- Three levels: deterministic checks (0 LLM calls), single-decision evals (1 call), end-to-end tasks (2+); keep most tests cheap
- A task needs an instruction, a fixed starting environment, a verifier and ideally a known-good solution
- Vercel's pyramid post makes the same split and runs trials concurrently in sandboxes

- **Cards:** `ai-eng:aie-error-analysis-how` `ai-eng:aie-eval-three-layers` `ai-eng:aie-eval-three-layers-assign` `ai-eng:aie-evals-three-loops`
- **Status reason:** Error analysis, the three eval layers and the loop are covered; the 0/1/N-call pyramid wording is Vercel's.
- **Evidence:** blog-evals (read 2026-12-15)

#### E2 · Do you grade an agent on its final result or on its steps?

**W5 · covered** · requires E1

A strong answer contains:
- Both: outcome (end state in the environment) for success, transcript (tool calls, order) for diagnosis and for rules like 'never ran destructive command'
- Score each constraint separately; a trial passes only if all pass, so a failed trial shows what broke
- An early wrong step corrupts everything after it, so grade steps as well as the whole
- Prefer verifiable outcomes (tests pass, query returns expected rows) over judge opinions

- **Cards:** `ai-eng:aie-agent-evals-outcome-passk` `ai-literacy:ail-agents-reliability-trajectories` `ai-eng:aie-code-assertions-functional`
- **Status reason:** Cards cover transcript versus outcome and trajectory logging.
- **Evidence:** blog-evals (2026-12-15)

#### E3 · Your agent passed 4 of 5 runs. Is it reliable? Explain pass@k and pass^k.

**W5 · covered** · requires E2

A strong answer contains:
- pass@k: at least one success in k tries (can it do it at all); pass^k: all k succeed (can you rely on it); with p=0.75, pass^4 is about 32%
- Five trials that all pass mean 'no failure seen yet', not 'never fails'; confidence intervals on small n are wide
- Look per task: an average can hide a task that always fails
- Cost per success must include the failed trials you paid for

- **Cards:** `ai-literacy:ail-agents-reliability-pass-at-k` `ai-literacy:ail-agents-reliability-challenge` `ai-eng:aie-eval-sample-size-ci` `ai-eng:aie-regression-noise`
- **Status reason:** Four cards including the arithmetic and sample-size noise.
- **Evidence:** blog-evals (2026-12-15)

#### E4 · How do you evaluate an AI code reviewer?

**W5 · thin** · requires E3

A strong answer contains:
- Ground truth: PRs with known, human-confirmed defects (historical bugs, injected bugs, past review comments that were accepted)
- Metrics: precision (share of comments that are real issues; false positives destroy trust), recall on known defects, severity-weighted, comments per PR, and acceptance rate of suggested fixes
- Verify suggestions mechanically: does the proposed patch apply and do tests and type checks pass
- Control noise: dedupe across pushes, cap comments, track 'resolved without change' as a negative signal
- Judge with an LLM only after calibrating against human labels; reviewers asked to 'find problems' always find something

- **Cards:** `ai-dev:aid-reviewer-noise` `ai-dev:aid-reviewer-fresh` `ai-eng:aie-judge-biases-exam`
- **Status reason:** Cards explain why reviewers over-report and how to run an independent reviewer, but no card shows how to measure a review product (precision, recall on known bugs, acceptance).
- **Home:** `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec`
- **Note:** Direct to a shipped Vercel product.
- **Evidence:** JD About; agent-pr; inference

#### E5 · How do you evaluate an incident-investigation agent?

**W5 · missing** · requires E3

A strong answer contains:
- Replay historical incidents with known root cause and the data as it existed at alert time (no leakage from later logs)
- Score: was the true cause in the top-k hypotheses, are cited log lines and metrics real and relevant, time and cost to a conclusion, did it stay read-only
- Count unsupported claims (stated cause with no evidence) separately from wrong claims
- Also test 'no problem' and 'cannot tell' cases: the agent must say it does not know
- Keep regressions: every miss in production becomes a replayable case

- **Cards:** none
- **Status reason:** No card covers evaluating investigation or diagnosis agents.
- **Home:** `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec`
- **Evidence:** inference; JD D1

#### E6 · LLM-as-judge: how do you make it trustworthy?

**W4 · covered** · requires E2

A strong answer contains:
- Biases: self-preference, position, verbosity; use a different judge model, randomise order
- Write a rubric with concrete criteria; version judge model and prompt like code
- Calibrate against human labels (agreement, precision/recall) before using scores
- Prefer code assertions where an exact check exists

- **Cards:** `ai-eng:aie-judge-biases-exam` `ai-eng:aie-judge-prompt-and-scoring` `ai-eng:aie-judge-reliable-practice` `ai-eng:aie-llm-as-judge-notes`
- **Status reason:** Four cards.
- **Evidence:** inference

#### E7 · Turn production failures into a regression suite that gates releases.

**W4 · covered** · requires E1

A strong answer contains:
- Pull the full trace of a bad run, annotate where it went wrong, redact, add to the eval set, fix, confirm green, run on every change to prompts, models, tools or retrieval
- Sample traces for review in strata (random plus errors plus low-feedback), not purely at random
- A gate needs noise-aware thresholds: 3 points of change needs about 1,000 samples to distinguish at 95%

- **Cards:** `ai-eng:aie-traces-to-eval-set` `ai-eng:aie-traces-sampling-for-review` `ai-eng:aie-regression-ci-gate` `ai-eng:aie-regression-noise` `bagu:bagu-eval-1-golden-judge-rollout`
- **Status reason:** Four cards.
- **Evidence:** inference

#### E8 · How do you run a thousand agent trials safely and cheaply?

**W3 · missing** · requires E1, S5

A strong answer contains:
- Each trial in a fresh isolated environment with identical starting state (sandbox from a snapshot) so trials do not contaminate each other
- Run concurrently with a cap; route model calls through a gateway for one key, one budget and spend-per-success
- Store transcripts durably for analysis; use reader agents to summarise failures, then confirm by hand
- Vercel's pattern: Harbor on Sandbox, AI Gateway for models, Blob for traces

- **Cards:** none
- **Status reason:** Nothing on infrastructure for running trials.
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
- **Status reason:** Five cards.
- **Evidence:** JD D1 'taking real actions'

#### G2 · A review or investigation agent reads attacker-controlled text (a PR diff from a fork, a stack trace with user input, a README). How do you keep it safe?

**W5 · covered** · requires G1, S3

A strong answer contains:
- Everything the agent ingests is hostile: PR title and body, code comments, test fixtures, dependency docs, log lines that contain request bodies or headers, even AGENTS.md in a fork
- Break the trifecta: run the analysis in a sandbox with no secrets, no or allowlisted network and read-only repository tokens; only a narrow, validated channel posts the comment
- Treat repo guidelines as context, not instructions (Vercel Code Review does this explicitly); never let content grant tools
- Output handling: do not render model-written links or images that can leak data; escape markdown
- Log which content influenced an action so incidents can be traced

- **Cards:** `ai-dev:aid-injection-repos` `ai-eng:aie-output-exfil-channels` `ai-dev:aid-trifecta-break` `ai-literacy:ail-agents-security-attack-scenario`
- **Status reason:** Repo injection, the public-issue attack that makes a coding agent leak private code, exfiltration channels and trifecta-breaking are covered; not covered: attacker-controlled text inside logs and stack traces.
- **Evidence:** agent-pr (2026-12-15); inference

#### G3 · The agent acts on behalf of a user in a multi-user team. How do you scope its authority?

**W4 · thin** · requires G1, T7

A strong answer contains:
- Use the caller's own permissions as the ceiling, never a super-user token; Vercel Agent starts from the user's Vercel access and the selected team; for GitHub it uses the app installation's access
- Scope each action: specific resource, operation and time; tokens short-lived and audited; permissions expire when the plan ends
- In a shared channel, thread messages are context, not authorisation: only the requester or an authorised team member may approve
- Delegation standards (OAuth token exchange, on-behalf-of) exist for this; the sibling Agent Auth role is about issuing such credentials

- **Cards:** `ai-eng:aie-excessive-agency` `ai-eng:aie-excessive-agency-audit` `system-design:hi-sdx-sec-mtls-tokens`
- **Status reason:** Excessive-agency and service-auth cards cover least privilege and tokens; acting on behalf of users and scoped, time-bound agent credentials are not covered.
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
- **Status reason:** Write-tool permission, confirmation, idempotency and audit are covered, plus approval fatigue and a read-only role; the plan-scoped approval model, expiry and audit trail are specific to Vercel's docs.
- **Home:** `ai-eng:t04.human-in-the-loop-approval-escalation`
- **Note:** Ask: why is a PR exempt but a config change not?
- **Evidence:** agent-perm (read 2026-12-15)

#### G5 · How do you keep secrets and customer data out of prompts, logs and model outputs?

**W4 · covered** · requires G1

A strong answer contains:
- Redact before the model sees tool output (env var values, tokens, emails); refer to secrets by name
- Vercel Agent must not repeat secrets even when readable; build logs redact secret env values of 32+ characters
- Logs: record fully but tier, mask and expire; privacy and retention policy
- Provider data terms: no-training and retention settings (Vercel Code Review never trains on customer code when the team setting is off or on Enterprise)

- **Cards:** `ai-dev:aid-secrets-where` `ai-dev:aid-secrets-leak-probe` `ai-eng:aie-logging-privacy-retention` `ai-dev:aid-data-compliance`
- **Status reason:** Four cards.
- **Evidence:** agent-perm, builds, agent-pr (2026-12-15)

### O · Observability, cost, latency, gateway

#### O1 · How do you trace an agent run so you can debug a bad answer a week later?

**W4 · covered** · requires T3

A strong answer contains:
- One trace per task; a span per model call and per tool call with inputs, outputs, tokens, latency, cost, prompt version and model id
- OpenTelemetry spans export to any backend; eve emits spans for the turn, model call and tool call; Vercel shows them in an Agent Runs tab
- Sample so failures are always kept (tail sampling); redact before storing
- Walk the trace to the first wrong step, not the last

- **Cards:** `ai-eng:aie-trace-span-anatomy` `ai-literacy:ail-agents-reliability-trajectories` `ml-system-design:msd-llm-platform-observability-tracing` `ai-eng:aie-trace-debug-flow`
- **Status reason:** Four cards.
- **Evidence:** blog-eve, obs (2026-12-15)

#### O2 · Estimate and control the cost of an agent per run and per tenant.

**W4 · covered** · requires T8

A strong answer contains:
- Cost = input tokens x price + output tokens x price (+ cache read/write); history resent each step makes cost grow roughly quadratically with steps
- Levers: prompt caching, smaller model for easy steps, fewer steps, shorter tool outputs, batch where not interactive
- Per-run and per-tenant budgets enforced in code with attribution tags; reject or degrade on exhaustion
- Vercel Agent bills tokens at provider rate plus a $0.25 per million token Vercel rate for Code Review and Investigations

- **Cards:** `ai-eng:aie-cost-model-formula` `ai-eng:aie-cost-model-estimate` `ai-eng:aie-quota-budget-exercise` `ai-literacy:ail-use-api-economics-tiers-and-routing`
- **Status reason:** Cost formula, estimate, budgets and routing are covered.
- **Evidence:** agent-pr, agent-inv (2026-12-15)

#### O3 · Where does the time go in an agent run, and how do you make it feel fast?

**W4 · covered** · requires O2

A strong answer contains:
- Wall-clock = sum of model calls (TTFT plus decode) plus tool latency plus queueing; sequential steps multiply it
- Reduce: parallel independent tool calls, caching, smaller models, shorter outputs, fewer round trips
- Perceived speed: stream tokens and progress, show tool activity, return partial findings early
- Look at p95/p99, not the mean

- **Cards:** `ai-eng:aie-latency-decomposition` `ai-eng:aie-latency-percentiles` `llm-inference:li-metrics-latency-throughput-definitions-hand-calc`
- **Status reason:** Latency decomposition and percentile cards.
- **Evidence:** inference

#### O4 · What does an LLM gateway do for you, and how should fallbacks behave?

**W4 · covered** · requires O2

A strong answer contains:
- One API and key for many providers, routing, rate limits, budgets, logs of every attempt, cost tracking
- Fallback only on retryable errors; the backup model must be evaluated and may need another prompt; check capability parity (tools, structured output, context length)
- Vercel AI Gateway: zero markup, BYOK, budgets reject with 402 once exceeded, OIDC auth on Vercel, request logs show every routing attempt

- **Cards:** `ai-eng:aie-gateway-responsibilities` `ai-eng:aie-gateway-fallback-design` `ml-system-design:msd-llm-platform-gateway-routing-overview` `ai-eng:aie-routing-cascade-basics` `bagu:bagu-llm-api-gateway-1-stream-limit-retry`
- **Status reason:** Four cards cover the gateway and fallback design.
- **Evidence:** gw (2026-12-15)

#### O5 · The provider rate-limits you, has an outage, or silently changes the model. What do you do?

**W3 · covered** · requires O4

A strong answer contains:
- 429: honour Retry-After, exponential backoff with jitter, spread load, then fall back
- Silent model change: pin versions, run a canary eval daily, alert on drift in quality metrics
- Degrade gracefully (smaller model, cached answer, queue)

- **Cards:** `ai-eng:aie-rate-limit-429-retry-fallback` `ai-eng:aie-silent-model-change-response` `ai-eng:aie-canary-shadow-traffic`
- **Status reason:** Three cards.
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
- **Status reason:** Cards give incident roles, 'most incidents come from change' and the metrics-to-logs-to-correlate flow; none teaches hypothesis-driven diagnosis or how to turn it into an agent loop.
- **Home:** `sr-craft:t04`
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
- **Status reason:** Change-risk principle and bisect cards exist (CI-oriented); nothing about correlating production symptoms with deployments, config and upstream changes.
- **Home:** `test-release:triage.bisect`
- **Evidence:** blog-agent (read 2026-12-15)

#### I3 · Design anomaly detection for error rates and usage. What is the baseline, what makes an alert fire, and how do you limit noise?

**W4 · covered** · requires nothing

A strong answer contains:
- Compare the latest short window with a baseline of the same signal (rolling 24 h, same hour last week) and its variance; require minimum traffic
- Vercel's built-in monitors: error anomaly compares each completed 5-minute interval per route and status group with the trailing 24-hour baseline, lower-impact anomalies wait for a second interval; usage anomaly fires when 15-minute usage is over 4 standard deviations above both the 24-hour and 7-day averages
- Severity decides who is notified; only Medium and High anomalies start automatic AI investigations
- Noise control: multi-window burn rates, minimum activity thresholds, grouping and dedup, hysteresis; precision and recall of alerts

- **Cards:** `payments:pay-platform-observability-flow` `payments:pay-platform-observability-tradeoffs` `cdn-content:reliability-alerting-multiwindow-burn` `sr-craft:src-alert-quality` `system-design:hi-pt-metrics-monitoring-alerts-9-alert-state`
- **Status reason:** Five cards teach baseline alerts, burn-rate windows, noise and state machines; Vercel's exact rules come from its docs.
- **Evidence:** alerts, agent-inv (2026-12-15)

#### I4 · Which signals tell you what is wrong with a web service, and how do you read them together?

**W3 · covered** · requires I3

A strong answer contains:
- Request rate, error rate, latency distribution (RED); saturation (CPU, memory, connections) for resources
- Percentiles over means; high-cardinality labels belong in logs and traces, not metric labels
- Metrics say that and when, logs say what, traces say where
- Symptom-based paging; cause-based dashboards

- **Cards:** `ai-eng:aie-trace-span-anatomy` `ai-eng:aie-latency-percentiles` `system-design:hi-c-sd-time-series-databases-n13-cardinality` `cdn-content:reliability-alerting-hit-ratio-page`
- **Status reason:** Cards cover the three signal types, percentiles, cardinality and symptom paging.
- **Evidence:** JD R4 'observability'

#### I5 · A serverless web app returns 500s. What are the possible causes, and how do you tell them apart?

**W5 · thin** · requires I4

A strong answer contains:
- Application exception (stack trace in logs), function timeout (duration near the configured max), out of memory, cold start plus slow initialisation, failing upstream or external API, database connection exhaustion from many concurrent instances, bad deployment or missing environment variable, platform error
- Tell apart by: which routes and deployments, whether duration distribution shifts, error message class, external API failure metrics, memory counters
- 502/504 point to the gateway or upstream; 500 is usually your code
- Vercel exposes request logs, function metrics and external-API insights; its error-code page was not readable here (page body empty), so the code list is unverified

- **Cards:** `system-design:hi-sdx-arch-faas-db-pressure` `system-design:hi-sdx-arch-cold-start` `bagu:bagu-retry-1-what-to-retry`
- **Status reason:** Cards cover cold start and connection pressure; none offers a diagnostic taxonomy for 5xx on serverless.
- **Home:** `cdn-content:runtimes`
- **Note:** The role's first named failure type.
- **Evidence:** JD D1 '500 errors'; obs, fluid (2026-12-15)

#### I6 · A deployment build fails. How do you diagnose and fix it automatically, and when should the agent stop?

**W5 · thin** · requires I1, S2

A strong answer contains:
- Locate the failing phase: clone, install, build, output, deploy; read the first error, not the last line
- Common causes: dependency resolution or lockfile drift, wrong runtime version, missing build-time environment variable, type or lint errors, out of memory, 45-minute build limit, wrong root directory in a monorepo, private package credentials
- Reproduce in a sandbox with the same commands, apply the smallest fix, rerun, then open a PR; never 'fix' by deleting tests or weakening checks
- Stop and hand over when the cause is outside the repo (platform incident, expired credential), after N failed attempts, or when the fix needs a human decision
- Vercel build container: 8 GB memory, 4 CPUs on Pro, 45-minute limit, build cache kept one month (max 5 GB), shallow clone (depth 10)

- **Cards:** `test-release:tr-triage-signatures-compute` `test-release:tr-flaky-management-detect` `ai-literacy:ail-agents-coding-agents-challenge`
- **Status reason:** A challenge card covers the unattended fix-bot harness (rules not prompts, disposable sandbox, external verification that the test files were not edited, stop conditions, human gate); build-failure causes for a web platform (install, framework build, memory, 45-minute limit, monorepo root) and test-triage fingerprints are covered only in the CI and signature cards.
- **Home:** `test-release:triage.classification`
- **Note:** JD: 'fixes failing builds'.
- **Evidence:** JD About; builds (read 2026-12-15)

#### I7 · When should the agent act (roll back, disable a flag) and when only recommend?

**W4 · covered** · requires I1, G4

A strong answer contains:
- Mitigation is reversible and fast: roll back, promote the previous deployment, turn off a flag
- Recommend by default; act only inside a pre-approved boundary and with a plan the human accepted; always name the blast radius
- Change risk is the source of most incidents: staged exposure, canary, quick rollback
- After mitigation, keep investigating the root cause

- **Cards:** `sr-craft:src-incident-command` `sr-craft:src-change-risk` `cdn-content:delivery-rollback-state` `k8s:k8s-rollout-strategies-exam`
- **Status reason:** Incident command, change risk, rollback and rollout cards cover the decision.
- **Evidence:** agent-perm (2026-12-15)

#### I8 · A route got slow after a deploy. Diagnose.

**W3 · thin** · requires I2, I4

A strong answer contains:
- Compare function duration percentiles before and after, per route and deployment; separate your compute time from time waiting on external APIs
- Check cold start share, region mismatch between function and database, payload size, cache hit ratio, and Core Web Vitals on the client side
- Vercel's own Slack example: diagnose a slow route using function durations, external API latency and Core Web Vitals, then open a tested PR

- **Cards:** `test-release:tr-performance-regression-detection-mechanism` `cdn-content:fnd-perf-throughput-tail`
- **Status reason:** Regression-detection and tail-latency cards exist; the web-route diagnosis route is not.
- **Home:** `cdn-content:foundations`
- **Evidence:** agent-slack (2026-12-15)

#### I9 · What does a good investigation report look like?

**W4 · thin** · requires I1, F5

A strong answer contains:
- Lead with the finding and confidence; list evidence as specific log lines, metric panels and deployment ids a human can open
- Separate what is known, what is inferred and what could not be checked
- Give next steps ordered by risk: mitigation, fix, follow-up; do not claim a cause the evidence does not show
- Blameless tone; stream partial findings early (Vercel shows the analysis streaming in the alert page)

- **Cards:** `sr-craft:src-blameless-postmortem` `sr-craft:src-postmortem-action-items`
- **Status reason:** Postmortem cards describe the human document, not an agent's evidence-cited report.
- **Home:** `sr-craft:t04`
- **Evidence:** agent-inv (2026-12-15)

#### I10 · What would a security-anomaly investigation look at?

**W3 · missing** · requires I3

A strong answer contains:
- Traffic spikes by IP, ASN, user agent, path; bot versus human; WAF or firewall rule hits
- Credential stuffing signs (login failures), scraping, DDoS versus legitimate launch traffic
- Actions: rate limits, challenge, block rules; avoid blocking real users; keep a human approving blocks
- Vercel lists firewall and bot-traffic anomaly alerts for priority projects

- **Cards:** none
- **Status reason:** The cdn-content abuse and DDoS deck exists as a node but no card was found that matches investigation of a traffic anomaly; nothing on agent-side handling.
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

- **Cards:** `ai-dev:aid-reviewer-noise` `ai-literacy:ail-quirks-sycophancy-challenge` `ai-dev:aid-reviewer-fresh`
- **Status reason:** Noise and sycophancy cards exist; a principled definition of review quality and dedup across pushes is missing.
- **Home:** `ai-dev:t04.reviewer-session`
- **Evidence:** agent-pr; JD About

#### K2 · What context does a code reviewer need beyond the diff, and how do you assemble it within a budget?

**W5 · missing** · requires K1, R3, C1

A strong answer contains:
- Diff hunks plus the full function and neighbouring code, callers and callees of changed symbols, the tests, and repo conventions (AGENTS.md, CONTRIBUTING)
- Vercel Code Review starts from the diff and reads surrounding code; JD says 'deep production context': errors, latency or alerts on the touched functions, deployment history
- Budget by relevance: rank files, truncate generated code and lockfiles, summarise large diffs per file, review in slices
- Treat guidelines as context, not instructions (a guideline cannot override the reviewer's core duties)

- **Cards:** none
- **Status reason:** No card covers building review context; related ideas sit in context-engineering and agentic retrieval cards.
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

- **Cards:** `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout` `system-design:hi-qb-github-cicd-workflow` `bagu:bagu-link-distributed-rate-limiter-1-map`
- **Status reason:** Cards cover webhook delivery (outbound), a CI platform design and rate limiting; inbound GitHub App events, per-sha runs and review APIs are not covered.
- **Home:** `system-design:more.api-grpc-webhook`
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
- **Status reason:** Cards cover tests as contract, agents editing the test to pass, green-is-not-correct and running the code; the sandboxed validation pipeline for a bot (install with private credentials, focused tests, time limits) is not covered.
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
- **Status reason:** Small-commit cards only; PR-creation policy and attribution are Vercel-specific details.
- **Home:** `ai-dev:t02.small-commits`
- **Evidence:** agent, agent-perm (2026-12-15)

#### K6 · What is wrong with AI-written code that you must catch in review?

**W3 · covered** · requires K1

A strong answer contains:
- Almost-right code, hallucinated APIs and packages, swallowed errors, over-engineering, silent behaviour changes
- Verification, not generation, becomes the bottleneck; small diffs; independent reviewer; run it
- Dependency checks (does the package exist, is the version right)

- **Cards:** `ai-dev:aid-defects-catalog` `ai-dev:aid-defects-swallow` `ai-dev:aid-supply-chain` `low-level-design:ai-failure-modes-invented-api`
- **Status reason:** Three cards.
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

- **Cards:** `cdn-content:content-versioning-rollback-pointer` `k8s:k8s-rollout-strategies-exam` `cdn-content:dist-object-storage-key-layout`
- **Status reason:** General rollback and k8s rollout cards, but the immutable-deployment-per-commit model and alias promotion are missing.
- **Home:** `vercel:platform.deployments`
- **Note:** JD R4 'full lifecycle of a web app'.
- **Evidence:** deploy, builds (read 2026-12-15)

#### B2 · Environment variables and secrets in builds and at runtime: what can go wrong?

**W4 · thin** · requires B1, G5

A strong answer contains:
- Variables are scoped per environment (preview, production, custom); changing one needs a new deployment to take effect
- Build-time versus runtime visibility; public-prefixed variables are inlined into client bundles and are therefore public
- Secrets are redacted in build logs (32+ characters), but redaction is not a security boundary
- Missing variable at build is a common build failure; the agent may read variables (auto-approved on Vercel) but must not repeat values

- **Cards:** `ai-dev:aid-secrets-where`
- **Status reason:** One card on secrets and an agent; deployment-platform variable scoping and client inlining are not covered.
- **Home:** `vercel:platform.deployments`
- **Evidence:** builds, agent-perm (2026-12-15)

#### B3 · How do CI caching and monorepo builds change failure modes and cost?

**W3 · covered** · requires B1

A strong answer contains:
- Cache keyed on lockfile and inputs; a stale or poisoned cache gives non-reproducible builds
- Monorepo: build only affected projects (Vercel skips unaffected projects automatically; an ignored-build script is the manual option)
- Build limits and concurrency slots cause queueing, not failure

- **Cards:** `test-release:tr-ci-build-systems-incremental-wrong` `test-release:tr-ci-pipeline-design-stages`
- **Status reason:** CI pipeline and build-system cards cover the principles.
- **Evidence:** builds (2026-12-15)

#### B4 · How do you release safely: flags, canary, rollback?

**W4 · covered** · requires B1

A strong answer contains:
- Decouple deploy from release with feature flags and kill switches
- Progressive exposure with automatic metrics checks; shadow traffic; instant rollback
- Flag cleanup is real work: dead flags are debt (Vercel Agent opens a PR to remove a flag, never merges it)

- **Cards:** `system-design:hi-sdx-infra-flag-deploy-release` `system-design:hi-qb-feature-flags-service` `sr-craft:src-migrations` `cdn-content:delivery-canary-cohort`
- **Status reason:** Flag, migration and canary cards.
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
- **Status reason:** Three cards.
- **Evidence:** JD R4

#### N2 · What does Vercel's Fluid compute change compared with classic serverless, and why does it suit agents?

**W5 · thin** · requires N1

A strong answer contains:
- Multiple concurrent invocations share one function instance (in-function concurrency, Node.js and Python), so I/O-bound work like waiting on an LLM does not strand idle instances
- Billing by Active CPU plus provisioned memory, so time spent awaiting a model is cheap; waitUntil lets work continue after the response
- Isolation is process-level, not a microVM per invocation: a global-state bug can leak between requests; uncaught errors are logged and in-flight requests finish before the process stops
- Durations: default 300 s, up to 800 s on Pro/Enterprise, 1,800 s extended beta; past that use Workflows
- Defaults on for new projects since 2025-04-23; bytecode caching only in production; fail over across zones and then regions (multi-region failover on Enterprise)

- **Cards:** `system-design:hi-sdx-arch-cold-start`
- **Status reason:** The FaaS cold-start card is the only neighbour; Fluid's execution model and pricing are not covered.
- **Home:** `vercel:platform.fluid-compute`
- **Note:** Vercel-only knowledge.
- **Evidence:** fluid (read 2026-12-15)

#### N3 · How does a CDN cache dynamic web apps: keys, TTL, stale serving and invalidation?

**W4 · covered** · requires N1

A strong answer contains:
- Cache key (path, query, headers that vary); Cache-Control and TTL; revalidation
- stale-while-revalidate and stale-if-error trade freshness for availability and latency, and prevent stampedes
- Invalidate by tag, path or version; incremental static regeneration is this pattern in a framework
- Hit ratio dropping is a diagnostic signal, not a page by itself

- **Cards:** `cdn-content:cache-validator-stale` `cdn-content:reliability-alerting-hit-ratio-page` `cdn-content:security-poisoning-normalization`
- **Status reason:** CDN cards cover keys, validators, stale serving and poisoning.
- **Evidence:** JD R4

#### N4 · Point a custom domain at a deployment. What DNS records are involved and why can it take time to work?

**W4 · covered** · requires N3

A strong answer contains:
- A (IPv4), CNAME for subdomains, ALIAS or HTTPS records at the apex because CNAME cannot sit at the zone apex; TXT for verification; CAA limits who may issue certificates; Vercel does not support IPv6 (AAAA)
- TTL controls how long resolvers cache; lower it about a day before a change; negative answers are cached too
- Certificate issuance depends on correct DNS (ACME challenge); misconfigured records are the usual cause
- Either use the provider's nameservers or add records at your DNS host

- **Cards:** `bagu:bagu-dns-1-resolve-ttl` `system-design:hi-sdx-dns-negative-caching` `bagu:bagu-tls-handshake-1-ecdhe-cert` `cdn-content:net-setup-diagnosis`
- **Status reason:** DNS, negative caching, TLS and connection-setup diagnosis are covered; Vercel's specific records are from its docs.
- **Note:** JD D3 lists DNS.
- **Evidence:** dns (read 2026-12-15)

#### N5 · Next.js rendering modes: static, server-rendered, incremental, streaming. What runs where, and what breaks?

**W4 · thin** · requires N3

A strong answer contains:
- Static generation at build time; server rendering per request in a function; incremental static regeneration serves cached pages and regenerates after a TTL or on demand; streaming sends HTML and React Server Component payload in chunks
- Why it matters to an operator: which routes hit functions (cost, cold start, timeouts), which are served from CDN, which cache entries go stale after a deploy
- Framework-defined infrastructure: Vercel derives functions, routes and caches from the framework output, so an agent debugging an app must know the framework's conventions
- Hold at concept level: Chi codes Python; TypeScript syntax is not drilled

- **Cards:** `cdn-content:content-rendering-mode-choice` `cdn-content:content-rendering-personalization-leak`
- **Status reason:** Two CDN cards cover choosing static versus SSR versus CSR and the SSR-cached-with-a-session-cookie leak; Next.js specifics (ISR, streaming, React Server Components, framework-defined infrastructure) are not covered.
- **Home:** `cdn-content:runtimes`
- **Note:** JD B3 'Next.js'; Chi has used Next.js (AikiCard).
- **Evidence:** JD B3; blog-agent 'Framework-defined infrastructure' (2026-12-15)

#### N6 · HTTP basics that matter when debugging: status classes, retries, timeouts, and idempotent methods.

**W3 · covered** · requires N3

A strong answer contains:
- 2xx, 3xx, 4xx (client), 5xx (server); 429 and 503 may carry Retry-After; 502 and 504 come from a proxy
- Safe to retry: idempotent methods and 5xx/timeouts; do not retry 4xx
- Timeouts at every layer must nest (client > proxy > function)

- **Cards:** `system-design:hi-c-sd-networking-essentials-n09-http-methods` `bagu:bagu-retry-1-what-to-retry` `cdn-content:runtime-polyglot-error-vocabulary`
- **Status reason:** Three cards.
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

- **Cards:** `system-design:hi-c-sd-realtime-updates-n07-sse` `ml-system-design:msd-llm-platform-inference-service-streaming` `ml-system-design:msd-serving-architecture-sync-async-stream` `system-design:hi-c-sd-realtime-updates-b02-sse-wire` `system-design:hi-c-sd-realtime-updates-x04-sse-resume` `bagu:bagu-websocket-push-3-sse-vs-ws`
- **Status reason:** SSE wire format, resume with last event id, SSE versus WebSocket and inference-service streaming/cancel are covered; the agent message-part model (tool input/output, approval parts) and incremental parsing of partial frames are not.
- **Home:** `ml-system-design:genai.chat-assistant`
- **Note:** JD D4 polished experiences.
- **Evidence:** aisdk-stream (read 2026-12-15)

#### U2 · How should a chat UI show tool calls, long-running work and approvals?

**W4 · missing** · requires U1, G4

A strong answer contains:
- Render typed parts: text, reasoning, tool call (running, done, failed), approval request with the exact action and Approve/Deny, sources
- Show progress for slow work and collapse detail by default; let users open the evidence
- Approval UI must show target and effect; expiry and who may approve
- Show stop/interrupt; keep the transcript after refresh

- **Cards:** none
- **Status reason:** No card on agent chat UI design.
- **Home:** `ai-eng:t09.defensive-ux`
- **Evidence:** aisdk-stream, aisdk-agents (2026-12-15)

#### U3 · Generative UI: when should the agent return structured data that the client renders as components instead of text?

**W3 · missing** · requires U2, F3

A strong answer contains:
- Stream typed data parts (custom data-* types) the front end maps to components: charts for metrics, log tables, diff views
- Use when output is naturally tabular or visual (error rate over time) or needs interaction (confirm button)
- Validate the schema; fall back to text; do not render untrusted HTML or links

- **Cards:** none
- **Status reason:** No card.
- **Home:** `ai-eng:t09.defensive-ux`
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
- **Status reason:** No card on chat-platform bots.
- **Home:** `ai-eng:t11.orchestration-pipelines-queue-workflow-engine-as`
- **Note:** JD D4 Slack.
- **Evidence:** agent-slack (read 2026-12-15); wf (Chat SDK requestApproval)

#### U5 · What changes when the same agent runs in a CLI?

**W3 · missing** · requires U1

A strong answer contains:
- Interactive TTY versus non-interactive: streaming text, spinners, approval prompts versus flags and exit codes
- Machine-readable output (--json) because other agents and scripts call the CLI; Vercel CLI exposes logs, metrics, curl --trace and docs/kb search in JSON for coding agents
- Auth by device or token flow; secrets in the keychain
- Idempotent commands and clear errors

- **Cards:** none
- **Status reason:** No card on CLI agent UX.
- **Home:** `ai-dev:t03.mcp-cli`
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
- **Status reason:** Nothing on multi-surface agent architecture; eve's 'channels' (HTTP, Slack, Discord, GitHub, Linear) are a reference design.
- **Home:** `ml-system-design:genai.chat-assistant`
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
- **Status reason:** Defensive UX and feedback cards cover error-tolerant design; nothing covers progress, evidence display or trust-building for an investigating agent.
- **Home:** `ai-eng:t09.defensive-ux`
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
- **Status reason:** Three cards.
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
- **Status reason:** Cards teach the framework; there are no worked metric sets for review, investigation or support agents.
- **Home:** `ai-eng:t08.quality-metrics-business-metrics`
- **Evidence:** inference; JD About 'resolves the majority'

#### Q4 · The agent gives a wrong or uncertain answer. What does the user see?

**W4 · thin** · requires Q1, I9

A strong answer contains:
- Say what it checked and what it could not; mark inference; never present a guess as fact
- Provide the evidence trail and a one-click way to challenge or redo with more data
- Make recovery cheap: undo, revert PR, re-run investigation with fresh data (Vercel has an 'Investigate again' button)
- Capture the correction as a labelled example

- **Cards:** `ai-eng:aie-defensive-ux-redesign`
- **Status reason:** Defensive UX card and a card on unreliable self-explanations exist; calibrated wording and challenge flows are not covered.
- **Home:** `ai-eng:t09.defensive-ux`
- **Evidence:** agent-inv (2026-12-15)

#### Q5 · You have 4 weeks and three surfaces. What would you build first for the unified agent?

**W4 · missing** · requires Q3, U6

A strong answer contains:
- Pick the surface where users already are and where the agent already has a verified win (alerts and PR reviews today)
- Unify the core (session, permissions, tools, trace) before more surfaces; one well-measured loop beats three shallow ones
- Define the metric that unlocks widening autonomy
- Cut scope with explicit non-goals; ship behind a flag to a few teams

- **Cards:** none
- **Status reason:** A scoping and prioritisation answer for this product is not in any card (generic prioritisation lives in sr-craft).
- **Home:** `sr-craft:t03.prioritization-frameworks`
- **Note:** Product-sense round.
- **Evidence:** inference

#### Q6 · Build a small feature in an hour or two while the interviewer watches, judged like a pull request. What do you cut and what must be polished?

**W4 · missing** · requires Q1, U1

A strong answer contains:
- Scope to fit the time and say what you cut and why; skip CRUD and auth boilerplate; keep one vertical slice working end to end
- Handle empty, loading and error states, because the reviewer judges the user experience
- State the data model and be able to explain it; keep changes small and consistent with the existing codebase
- Write one or two tests on the part most likely to break; leave a short note of next steps
- Language is an open question (JD says strong TypeScript, Python a good fit): ask in the exploratory chat

- **Cards:** none
- **Status reason:** No card; the practical-coding round for an AI product is a build-and-defend format (CATALOG V2, A17), not an algorithm drill.
- **Home:** `narrative:round.formats`
- **Note:** JD D4 'without waiting for a designer'.
- **Evidence:** CATALOG V2 (1 snippet report plus Sierra, Cursor first-hand posts at other companies)

### P · Python practical coding

#### P1 · Live coding: fan out N async calls with a concurrency limit, per-call timeout, partial failure handling and clean cancellation.

**W5 · covered** · requires T4

A strong answer contains:
- asyncio.TaskGroup (3.11) cancels siblings when one fails; gather runs on and returns the first exception unless return_exceptions=True: pick on purpose
- Semaphore bounds in-flight calls; asyncio.timeout or wait_for per call (wait_for waits for the cancel to finish before raising)
- Cancellation raises CancelledError at the next await; re-raise it after cleanup, never swallow it
- Blocking libraries go through to_thread; do not call them on the event loop
- Return a result object per call (ok/error) so the loop above can decide

- **Cards:** `low-level-design:concurrency-asyncio-gather-taskgroup` `python:taskgroup-cancels-siblings-on-error-gather-does-not` `python:paginated-fetch-semaphore-plus-retry-pattern` `low-level-design:concurrency-depth-asyncio-cancel` `python:wait-for-timeout-cancels-and-waits`
- **Status reason:** Five cards cover gather versus TaskGroup, semaphore plus retry, timeout and cancellation.
- **Evidence:** JD R1 'Deep Python experience is a great fit'

#### P2 · Live coding: a retry helper with exponential backoff, jitter, Retry-After and an error classifier, testable without sleeping.

**W5 · covered** · requires P1

A strong answer contains:
- Retry only retryable classes; honour Retry-After when given; backoff base*2^n capped, with full or decorrelated jitter
- Inject the sleep function and the random source so tests are instant and repeatable
- Respect an overall deadline, not only a count; return the last error with attempts attached
- Idempotency: only retry calls that are safe to repeat

- **Cards:** `low-level-design:errors-retry-backoff-jitter` `python:craft-retry-backoff-dead-letter-3-clock-not-sleep` `python:craft-retry-backoff-dead-letter-5-across-problems-and-scales` `low-level-design:api-error-contract-retryable`
- **Status reason:** Four cards.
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
- **Status reason:** No card on a Python HTTP client; python:asyncio.streams-protocols has no cards.
- **Home:** `python:asyncio.streams-protocols`
- **Evidence:** inference

#### P4 · Live coding: parse a streamed model response (SSE or newline-delimited JSON) where chunks split frames mid-way, and assemble tool-call arguments.

**W5 · missing** · requires P3, U1

A strong answer contains:
- Keep a buffer; split on the frame delimiter; carry the incomplete tail to the next chunk; handle a final frame without trailing newline
- Parse 'data:' lines, skip comments and keep-alives, stop at [DONE]; tolerate unknown event types
- Tool-call arguments arrive as JSON text deltas: concatenate per call id, parse only when complete (or use a tolerant partial parser for previews)
- Properties to test: chunk boundaries at every byte position give the same result; malformed frame does not crash the stream

- **Cards:** none
- **Status reason:** No card on incremental stream parsing; closest are generic input-parsing cards.
- **Home:** `code-core:input.structured`
- **Note:** A likely practical exercise for streaming work.
- **Evidence:** inference; aisdk-stream (2026-12-15)

#### P5 · Live coding: a tiny durable step runner. Steps record results in a journal so a crashed run resumes without redoing completed work.

**W5 · covered** · requires D3, P2

A strong answer contains:
- Journal keyed by (run id, step index or name) holding input hash and result, written atomically before moving on
- On start, replay: a step with a recorded result returns it; the first missing step executes
- Detect non-determinism: if the call sequence differs from the journal, fail loudly
- Side effects use idempotency keys derived from run id and step
- Tests: crash after each step (inject failure), restart, assert each effect happened exactly once

- **Cards:** `python:craft-append-only-log-derived-state-5-scales-event-sourcing` `python:craft-idempotency-key-stores-result-1-claim-run-store` `ai-eng:aie-durable-execution-checkpoint-design` `code-core:cc-model-idem-replay-no-second-row` `low-level-design:lcp-tool-call-agent-reflection-irreversible-restart`
- **Status reason:** Append-only log, idempotency key and checkpoint-design cards cover each piece; assembling them is the exercise.
- **Evidence:** JD D2

#### P6 · Live coding: read a large log file, group errors by fingerprint, and report top groups with counts and first/last seen.

**W4 · covered** · requires P1

A strong answer contains:
- Stream the file; parse each line defensively (skip malformed lines but count them)
- Fingerprint: strip numbers, ids, hex, timestamps and quoted values, keep the shape; hash it
- Group with a dict of counters plus first/last timestamp and one example; memory stays bounded by distinct fingerprints
- Top-k with a heap; time buckets for rate changes; deterministic output order

- **Cards:** `test-release:tr-triage-signatures-compute` `code-core:cc-input-lp-optional-trailing-field` `code-core:cc-verification-edge-duplicate-and-out-of-order`
- **Status reason:** Signature computation, input-protocol and edge-case cards cover the parts.
- **Evidence:** JD D1; inference

#### P7 · Live coding: parse and validate structured model output into typed objects, and retry with the validation error as feedback.

**W4 · covered** · requires F3, P2

A strong answer contains:
- Parse at the boundary into a frozen dataclass or pydantic model; reject unknown or out-of-range fields
- On failure, build a short error message listing the field and the rule, append it to the conversation, retry up to a small limit
- Never let an unvalidated dict flow into business logic

- **Cards:** `python:craft-validated-construction-5-parse-dont-validate` `python:craft-validated-construction-1-validate-in-post-init`
- **Status reason:** Two cards on parse-don't-validate and construction-time validation; the retry-with-feedback step is in F3 and T6.
- **Evidence:** inference

#### P8 · Live coding: test an agent loop with no network, no sleeping and deterministic randomness.

**W4 · covered** · requires T3

A strong answer contains:
- Inject the model client, clock and random source; do not patch globals
- Scripted fake model: a list of responses (including tool-call turns) consumed in order; Mock side_effect with a sequence does the same
- Assert on the tool calls made and the final transcript; one test per failure branch (unknown tool, bad args, step limit)
- Keep a small number of real-model smoke tests outside CI

- **Cards:** `python:craft-seams-for-testing-4-inject-not-patch` `python:test-mock-side-effect-vs-return-value` `python:test-mock-assert-called-once-vs-any-call` `low-level-design:ai-agent-loop-stop-and-transcript`
- **Status reason:** Seam-injection and mock cards cover the technique.
- **Evidence:** inference

#### P9 · Live coding: run tasks with dependencies in parallel (a tool or step DAG), detecting cycles.

**W3 · covered** · requires P1

A strong answer contains:
- Kahn's algorithm with in-degrees to get ready tasks; run ready tasks concurrently up to a limit; when a task finishes decrement dependants
- Report a concrete cycle, not just 'cycle exists'; on a failure cancel only dependants
- Keep the scheduler a pure function over state so it can be tested without threads

- **Cards:** `python:craft-dependency-graph-cycle-detection-1-kahn-and-the-concrete-cycle` `python:craft-dependency-graph-cycle-detection-5-across-problems-and-scales` `code-core:cc-algorithms-topological-longest-path`
- **Status reason:** Three cards.
- **Evidence:** inference

#### P10 · Live coding: keep a message list within a token budget.

**W3 · missing** · requires C1

A strong answer contains:
- Count tokens with the model's tokenizer or a safe overestimate; reserve room for the output and tool definitions
- Pin the system prompt and the task goal; drop or summarise oldest tool results first, keep the latest turns whole
- Never split a tool call from its result; keep message pairs consistent or the API rejects the request
- Property test: output never exceeds the budget and always starts with the pinned messages

- **Cards:** none
- **Status reason:** No card on message-window trimming.
- **Home:** `python:craft.patterns`
- **Evidence:** inference

#### P11 · Model a run's lifecycle as a state machine: queued, running, waiting for approval, succeeded, failed, cancelled.

**W3 · covered** · requires D5

A strong answer contains:
- Transition table as data: which event moves which state to which; illegal transitions raise
- Terminal states are final; cancel is allowed from any non-terminal state
- Persist state with a version to reject stale updates (generation token)

- **Cards:** `low-level-design:hi-c-lld-patterns-n10-state-machine` `python:craft-transition-table-state-machine-3-three-encodings`
- **Status reason:** State-machine and transition-table cards.
- **Evidence:** inference

#### P12 · Live coding: count hits per key over time and return the total in a window; then a rate limiter. Say what happens at the window boundary.

**W5 · covered** · requires P1

A strong answer contains:
- Clarify first: what is a hit, what is a window, are timestamps ordered, one key or many, memory limit
- Structures: deque of timestamps per key (exact, memory grows with traffic), fixed buckets per second (bounded, approximate at edges), token bucket with lazy refill (no background thread); evict idle keys
- Fixed window lets up to 2N through across a boundary; sliding window or token bucket does not
- Inject the clock so tests do not sleep; discuss concurrent callers (lock or atomic counter) and complexity per call
- Build the second function on the first without a rewrite: this is the one coding prompt reported for Vercel (CATALOG V1, snippet-level evidence)

- **Cards:** `low-level-design:problems-rate-limiter-token-bucket-lazy-refill` `low-level-design:amz-rate-limiter-token-bucket-code` `low-level-design:problems-rate-limiter-fixed-window-boundary-burst` `low-level-design:problems-rate-limiter-used-is-the-seam` `code-core:cc-chrono-windows-denied-not-recorded` `low-level-design:lcp-rate-limiter-state-and-invariant`
- **Status reason:** Five cards cover algorithms, boundary burst and the seam; reported prompt at Vercel.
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
- **Status reason:** Four cards cover bounded containers, single flight, backpressure and semaphore plus retry.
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
- **Status reason:** Chi's scope: TypeScript syntax not drilled; no cards.
- **Home:** `vercel:ai-sdk.reading-typescript`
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
- **Status reason:** Chi's scope: low weight.
- **Home:** `vercel:ai-sdk.reading-typescript`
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
- **Status reason:** Vercel-only knowledge; no card.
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

- **Cards:** none
- **Status reason:** Vercel-only knowledge.
- **Home:** `vercel:platform.sandbox`
- **Evidence:** sbx, sbx-concepts, sbx-sec (read 2026-12-15)

#### V3 · What do you know about Vercel Workflows and the Workflow SDK?

**W5 · missing** · requires D2, D5, D6

A strong answer contains:
- Open-source Workflow SDK ('use workflow' and 'use step' directives); Vercel Workflows is the managed service: Functions run code, Queues dispatch steps, managed persistence stores the event log
- Four primitives: workflow, step, sleep (no compute while waiting), hook (wait for external event or webhook)
- Python support in beta (vercel-workflow package) with @wf.workflow and @wf.step decorators; also adapters to run elsewhere (Postgres World) and a local world for development
- Limits and behaviour in D3, D6, D7; each run is pinned to one region and one deployment by default; usage billed on events, data written and data retained
- WorkflowAgent (AI SDK) runs the agent loop inside a workflow so model and tool calls are steps

- **Cards:** none
- **Status reason:** Vercel-only knowledge.
- **Home:** `vercel:platform.workflows`
- **Note:** Python beta matters for Chi.
- **Evidence:** wf, wf-con (read 2026-12-15)

#### V4 · How does the AI SDK's agent loop terminate, and what can you change between steps?

**W4 · missing** · requires T3, T8

A strong answer contains:
- Loop ends when the model returns something other than tool calls, a called tool has no execute function, a tool call needs approval, or a stop condition fires
- stopWhen: step-count (ToolLoopAgent default 20, with a warning if it cuts off), named tool called, or custom function over steps (token or cost sums); generateText and streamText stop after one step unless set
- prepareStep runs before each step and may change model, active tools, tool choice, messages (pruning) or reasoning for that step only
- stoppedBy reports why (model, stop-condition, tool-without-execute, approval); a 'done' tool without execute plus required tool choice forces a clean exit
- runtimeContext (shared server state) and per-tool toolsContext (credentials, scopes) keep secrets out of the prompt

- **Cards:** none
- **Status reason:** Vercel-only knowledge; maps onto T3, T8.
- **Home:** `vercel:ai-sdk.agent-loop`
- **Evidence:** aisdk-loop, aisdk-agents (read 2026-12-15)

#### V5 · What is eve, and how does it relate to the Vercel Agent?

**W3 · missing** · requires V3, T11, C4

A strong answer contains:
- Open-source framework for agents defined as files in an agent/ directory: instructions.md, tools/*.ts (zod input, optional needsApproval), skills/*.md (loaded when the topic comes up), subagents/, channels/ (HTTP, Slack, Discord, Teams, GitHub, Linear), schedules/ (cron), connections/ (MCP or OpenAPI with brokered auth)
- Runtime: each session is a workflow (durable, approvals pause without compute), sandbox per agent (Vercel Sandbox in production), OpenTelemetry spans, defineEval scripts run locally, on a deployment or in CI
- Vercel built its own 'super agent' with it; whether the Vercel Agent team uses eve internally is not stated in anything read
- Use as a reference design for the unified agent: skills, subagents, channels and approvals are the same concepts as the job posting

- **Cards:** none
- **Status reason:** Vercel-only knowledge.
- **Home:** `vercel:agent.eve`
- **Evidence:** blog-eve (read 2026-12-15); wf FAQ

#### V6 · What can an agent read from Vercel's observability, and how?

**W4 · missing** · requires I4, C2

A strong answer contains:
- Data: runtime and request logs, function invocations, CDN requests, external API requests, middleware, AI Gateway requests, build diagnostics, ISR, queues, custom metrics; most metrics, longer retention and latency breakdown need Observability Plus
- Agent-friendly access: CLI commands return JSON (vercel logs requests --query 'httpStatus:500' --json, vercel curl --trace, vercel metrics schema, vercel alerts, vercel monitors); docs and knowledge-base search from the terminal; an Observability MCP exists at project level
- Event accounting: one request can create several events (CDN, middleware, function, external API, gateway) counted per team
- Retention periods and rate limits for programmatic access were not found on the pages read

- **Cards:** none
- **Status reason:** Vercel-only knowledge.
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

- **Cards:** none
- **Status reason:** No end-to-end design card; ingredients are in the leaves listed under requires.
- **Home:** `ml-system-design:genai.chat-assistant`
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

- **Cards:** `system-design:hi-qb-github-cicd-workflow` `system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout`
- **Status reason:** CI platform and webhook-delivery designs share infrastructure with the bot; the review-specific design is missing.
- **Home:** `ml-system-design:genai.chat-assistant`
- **Evidence:** agent-pr; JD About

#### Y3 · Design a sandbox service that runs untrusted code for thousands of customers' agents.

**W5 · thin** · requires S2, S3, S4, S5, S6, S7

A strong answer contains:
- Control plane (API, auth, quotas, scheduling, metering) and host fleet running microVMs; image and snapshot store; warm pool to cut start time
- Per-sandbox network namespace, egress proxy enforcing policy, credential brokering, lifecycle webhooks
- Lifecycle: create, run, stop, snapshot, resume, expire; timeouts; garbage collection; idempotent APIs
- Capacity: allocation-rate limits that ramp, per-tenant concurrency, fair scheduling, bin-packing; failure of a host drains and reschedules
- Observability and billing: CPU and memory per sandbox, active CPU metering, abuse detection

- **Cards:** `system-design:hi-pt-coding-contest-platform-4-sandbox` `system-design:hi-qb-coding-contest-platform` `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`
- **Status reason:** Judge-sandbox design exists for a contest platform; microVM fleet, snapshots, egress control and metering are not covered.
- **Home:** `ml-system-design:llm-platform`
- **Note:** JD B4.
- **Evidence:** sbx (2026-12-15)

#### Y4 · Design a durable workflow engine for long-running agents.

**W4 · covered** · requires D2, D3, D5, D6, D7

A strong answer contains:
- Start API writes a run record and enqueues; workers execute workflow code deterministically and dispatch each step through a queue; results append to an event log
- Resume by replay; timers and hooks as persisted waits; at-least-once steps with idempotency
- Pin runs to a code version and a region; handle history growth; cancellation
- Observability per run; retention and encryption of recorded data; access controls on run data

- **Cards:** `system-design:hi-sd-temporal-6-architecture` `system-design:hi-c-sd-temporal-b02-history-limit` `system-design:hi-c-sd-temporal-x06-bottleneck` `system-design:hi-c-sd-multi-step-processes-n09-temporal-deployment`
- **Status reason:** Temporal architecture, history limits and bottleneck cards teach the design.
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
- **Status reason:** No card; eve's channel design is a reference.
- **Home:** `ml-system-design:genai.chat-assistant`
- **Note:** JD About.
- **Evidence:** JD About; blog-eve

#### Y6 · The agent must pick up new skills at runtime without a redeploy and load each only where needed. Design the infrastructure.

**W5 · missing** · requires C4, C5, C3, G2, E7, Y5

A strong answer contains:
- Store: skills as versioned, immutable artifacts (SKILL.md plus files) in object storage or a database, published through a pipeline that validates format, size limits and tests
- Index: name, description, scope tags (surface, product area, team entitlements) always cheap to load; body loaded on activation by a load_skill tool or by deterministic rules when the task type is known
- Scope: per session, per subagent, per surface; granting a skill may grant tools, which go through the same permission checks
- Reliability: activation is the weak point (Vercel's own eval: skills not invoked in 56% of default runs), so combine descriptive routing, explicit triggers and an always-on index for critical knowledge
- Cache: skills added mid-run change the prefix; append at the end or fix the set per run to keep caching
- Safety and governance: review and signing, treat skill text as untrusted when third party, kill switch, per-skill evals and canary rollout, trace which skills influenced each answer
- Everything here is design reasoning from the job posting's one line; no Vercel source describes their implementation

- **Cards:** none
- **Status reason:** Missing end to end; relevant ideas are in C4, C5, G2 and E7.
- **Home:** `vercel:agent.skills-runtime`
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

- **Cards:** `ml-system-design:msd-llm-platform-eval-platform-overview` `ml-system-design:msd-llm-platform-eval-platform-scoring-compare` `ml-system-design:msd-llm-platform-eval-platform-testing`
- **Status reason:** Cards design a model-evaluation platform; trial isolation, agent graders and trace storage for agents are not discussed.
- **Home:** `ml-system-design:llm-platform.eval-platform`
- **Evidence:** blog-evals (2026-12-15)

#### Y8 · Design an LLM gateway with routing, fallback, budgets and observability.

**W3 · covered** · requires O4

A strong answer contains:
- Unified API, auth and tenancy; endpoint selection by capability, health and cost; retries and fallbacks with classification
- Budgets and rate limits per key, team and project; reject when exceeded; streaming pass-through with cancellation
- Logs and metrics per attempt with attribution

- **Cards:** `ml-system-design:msd-llm-platform-gateway-routing-overview` `ml-system-design:msd-llm-platform-gateway-routing-endpoint-picker` `ai-eng:aie-gateway-fallback-design` `ai-eng:aie-gateway-responsibilities` `low-level-design:lcp-rate-limiter-contract-rules` `low-level-design:lcp-rate-limiter-reflection-multi-instance`
- **Status reason:** Four cards.
- **Evidence:** gw (2026-12-15)

#### Y9 · Design a support agent that resolves most customer issues without a human.

**W4 · thin** · requires R5, Q3, G4

A strong answer contains:
- Intake from chat or email; classify intent and risk; retrieve from docs, past tickets and the customer's own project data through scoped tools
- Answer with citations or take a bounded action; confidence and policy gates decide to resolve or escalate with a summary
- Learning loop: corrections and re-opened tickets to evals and docs
- Metrics: resolution without human, wrong-answer rate, escalation quality, cost per resolution

- **Cards:** `ml-system-design:msd-genai-chat-assistant-safety` `ml-system-design:msd-genai-rag-hybrid-rerank`
- **Status reason:** Chat-assistant safety and RAG cards cover parts; the support workflow and policy gates are not covered.
- **Home:** `ml-system-design:genai.chat-assistant`
- **Note:** JD About.
- **Evidence:** JD About

#### Y10 · Design the tool and skill set that teaches the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS.

**W5 · missing** · requires T5, T10, C4, V6, B1, N4, G3

A strong answer contains:
- Read tools first: list and inspect deployments, build logs, runtime logs and request logs with filters, metrics queries, domain and DNS records, project settings and environment variable names without values, recent changes
- Typed tools for risky or structured operations; a thin command-line tool (Vercel CLI with JSON output) for exploration; docs and knowledge-base search as retrieval
- Skills as procedures: diagnose a 500, fix a failing build, check a domain misconfiguration, explain a cost spike; each loaded when the task type matches
- Writes (redeploy, env change, rollback) behind plan approval; mapping to the user's own permissions
- Evaluate each skill with replayed cases; keep tool outputs bounded; version tool schemas
- Reasoned from the job posting; no source describes the team's actual tool list

- **Cards:** none
- **Status reason:** No card; depends on Vercel-specific knowledge (V6, B1, N4) plus tool design.
- **Home:** `vercel:agent.skills-runtime`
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

- **Cards:** `ai-literacy:ail-agents-coding-agents-challenge` `ai-literacy:ail-agents-coding-agents-harness-loop` `ai-dev:aid-four-forms`
- **Status reason:** Cards cover the harness of a coding agent and the unattended CI-fix bot; the cloud-agent platform design (persistent sandbox per task, long-run context, checkpointing, multi-surface intake) is not covered.
- **Home:** `ml-system-design:genai.chat-assistant`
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

- **Cards:** `system-design:hi-qb-github-cicd-workflow` `test-release:tr-ci-build-systems-incremental-wrong` `test-release:tr-ci-pipeline-design-stages`
- **Status reason:** CI platform design and build-system cards cover most; deployment aliasing and log streaming at scale are thin. Reported only by SEO guides (CATALOG V4).
- **Home:** `system-design:qb.sd.github-cicd-workflow`
- **Evidence:** CATALOG V4 (SEO only, low); builds, deploy (2026-12-15)

### H · Behavioural (low weight)

#### H1 · Tell me about a time you moved into a new technology or domain and did well.

**W3 · covered** · requires nothing

A strong answer contains:
- Pick the AI move: from payments backend to LLM apps (AikiCard on Next.js and Vercel; trellis as a Python CLI plus pipeline and a TypeScript site)
- Show the learning method: build to learn, read primary sources, ship something measurable, get feedback
- Quantify the result and what you would do differently
- JD frames this as the main hiring criterion: 'we hire for how quickly you learn'

- **Cards:** `narrative:nr-amz-lp05` `narrative:nr-amz-r3-full` `career:car-learning-vs-earning`
- **Status reason:** Learn-and-be-curious and the Aiki story cards exist.
- **Note:** Behavioural is not a focus (Chi).
- **Evidence:** JD R2

#### H2 · What is the difference between a demo and an agent that works reliably in production? Give an example.

**W3 · thin** · requires T8, E3

A strong answer contains:
- Demo: happy path, one run, hand-picked input; production: long tail, concurrency, cost, abuse, partial failure
- Evidence of reliability: eval suite on real traces, pass^k, budgets, approvals, monitoring, rollbacks
- Own example: tie to a payments system that had to be correct under retries (idempotency, reconciliation) and to your own AI product's evals if you have any

- **Cards:** `ai-literacy:ail-agents-reliability-challenge` `narrative:nr-amz-lp02`
- **Status reason:** Reliability challenge exists; a personal example with numbers has to be prepared in narrative.
- **Home:** `narrative:bank.why-here`
- **Note:** JD B1.
- **Evidence:** JD B1

#### H3 · Why Vercel, why agents, and what do you want to own on this team?

**W2 · thin** · requires nothing

A strong answer contains:
- Tie to the work: deploy-time context is a rare advantage for an agent (logs, builds, runtime), and the problem mixes infra, product and AI
- Be specific about a part you would own first (investigation quality, review precision, durable runtime)
- Ask questions that show you read the product docs (what evidence does the investigation cite, how are skills versioned)

- **Cards:** `career:car-green-red-flags`
- **Status reason:** One card on questions to ask; the answer must be written for this company.
- **Home:** `narrative:bank.why-here`
- **Evidence:** inference

#### H4 · How do you operate at senior or staff scope: ambiguity, ownership, influence?

**W2 · covered** · requires nothing

A strong answer contains:
- Define the problem before the solution; own outcomes end to end including on-call
- Posting pay band is labelled 'Staff level IC and above' for San Francisco; level is not being raised with the recruiter (Chi), but expect a staff-flavoured bar
- Use stories with decisions and numbers that survive follow-ups

- **Cards:** `career:car-senior-to-staff-decide` `narrative:nr-amz-lp02` `narrative:nr-amz-s1-relp`
- **Status reason:** Staff-scope principle and ownership stories exist.
- **Evidence:** JD pay note (read 2026-12-15)

## 5 · Proposed new nodes

`vercel` domain nodes (Vercel-only knowledge; not yet in a skeleton):

| Node | Leaves |
|---|---|
| `vercel:agent.eve` | V5 |
| `vercel:agent.product` | V1 |
| `vercel:agent.skills-runtime` | Y6, Y10 |
| `vercel:ai-sdk.agent-loop` | V4 |
| `vercel:ai-sdk.reading-typescript` | TS1, TS2 |
| `vercel:platform.deployments` | B1, B2 |
| `vercel:platform.fluid-compute` | N2 |
| `vercel:platform.observability` | V6 |
| `vercel:platform.sandbox` | V2 |
| `vercel:platform.workflows` | V3 |

Homes in existing domains, counted by node (where new cards for thin and missing leaves go):

| Node | Leaves |
|---|---|
| `ai-dev:t02.small-commits` | K5 |
| `ai-dev:t03.mcp-cli` | U5 |
| `ai-dev:t03.skills-slash-commands` | C4, C5 |
| `ai-dev:t04.end-to-end-verification` | K4 |
| `ai-dev:t04.reviewer-session` | K1 |
| `ai-dev:t04.small-diff-review` | K2 |
| `ai-eng:t03.agentic-retrieval-graphrag` | R3 |
| `ai-eng:t03.rag-pipeline-ingestion-chunking-indexing-retriev` | R4 |
| `ai-eng:t04.agent-loop-stop-condition-max-steps-budget` | T4 |
| `ai-eng:t04.agent-sandbox-execution-environment` | S2, S3, S4, S5, S6, S8 |
| `ai-eng:t04.context-engineering` | C2 |
| `ai-eng:t04.durable-execution-checkpoint` | D6 |
| `ai-eng:t04.human-in-the-loop-approval-escalation` | T12, G4 |
| `ai-eng:t04.mcp` | M3 |
| `ai-eng:t04.tool-design-agent-computer-interface` | T10 |
| `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec` | E4, E5 |
| `ai-eng:t05.regression-tests-ci-gate` | E8 |
| `ai-eng:t06.excessive-agency-least-privilege` | G3 |
| `ai-eng:t08.quality-metrics-business-metrics` | Q3 |
| `ai-eng:t09.defensive-ux` | U2, U3, Q1, Q4 |
| `ai-eng:t11.multi-tenant-quota-budget-cost-attribution` | S7 |
| `ai-eng:t11.orchestration-pipelines-queue-workflow-engine-as` | U4 |
| `cdn-content:foundations` | I8 |
| `cdn-content:runtimes` | I5, N5 |
| `cdn-content:security-cost.abuse` | I10 |
| `code-core:input.structured` | P4 |
| `ml-system-design:genai.chat-assistant` | R5, U1, U6, Y1, Y2, Y5, Y9, Y11 |
| `ml-system-design:llm-platform` | Y3 |
| `ml-system-design:llm-platform.eval-platform` | Y7 |
| `narrative:bank.why-here` | H2, H3 |
| `narrative:round.formats` | Q6 |
| `python:asyncio.streams-protocols` | P3 |
| `python:craft.patterns` | P10 |
| `sr-craft:t03.prioritization-frameworks` | Q5 |
| `sr-craft:t04` | I1, I9 |
| `system-design:more.api-grpc-webhook` | K3 |
| `system-design:qb.sd.github-cicd-workflow` | Y12 |
| `test-release:triage.bisect` | I2 |
| `test-release:triage.classification` | I6 |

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
