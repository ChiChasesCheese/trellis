# Task: Vercel due diligence, phase 1 (three agents, one section each)

Chi is preparing for **Software Engineer, Vercel Agent** at Vercel (New York, hybrid). Read first:
- `research/companies/vercel/catalog/raw/official_jd.md` (the posting, verbatim, plus three sibling agent postings);
- `research/companies/vercel/CHECKPOINT.md` (Chi's scope: Python coding, practical coding + system design + product
  sense, one-week sprint);
- the repo's `AGENTS.md` and `.claude/skills/building-company-interview-kits/SKILL.md`.

Chi: backend software engineer at PayPal (Java/Python services, payments), MS CS from NYU, has built AI apps on
Next.js + Vercel (AikiCard) and this repo (trellis: a Python CLI, an Anki pipeline, a Preact/TypeScript site on
GitHub Pages). He studies in Chinese.

## The bar (Chi, 2026-12-15): real due diligence, not a finished-looking file

Chi: "绝对每个子 agent 以及你都不能为完成任务而完成，而是真的做到尽调，并且涵盖所有的内容，并且生成的叶子和框架以及
卡片都能够自包含……不能没有深度。" What that means here, checkably:

- **Read the primary source in full** before writing about it: the Vercel blog post, the docs page, the changelog
  entry, the engineer's talk or thread. A search-result snippet is never a source. If you could not read it, say so.
- **Mechanism over label.** For every product, technique or question family, write how it works, what it costs, where
  it breaks and what the alternative is. "Vercel Sandbox runs untrusted code" is a label; which isolation (microVM?
  Firecracker?), what limits, how long a session lives, how files and network are handled, what that means for an
  agent, is the content.
- **Coverage is judged against the JD, line by line.** Every duty and requirement in the Vercel Agent posting must map
  to something you wrote, or be listed as a gap with the reason. Finish with that mapping table.
- **No padding.** A row, leaf or paragraph stays only if it tells Chi something he could not get from the rest. Generic
  "AI engineer" filler that any company page would have is cut. Fewer, deeper entries beat a long thin list.
- **Say what you do not know.** Unknown stays unknown; never fill a gap with a plausible guess. Mark inferences as
  inferences, with the evidence.
- **Self-contained and ordered** (skill map and everything after it): a leaf is a question an interviewer could ask
  plus what a strong answer must contain; every term a leaf needs is taught by an earlier leaf (give `requires`) or
  defined in one line. Chi is a backend engineer, not an ML researcher.
- Budget: up to **60** web searches each (three agents share one window). Spend them on primary sources.

Rules for all three agents:
- Repo `/Users/chiserver/sessions/trellis`. Write only inside `research/companies/vercel/`, in the files your section
  names. Do not touch `vault/`, skeletons, Anki or git (no commit, no push). Do not spawn agents.
- Every fact carries a URL and the date you read it. Confidence per source: high = official page or first-hand post,
  medium = aggregator whose details match a first-hand one, low = SEO or AI-rewritten site (keep the topic, distrust
  the numbers). Never cite lodely or vervecopilot.
- GitHub before the web (`gh api -X GET search/repositories …`, `search/code …`). A failed fetch is recorded with the
  path that failed, never as "the site has nothing". Medium, LeetCode Discuss and some sites refuse fetches.
- Write as you go, so a usage-limit death leaves usable files.
- Resume rule: if your output files already exist, read them, keep what is there and continue.
- Files are in English; quote Chinese sources in Chinese. Name no private individual except people who speak for
  Vercel in public (executives, the team's public engineers and their posts).
- When done, report: what you wrote, the 5 claims you are least sure of (file + line), and what you could not reach.

## Section A · the company and the product (agent "company")

Output: `catalog/raw/company.md` (facts with sources) and `COMPANY_BRIEF.md` (one page Chi can read before the call).
Cover:
1. Business: what Vercel sells, pricing model, revenue / ARR and funding (latest round, valuation, date), headcount,
   customers named in public, the "agentic infrastructure company" positioning and when it changed.
2. Products that touch this team, each with what it does, when it launched and how it works under the hood:
   **Vercel Agent** (code review on PRs, production investigations / anomaly analysis, support agent), v0, the **AI SDK**
   (tool calling, agents, streaming, UI hooks), **AI Gateway**, **Workflow** / Workflow DevKit (durable execution,
   `"use workflow"` / steps), **Vercel Sandbox** (isolated microVMs for untrusted code), **Fluid compute**, Functions,
   Observability (logs, traces, anomaly alerts), Skills / skill injection if Vercel published anything on it, MCP
   support, Next.js. Changelog and blog posts from 2025–2026 first.
3. The Vercel Agent team: public posts and talks by its engineers or leaders about how the agent investigates
   incidents, reviews code, uses sandboxes, evals, skills. Quote the mechanisms (what tools, what loop, what they
   learned), not the marketing.
4. Competitors and context: other agents that review code or investigate incidents (CodeRabbit, Greptile, Cursor
   Bugbot, Datadog Bits AI, Resolve, Cleric, Netlify, Cloudflare agents), and what Vercel claims is different.
5. Culture and values: Vercel's stated values / operating principles, how engineers describe working there, NYC office,
   recent layoffs or reorganisations if any.
6. News of the last 12 months (launches, acquisitions, Ship conference, leadership changes).

## Section B · the interview loop and question reports (agent "reports")

Output: `catalog/raw/github_repos.md` (extend the existing table: read each repo, set confidence and how it is used),
`catalog/raw/forums_en.md`, `catalog/raw/forums_cn.md`, `catalog/raw/aggregators.md`, and `catalog/CATALOG.md`.
1. Vercel's loop for software engineers, any team, 2024–2026: stages, formats (take-home? live practical coding? pair
   programming? system design? values / culture interview? project deep dive?), length, who interviews, what is scored,
   pass rates or timelines if stated. Glassdoor, Blind, Reddit (r/cscareerquestions, r/ExperiencedDevs, r/nextjs),
   1point3acres, LeetCode Discuss, Levels.fyi, Hacker News "who's hiring" threads, the Vercel careers site and any
   official "how we hire" page. Note especially what AI / agent teams ask.
2. Agent-engineer interviews in general (2025–2026, any company): practical coding tasks (build a tool-calling loop,
   a ReAct agent, an MCP server, a retry / durable runner, a streaming parser), system design prompts (design a coding
   agent, an incident-investigation agent, an eval pipeline, a code-review bot, a sandbox service), and product-sense
   questions about AI UX. Use the GitHub banks listed in `github_repos.md` first.
3. `CATALOG.md`: one row per question family: family, round type (practical coding / system design / product sense /
   knowledge / behavioural), example prompts, #refs (independent sources), confidence, last seen, URLs. Vercel-specific
   rows first. End with a short "what the loop most likely is" paragraph and its evidence.

## Section C · the skill map (agent "skills")

Output: `SKILL_MAP.md`, modelled on `research/companies/cerebras/SKILL_MAP.md` (read it first: weights, status,
cards, home, evidence columns, summary tables).
1. 150–200 leaves for this role, weighted 1–5 by how likely it is asked × how central it is, from the JD (quote its
   words), the sibling postings and what agent-engineer interviews commonly test. Chi's scope weights: practical coding,
   system design and product sense high; behavioural low; TypeScript-specific syntax low (he codes in Python), but the
   AI SDK's concepts stay.
2. Areas to cover at least: LLM basics an agent engineer needs; tool calling and the agent loop; context engineering
   and skills / dynamic capability loading; durable execution and workflows; sandboxed code execution and multi-tenant
   isolation; MCP; RAG over code, logs and docs; evals for agents; guardrails and prompt injection; observability of
   agents; incident investigation (logs, metrics, traces, root cause); AI code review; CI/CD and build failures;
   serverless / edge / web-app runtime (Vercel-style deployments, Functions, CDN, DNS); streaming UX, generative UI and
   chat surfaces (Slack, CLI, dashboard); cost and latency; Python practical coding (async, concurrency, parsing,
   HTTP clients, retries); system design problems; product sense for AI features.
3. For each leaf, status against the vault: covered (≥2 good cards) / thin / missing, with up to 5 card ids
   (`domain:id`). Search the vault (`grep -ril` over `vault/**/cards`, skeleton titles in `skeleton/*.yaml`); the AI
   domains are `ai-eng`, `ai-literacy`, `ai-dev`, `llm-inference`, `ml-system-design`, `ai-industry`; also `sysdesign`,
   `code-core`, `bagu`, `cdn-content`, `k8s`, `python`, `low-level-design`, `test-release`.
4. **Home** for every thin or missing leaf: the existing domain node it belongs to (`domain:node.id`), following that
   domain's tree; propose a new node only when no node fits, and say under which parent. Vercel-only knowledge
   (Vercel's products, the team, the loop) goes to a `vercel:` home.
5. Summary tables (by weight and by area) computed by a script, never by hand.
