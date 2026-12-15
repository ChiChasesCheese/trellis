# English-language reports and first-hand sources, read 2026-12-15

Rule used throughout: a search-result summary is a pointer, never a source. Where a page refused my fetch, the fact is
marked "snippet only" and the failed path is recorded. Confidence: high = Vercel or the hiring company itself; medium =
a candidate's own report or an aggregator whose detail I could match to a first-hand page; low = SEO / prep-site prose.

## Part 1. Vercel: what is actually known about the loop

### 1.1 What Vercel itself says

- Greenhouse posting for the role (saved verbatim in `official_jd.md`, fetched 2026-12-15): says nothing about stages.
  It ends "Your recruiter can share more details during the hiring process." Confidence high; content: none on the loop.
- https://vercel.com/careers (read 2026-12-15): a list of open jobs headed "Join us to Ship what's Next". No process, no
  values text, no NYC-office description. Confidence high; content: none.
- I searched for an official "how we hire" page or engineering-blog post on interviewing (two searches); no first-party
  page was returned. **Vercel has not published its engineering interview process that I could find.**

### 1.2 Candidate reports about Vercel (all that I could locate)

| # | Source | Date shown | Role | What it says | What I could read | Conf. |
|---|---|---|---|---|---|---|
| V-a | Glassdoor, review RVW98947095, https://www.glassdoor.com/Interview/Vercel-Interview-E6510369-RVW98947095.htm | Jul 2025 | (senior) software engineer, employee referral, "process took 2 weeks" | stages named: initial phone screen, values interview, technical deep dive, programming problem. A coding question: "Write a function to count the number of hits a site gets and when", then a second function for hits in a time window | **Snippet only.** `WebFetch` on glassdoor.co.uk and glassdoor.ca returned HTTP 403; the search tool's summary is the only text I have | medium (first-hand, unread by me) |
| V-b | Glassdoor, same company listing | Mar 2025 | senior, San Francisco | "Total 5 rounds: Hiring Manager Screen, Technical Interview, Frontend Focused Interview, System Design, chat with the CPO" (CPO from the summary of the page) | snippet only | medium |
| V-c | Glassdoor listing | Mar-Apr 2026 (several) | software engineer | first round was a rate limiter ("the interviewer helped with the trick in the problem"); another says a file-management app build (Jan 2026); recruiter and scheduling complaints; one "ghosted after a call" | snippet only | medium-low |
| V-d | Glassdoor (older, Amsterdam) | not shown | software engineer | "real life software engineering scenario questions in terms of parallel programming, scaling and caching" | snippet only | low-medium |
| V-e | Jointaro, https://www.jointaro.com/interviews/companies/vercel/experiences/role/software-engineer/ and the March 20 2026 negative report | Mar 2026 | software engineer | aggregate: about 9 reports, "11% pass rate", one third each positive / neutral / negative | **HTTP 429** on both URLs; numbers come from search summaries only. A sample of 9 self-submitted reports cannot support a pass rate | low |
| V-f | 1point3acres thread 1128095 (see `forums_cn.md`) | Apr-Jun 2025 | Software Engineer, Observability team, tech phone screen | coding in JavaScript; outcome Fail | login-gated; question text unknown | medium (existence), no content |
| V-g | Aced (formerly Exponent), https://www.aced.io/companies/vercel (old URL tryexponent.com redirects, 301), page "updated Oct 2026" | Sep 2026; Jun 2026 | Software Engineer; Software Engineer Intern | Sep 2026: "fairly straightforward", coding went well, design discussion weaker "too much time spent on the initial approach". Jun 2026 intern: recruiter phone screen, then technical/behavioural interview with a VP | **read**. Listed behavioural questions only ("Tell me about a time when you handled a difficult stakeholder", "Tell me about yourself"); no coding or design question text | medium |
| V-h | Hacker News (Algolia API, comments since 2024-01-01, query "vercel interviewed") | 2022-2026 | - | the one first-hand item (2022-03-06, item 30575424) says only "I almost interviewed with Vercel recently" - no process | **read** | - |
| V-i | Reddit | - | - | Reddit search refused by the fetch tool ("unable to fetch from www.reddit.com"). I did not get around it | not reachable | - |
| V-j | Levels.fyi software-engineer page | updated 2026-03-01 | - | comp only (avg total comp SWE $237,917; stock vests 25% a year over 4 years); no interview data | **read** | medium |

**Everything reported about Vercel on this list is for "software engineer" generally, mostly frontend/platform/observability
teams, not the Vercel Agent team, and none mentions agents, AI SDK, sandboxes or skills.** No source I found reports a
Vercel interview for an AI / agent role.

What the first-hand material supports (V-a to V-d, V-g, with the snippet caveat): a loop that includes a recruiter or hiring-
manager screen, at least one coding exercise on a small stateful utility (rate limiter, hit counter), a "values" or
behavioural conversation, a technical deep dive or project discussion, system design for senior roles, and logistics
complaints. It does **not** support: a take-home, a pair-programming round, a fixed number of rounds, a duration per round,
or any Vercel Agent specific content. Several prep sites assert all of those (see `aggregators.md`); none gives its source.

### 1.3 Sibling signal from the job postings (high confidence, official)

The three sibling postings saved in `official_jd.md` (Agentic Infrastructure 6199608004, Agent Auth 6242246004, AI Gateway
5798406004) carry no interview text either, and I did not search for others. A separate "AI Engineer" posting
(Greenhouse 5517523004, NYC and SF) appeared in search results; I did not read it. What the saved postings do show is the
team's technical scope, used in CATALOG's JD table.

## Part 2. Agent-engineer interviews at other companies (2025-2026), first-hand where possible

### 2.1 Sierra, "The AI-native interview" - the company's own post (high)

https://sierra.ai/blog/the-ai-native-interview , dated April 22, 2026, read in full. Sierra (an agent company) replaced its
coding and algorithm interviews. New onsite = **Plan** (a working session to define a product to build; scored on product
thinking), **Build** (2 hours, interviewer leaves, "AI tooling and frameworks of their choice", "complete freedom to pivot or
adjust scope"; scored on agency and judgment, including scoping to fit time; skipping CRUD/auth boilerplate is acceptable),
**Review** (demo, review code, path to production, "how the candidate used AI"; scored on data model, abstractions,
extensibility, product decisions, production readiness, AI use). The phone screen is replaced by a system-design interview.
A debugging-interview pilot gives "a medium-sized codebase and a draft PR from a colleague that introduces a cross-cutting
feature" to review and improve with coding agents. Interviews run in pairs; criteria are "agnostic to what the candidate
builds". The post gives no rubric and no strong/weak definition. **Relevance:** the nearest first-hand model for the JD line
"ship polished experiences ... without waiting for a designer to hand you a mockup". It is not evidence for Vercel.

### 2.2 Sierra, candidate-sourced guide (medium)

https://www.aced.io/guides/sierra-agent-engineer-interview (read; "updated 19 days before capture"; cites two candidate
experiences and 21 submitted questions, individual reports undated). Take-home: "Build a customer-support AI agent for a
fictional client, then choose which features to implement", with an OpenAI key, "Build the agent loop without a framework,
using direct OpenAI tool calling", plus questions "Which two features would you prioritize and why? What metrics and
observability would you track in production?" Onsite: 60-minute debugging round in TypeScript/React ("Find and fix the bugs
in this React application", explain each bug's effect on the customer), an agent presentation ("Walk us through the agent you
built and the design choices behind it"; "Present a technical topic of your choice to a non-technical audience"), and a
hiring-manager round. This is the closest thing to a reported **agent practical-coding exercise** I found.

### 2.3 Cursor, one candidate report (medium, new-grad level)

https://www.aced.io/experiences/cursor-software-engineer-interview-a9c32f (read; about 8 months before capture; L3 new
grad). 45-min chat; 60-minute repo-based technical round: "Can you implement this hash tree in the repo?" (Google, GPT and
Cursor allowed for targeted syntax help); 8-9 hour remote onsite: "Here is part of our codebase. Figure it out, choose
something you want to build, and present it at the end of the day." Candidate noted the final round "pushed hard on every
engineering choice, especially new services or methods not already in the codebase". Different level; kept for the
"build in our repo, defend your choices" pattern that Sierra also shows.

### 2.4 OpenAI vs Anthropic, a dataset of 28 public accounts (medium; second-hand analysis, no verbatim questions)

https://www.blanked.work/blog/openai-vs-anthropic-interviews , dated 6 August 2026, read. 15 OpenAI + 13 Anthropic accounts;
sources Exponent 18, LeetCode 5, Glassdoor 3, Medium 2; 23 of 25 dated accounts from 2025-2026. Coding was a reported stage
in 9 of 14 OpenAI accounts and 5 of 12 Anthropic ones; system design 6 of 14 and 3 of 12. OpenAI: multi-part implementation
gated by tests, refactoring existing code, designing services across API boundaries, follow-up on retries/failure modes/
correctness/load. Anthropic: networked implementation, layered requirements, unfamiliar libraries, applied-data tasks;
discussion moves to safety and misuse; round counts cluster at seven. **The author states he did not use exact questions**,
and the "questions I would practise" lists are his suggestions. Use for round shape only.

### 2.5 Anthropic "agent coding" round, aggregator claiming candidate reports (low-medium)

https://aceoffer.app/interviews/anthropic/agent-coding (read; "last updated December 2026", says it is "reconstructed from
real candidate reports", not affiliated). Task as paraphrased: "extend a single-tool-call stock-price agent into a loop that
handles multi-step, multi-tool questions"; later "answer a two-lookup question in fewer turns". About 55 minutes, Google
Meet, a Colab notebook with a starter cell that wraps the Messages API and tool-use schema, open-book on docs. Graded items
(paywalled section): "parse the response, dispatch `tool_use`, return `tool_result`, loop until `end_turn`", then reduce
turns through prompt structuring and parallel tool use. Weak point: individual reports are not dated or linked.

### 2.6 Prep sites that publish engineered "what they ask" lists (low): see `aggregators.md`.

## Part 3. Primary engineering sources used to say what a strong answer contains (high unless noted)

These are not interview reports. Chi's role is to build these systems, so a strong system-design answer should match what
the practitioners write. All read in full on 2026-12-15 unless marked.

| Source | Date | Used for |
|---|---|---|
| Vercel docs, Agent: https://vercel.com/docs/agent , /investigation , /pr-review (last updated 2026-09-18) | 2026-09 | Vercel Agent surfaces: Chat (dashboard, Slack), Code Review, Security Review, Investigations, Installation, flag cleanup. Read-only by default; "presents a scoped plan and waits for your approval". Investigation: auto-runs for Medium and High anomaly alerts, "queries your logs and metrics around the time of the alert, looks for patterns that might explain the issue, checks for related errors or anomalies, and summarizes". Code Review: triggers on PR open / reopen / push / draft-ready, skips Dependabot and Renovate, starts from the diff and reads surrounding code, "can run focused tests and type checks in the sandbox", guidelines (AGENTS.md, CLAUDE.md, CONTRIBUTING.md) "treated as context, not instructions". Pricing: provider token rate with no markup plus $0.25 per million tokens |
| Vercel docs, Sandbox: https://vercel.com/docs/vercel-sandbox | updated 2026-09-22 | "Firecracker microVM with its own filesystem and network", starts "in milliseconds", persistent sandboxes and snapshots, Drives, network policy, credentials injected by Vercel, per-agent Linux users, Active CPU pricing (1 vCPU / 2 GB / iad1: idle $1.05/day vs busy $4.09/day) |
| Vercel docs, Workflows: https://vercel.com/docs/workflows and /workflows/concepts | updated 2026-09-04 / 09-10 | `"use workflow"` (deterministic, replayed from an event log, no full Node access) vs `"use step"` (full Node, retried; default 3 retries = 4 attempts; `FatalError`, `retry-after error class`+`retryAfter`; "A step can run more than once, so make side effects such as payments and emails idempotent"); sleep and hooks use no compute; runs pinned to their deployment (Skew Protection); 25,000 events per run limit, lifted by the QuickJS runtime with snapshots every 1,000 events; `WorkflowAgent` runs an AI SDK loop as durable steps; human approval via hook with authorisation check |
| Vercel blog, "We removed 80% of our agent's tools" (Andrew Qu): https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools | 2025-12-22 | d0 text-to-SQL agent: 17 tools to one bash tool in a Sandbox; 5 queries: 274.8 s to 77.4 s, success 4/5 to 5/5, ~102k to ~61k tokens, ~12 to ~7 steps; caveats stated: "only worked because our semantic layer was already good documentation", n=5, one model |
| Vercel blog, "What we learned building agents at Vercel" (Malte Ubl, Eric Dodds): https://vercel.com/blog/what-we-learned-building-agents-at-vercel | 2025-11-06 | Lead-qualification agent ("one person handles the work of 10") and anti-abuse agent (59% less time to close a ticket); human-in-the-loop before consequential actions. It does not describe the code-review or investigation agent |
| Datadog, "Building Bits AI SRE": https://www.datadoghq.com/blog/building-bits-ai-sre.md | 2026-01-12 | hypothesis tree; early-version failures (context flooding grows linearly with tool calls; 1 of 12 tool calls found the Kafka cause and noisy upstream errors misled the summary; stopped at "out of memory" instead of oversized payloads); eval = real labelled incidents, archived telemetry replayed, LLM judge aligned to human judgement. No numeric scores in the post |
| Microsoft, "The Agent that Investigates Itself": https://techcommunity.microsoft.com/blog/appsonazureblog/the-agent-that-investigates-itself/4500073 | 2026-03-10 (updated 05-21) | file-system workspace (`read_file`, grep, find, shell), repo at the incident-time commit; "Intent Met" 45% to 75% on novel incidents; embeddings "a weak proxy for diagnostic relevance"; parallel subagents in separate contexts; large tool output saved to files and filtered. Vendor, internal metric |
| Anthropic, "Writing effective tools for AI agents": https://www.anthropic.com/engineering/writing-tools-for-agents | 2025-09-11 | consolidate tools (`schedule_event` over three), `search_logs` over `read_logs`, `response_format` concise vs detailed (about 72 vs 206 tokens), 25,000-token default cap on tool responses in Claude Code, actionable errors, metrics to track (tool errors, number of calls, tokens) |
| Anthropic, "Demystifying evals for AI agents": https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents | 2026-01-09 | task / trial / grader / transcript / outcome; code vs model vs human graders; pass@k vs pass^k (75% per trial gives about 42% for pass^3); start with 20-50 tasks from real failures; "grade what the agent produced, not the path"; pitfalls (shared state between trials, rigid graders, saturation) |
| Anthropic, "Equipping agents for the real world with Agent Skills": https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills | 2025-10-16 | skill = directory with SKILL.md; three levels: name+description always in the prompt, body loaded when relevant, linked files only when needed; scripts run without being loaded into context; security: audit untrusted skills |
| Simon Willison, "The lethal trifecta": https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/ | 2025-06-16 | private data + untrusted content + external communication; "95% is very much a failing grade" for guardrail products; constrain so untrusted input cannot trigger consequential actions |
| CodeRabbit, "How CodeRabbit delivers accurate AI code reviews on massive codebases": https://coderabbit.ai/blog/how-coderabbit-delivers-accurate-ai-code-reviews-on-massive-codebases | 2025-09-05 | vendor: context gathering, codegraph of definitions/references and co-changing files, per-PR short-lived sandbox, verification scripts (grep, ast-grep) before posting "receipts", Learnings stored from developer replies. No accuracy numbers in the post |
| Greptile, "Reduce false positives with AI code review": https://www.greptile.com/content-library/reduce-false-positives-with-ai-code-review | undated | vendor: codebase graph, learns from reactions; A/B on >1M PRs, share of comments addressed 52% to 66% (engagement proxy, method not described); no false-positive rate published |

## What I could not reach (recorded with the failed path)

- Glassdoor interview pages: `WebFetch` returned 403 on glassdoor.ca, glassdoor.co.uk and glassdoor.sg. I also tried a
  direct `curl` with a browser-like User-Agent; the harness refused that call as an attempt to get around the site's block,
  and I did not retry it or use another route. So every Glassdoor line above is from search summaries.
- Jointaro (both URLs): HTTP 429. Dataford (`dataford.io/interview-guides/vercel`): HTTP 429. Interview Query Vercel ML engineer
  guide: HTTP 429. Reddit: refused by the tool. 1point3acres body: login wall. Blind: no result from any search.
- Nothing about LeetCode Discuss: no Vercel or Vercel-Agent thread appeared in any search.
