# Task: Mercor due diligence + the HM / HR / agent question banks (seven sections, one agent each)

The target role is Mercor's **Software Engineer, Applied AI - Systems** (San Francisco, on site 5 days; the posting's
body says "Senior Engineer for the Code Data Backend Systems"). The first step is a 20-minute intro call, treated as a
hiring-manager call. Today is 2026-12-18.

Read first:
- `research/companies/mercor/catalog/raw/official_jd.md`: the target posting verbatim, then 13 sibling Applied AI /
  agent postings (read 2026-12-18 from Mercor's public Ashby board).
- `research/companies/vercel/RESEARCH_TASK.md` ("The bar" and "Rules for all three agents"): the same bar and rules
  apply here, with `mercor` in place of `vercel`. In short: read the primary source in full, mechanism over label,
  no padding, unknown stays unknown, every fact carries its URL and the date read, confidence per source.

The reader is a senior backend engineer (services, data pipelines, on-call) who has built systems by orchestrating
coding agents. He studies in Chinese. He is not an ML researcher.

## What this research is for (Chi, 2026-12-18)

"mercor 尽调生成 hm 轮和 agent 相关题库，然后和 vercel 整合成一个，确保我们搞完这个后 agent 相关面试 HM、HR 轮不用再准备别的，
量可以大一点。" So the research feeds three things:
1. Mercor company cards (what the company and this team do, how, the risks, what to ask).
2. **One question bank for hiring-manager and HR rounds of agent / applied-AI engineering roles**, complete enough
   that Chi prepares nothing else for those rounds at any company (Mercor and Vercel are the first two users).
3. **One question bank of agent-related questions** (knowledge, design, judgement, practical coding), merged with the
   bank already built for Vercel (`research/companies/vercel/catalog/CATALOG.md`, `SKILL_MAP.md`).

Completeness is the test: a question family that real interviewers ask and that is missing from your file is the
failure. Depth is the second test: a family listed without real example prompts and what a strong answer must contain
is not usable.

## Rules for all agents

- Repo `/Users/chiserver/sessions/trellis`. Write only the files your section names. Do not touch `vault/`,
  skeletons, Anki or git. Do not spawn agents.
- Web: up to **60** searches. Primary sources first (company pages, engineering posts, papers, court filings, first-hand
  interview reports). A search snippet is never a source: fetch the page (`curl -sL`, or the WebFetch tool; a page that
  refuses is recorded as "could not read", with the URL). Never cite lodely or vervecopilot.
- Privacy: never put Chi's name, email or employer into a search query, a URL or any request.
- Every fact: URL + date read + confidence (high = official page or first-hand post; medium = aggregator whose
  details match a first-hand one; low = SEO or AI-rewritten page).
- Events after mid-2026 matter most (the posting says "profitable", "$750 million Series D at a $20 billion valuation",
  "five million experts", "$5 million daily"): find when each became true and what the press said.
- Write as you go. If your output file exists, read it, keep what is there and continue.
- Files are in English; quote Chinese sources in Chinese.
- When done, reply with: what you wrote, the 5 claims you are least sure of (file + line), what you could not reach.

## Section A · company (agent "company")

Output: `catalog/raw/company.md` (facts with sources) and `COMPANY_BRIEF.md` (one page Chi reads before the call).
1. Business: what Mercor sells to whom (AI labs, enterprises), how money flows (take rate on expert pay? fixed
   projects?), revenue run-rate over time, profitability, each funding round (date, size, valuation, lead), headcount,
   offices, named customers and what each buys.
2. History and pivots: AI recruiting marketplace (2023) → expert data for labs → evaluations, APEX, RL environments,
   enterprise post-training, "Enterprise Agents". Dates for each turn and what caused it (the Scale AI / Meta deal of
   mid-2025 included).
3. Founders and leadership: who runs what today (CEO, CTO, COO, heads of engineering, research, Applied AI), notable
   hires and departures.
4. Risks and controversies, each with dates, what happened, current status: lawsuits (Scale AI trade-secret suit,
   contractor / worker classification suits, any others), security incidents and data breaches (search 2026
   specifically), contractor pay disputes and project cancellations, press criticism, customer concentration.
5. Culture: stated values / operating principles, in-person 5 days, hours and pace as employees describe them
   (Glassdoor, Blind, press), compensation data for engineers (Levels.fyi, the posting ranges), equity and liquidity
   (tender offers), visa sponsorship evidence (H-1B LCA data sites).
6. News of the last 12 months, dated list.

## Section B · the team, the product it builds and the technology (agent "role")

Output: `catalog/raw/role_team.md`.
1. Read the target posting line by line and the 13 sibling postings in full. For each duty and requirement of the
   target posting: what it means concretely at Mercor, with the evidence (other postings, engineering posts, papers).
   Build the org picture the postings imply: Applied AI (Systems, Evals, Environments Platform, Frontier Engineering),
   Code Data, Core Engineering (Agents, Studio, Discovery), Research (APEX, environments, post-training), Enterprise
   Agents. Which stack words appear in which posting (count them).
2. "Tasks for frontier benchmarks / training data for frontier models": how a coding task for an agent benchmark or an
   RL environment is actually built, checked and delivered, industry-wide and at Mercor: task statement, repository
   snapshot, container image, hidden tests / verifier, reference solution, rubric, difficulty calibration against
   frontier models, quality control (human expert review, automated checks, flaky-test detection, leakage and
   contamination checks), delivery format. Sources: SWE-bench and its descendants (Verified, Pro, Multimodal, Live),
   Terminal-Bench, SWE-Lancer, OpenAI and Anthropic posts on environments and evals, Mercor's APEX papers and posts
   (APEX, APEX-Agents, APEX-SWE if it exists), Harbor / inspect-ai style harnesses.
3. "Synthetic task pipelines" and "modular quality control systems": what is public about how such pipelines work
   (LLM-generated tasks from real repositories or commits, mutation, back-translation, automatic verifier
   generation, agentic QC, judge models, sampling for human audit).
4. The systems side the posting names: tens of thousands of containers and sandboxes (what orchestrators and
   isolation people use for this: Kubernetes, Firecracker, gVisor, Modal, E2B, Daytona, Docker-in-Docker costs),
   job pipelines (queues, batching, idempotency, retries, backpressure), Temporal / Airflow / Dagster, Terraform at
   scale, agent token and cost attribution, observability, on-call and "RCCA".
5. Anything Mercor engineers or researchers published: engineering blog, papers (arXiv), talks, podcasts, GitHub
   org, open-source repos. Mechanisms, not marketing.
6. End with the JD mapping table: JD line → what it means here → evidence → what an interviewer could ask about it.

## Section C · Mercor's interview loop (agent "loop")

Output: `catalog/raw/loop.md`.
1. Mercor's loop for software engineers, 2025–2026: stages, formats (intro call with whom and about what, technical
   screen, take-home or work trial, on-site, founder interview), lengths, what is scored, timelines, offers.
   Sources: Glassdoor, Blind, Reddit, 1point3acres (一亩三分地), LeetCode Discuss, Levels.fyi, Hacker News, X posts by
   candidates or employees, Mercor's careers pages. Report each first-hand account separately with its date.
2. Questions reported, verbatim, by round. Mark which are for Applied AI / agents / backend roles.
3. What a 20-minute "intro call" with an engineer or manager covers at Mercor and at similar AI startups
   (Series C–D, in person, high intensity): the usual agenda, what is being screened, what gets a candidate rejected.
4. Compensation and level structure for engineers, equity terms that candidates reported, the in-person and relocation
   questions, visa sponsorship questions.
5. End with "what the loop most likely is" and the evidence, and "what is unknown".

## Section D · hiring-manager and HR round questions for agent / applied-AI roles (agent "hm-hr")

Output: `catalog/raw/hm_hr_questions.md`. This file becomes the outline of the HM / HR bank, so it must be complete.
1. Collect what hiring managers, recruiters, founders and executives ask software engineers interviewing for agent /
   applied-AI / AI-platform roles, 2025–2026, at AI labs and AI startups (OpenAI, Anthropic, Scale, Mercor, Sierra,
   Decagon, Harvey, Glean, Cursor, Cognition, Replit, Vercel, LangChain, Perplexity, Ramp, Notion and similar) and
   at larger companies' AI teams. First-hand reports and hiring managers' own writing first (blog posts, podcasts,
   "how we hire" pages, X threads by founders and engineering leaders about what they screen for).
2. One row per question family: family, round (recruiter / HM / founder-exec / values-culture / project deep dive /
   AI-fluency), 3–8 real example prompts verbatim with source, what the asker is screening for, what a strong answer
   must contain, common ways to fail, #independent sources, last seen.
3. Families to cover at least (add every other one you find): pitch and résumé walk; why leaving; why this company and
   why this team; why AI / why agents now; motivation and intensity (hours, in person, pace, "why a startup");
   ownership and ambiguity; speed versus quality; a project deep dive (architecture, your part, trade-offs, what you
   would redo, numbers); the hardest bug or incident; conflict and disagreement; failure; feedback given and received;
   mentoring and leading without authority; learning something fast; cross-functional work (research, ops, product);
   **how you use AI tools day to day** (Claude Code, Cursor: workflow, verification, where they fail, what you would
   not delegate); **experience shipping LLM or agent features** and how to answer honestly when that experience is
   small or outside the day job; **opinions and judgement on agents** (when not to use an agent, what makes agents
   unreliable, how to evaluate, build versus buy, which model and why, where the field goes in 12 months, what you
   read); product and customer sense; ethics and safety of the company's product; career goals and level; logistics
   (visa, start date, location and relocation, other processes, compensation and equity expectations); the
   candidate's questions to the recruiter, to the manager and to a founder.
4. A section on HR / recruiter screens specific to startups: equity questions, runway and profitability, in-person
   policy, work-trial or contract-to-hire offers, reference checks, background checks, non-competes and what a
   candidate should ask.
5. End with a frequency-ranked list of the families and a note on what could not be found.

## Section E · agent-related interview questions (agent "agent-questions")

Output: `catalog/raw/agent_questions.md`.
1. Start from `research/companies/vercel/catalog/CATALOG.md` and `research/companies/vercel/SKILL_MAP.md` (read
   both in full): that bank is already built and carded. Do not repeat it. List what it lacks.
2. Collect agent-related interview questions from 2025–2026 that it lacks: knowledge and judgement (agent loop, tools,
   context, memory, planning, multi-agent, MCP, evals, guardrails, cost, latency, reliability), system design
   (design a coding agent, an agent platform, an eval harness, a sandbox fleet, a data or task-generation pipeline, a
   human-in-the-loop review system, a benchmark runner, an RL environment service, a multi-tenant job system for
   agents), practical coding (tool loop, retry and durable runner, streaming parser, rate limiter, job queue,
   idempotent worker, log processing), and backend fundamentals as they are asked on agent teams (data modelling,
   migrations without downtime, queues, idempotency, partial failure, Temporal / Airflow).
   Sources: GitHub question banks first (`gh api -X GET search/repositories -f q='agent interview questions'`
   and similar), then first-hand reports, then company engineering posts that say what they ask.
3. Give special weight to what a team like Mercor's Code Data backend would ask (read `official_jd.md`): pipelines
   that build and check coding tasks, tens of thousands of sandboxes, workflow engines, cost attribution, on-call.
4. One row per question family: family, round type, example prompts verbatim, what a strong answer must contain,
   #refs, confidence, last seen, URLs, and "in the Vercel bank? (leaf id or no)".
5. End with: the families the Vercel bank lacks, ranked by how likely they are in an agent-team interview.

## Section F · the people (agent "people") — LOCAL ONLY

Output: `sources/local/plan/mercor/people.md` (this folder is not in git; create it). Never write these facts into
`research/`.
1. The interviewer named in the invite (name and profile slug are in the local folder's `invite.md`). Public professional information
   only (current role and team at Mercor, earlier employers, education, public writing, talks, GitHub, papers): from
   search results, the public (logged-out) LinkedIn page if it loads, personal site, GitHub, conference pages. Do
   not log in anywhere. If several people share the name, say how you told them apart and how sure you are.
2. Who leads Applied AI and the Code Data team at Mercor in public sources; the engineering leadership.
3. What this person most likely cares about in a 20-minute call, as inferences marked as inferences with the evidence.
4. Ten questions Chi could ask this person, tied to what you found.

## Section G · the industry (agent "industry")

Output: `catalog/raw/industry.md`. General knowledge for a public `industries` branch; no word about Chi.
1. The human-data and evaluation industry for frontier AI in 2025–2026: what labs buy (expert annotation, RLHF /
   preference data, rubrics, red-teaming, benchmark tasks, RL environments, enterprise evals, post-training), why
   demand moved from generalist labelling to experts and then to environments, how pricing works, market size
   figures with their sources.
2. Players and how they differ: Mercor, Scale AI (after Meta), Surge AI, Turing, Handshake AI, micro1, Invisible,
   Labelbox / Alignerr, Snorkel, Toloka, Appen, and the environment / benchmark start-ups (list those you find, with
   what each sells). Revenue and valuation where public.
3. Core terms a software engineer must be able to use correctly in conversation: RL environment, verifier, rubric,
   trajectory, rollout, reward hacking, post-training, RLHF, SFT data, benchmark saturation, contamination, held-out
   set, inter-annotator agreement, golden task, task difficulty calibration. One or two lines each, with a source.
4. Where software matters in this industry (the systems problems): matching experts to work, fraud and identity,
   quality control at scale, payments to contractors in many countries, task pipelines, sandbox fleets, eval harnesses.
5. Where the industry goes next and the main risks (labs in-sourcing, synthetic data replacing humans, customer
   concentration, worker classification law).
