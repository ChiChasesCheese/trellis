# GitHub sweep (step 0), read 2026-12-15

Search paths run (`gh api -X GET search/repositories` and `search/code`): `vercel interview`, `vercel interview questions`,
`vercel software engineer interview`, `vercel interview experience`, `vercel interview agent in:file`. Result: **no
Vercel-specific interview repository exists.** The code-search hits for "vercel interview agent" were unrelated repos
(portfolio sites, AGENT.md files that mention Vercel as a host). So everything below is an agent-engineer bank, never
Vercel evidence.

How to read the "Status" column: **read** = I opened the files named and quote from them; **headings only** = I read the
README / table of contents and did not read the answers; the "Used for" column says what the repo can and cannot support.

Provenance warning that applies to every row: none of these banks contains a first-hand Vercel report. Two of them
(landed, Zchary1106) say plainly that their questions are rewritten or representative, not reported.

| Repo | Stars | Last push | Status | Confidence | What it really is | Used for |
|---|---|---|---|---|---|---|
| landedjobs/ai-agent-interview-questions | 4 | 2026-11-26 | **read**: README, `questions/10-system-design.md` (Q106, Q107 in full), `questions/11-coding.md` (Q111-Q114 in full, incl. the code), all question titles of files 02, 04-09, Q83 | medium for technique, **no value as evidence of what is asked**: the repo states every one of its 114 questions is `Representative` ("we wrote the question to match what agent loops ask"), none `Reported` | Maintained by a job-matching vendor (Landed); answers cite primary sources (Anthropic engineering posts, MCP spec, tau-bench, Simon Willison) and are dated November 2026 | Best Python reference for the coding families: agent loop with `max_steps`, token budget, repeated-call detection, approval for destructive tools, result truncation (Q111); tool registry that builds JSON Schema from type hints and returns errors as data (Q112); retry wrapper with full jitter, deadline, `retry_after`, one idempotency key across attempts (Q113); testing the harness with a scripted fake model (Q114). Also the coding-agent design (Q107) and support-agent-with-refunds design (Q106) |
| Zchary1106/agent-interview-hub | 1129 | 2026-10-23 | **read**: README, `Anthropic/面试题与面经.md`, `初创公司/面试题与面经.md`, `通用知识/海外顶级AI公司面试攻略-2026.md`, `面试算法题/AI模型与Agent手撕题.md` (first part), practice tasks 03 and 06, `通用知识/2026-10-Agent面经来源与答案资料.md` (first part), `data/interviews.json` (index of 125 entries) | low for the company "面经" sections (they say 综合多位候选人分享 with no links, and the answers read AI-written); **medium for `data/interviews.json`**, which lists Nowcoder URLs that I then opened myself | Chinese bank; its own provenance note says the 2026-10 questions are "按公开面经报道主题改写，不是公司官方真题", 63 sources of which none is counted as a real interview unless graded B | The `data/interviews.json` index is the useful part: it led me to the first-hand Nowcoder posts in `forums_cn.md`. The "Anthropic 面经 1/2" stories (CodeSignal 4 questions in 75 min, "design an Agent eval system for 1000 tasks") are unverified: no URL, no date, so I do not count them as a source |
| girijesh-ai/ai-interview-codex | 547 | 2026-01-16 | **read** `agentic-ai/code-review-ai-iterative-interview.md` (headings + requirements + iterations 1-3); rest headings only | low-medium: a self-written mock interview, not a report. Numbers inside ("40% more vulnerabilities", "<$2 per PR") are the author's assumptions | Iterative mock design of a code-review bot: single LLM, then RAG over code, then multi-agent specialised reviewers, then inline comments, feedback loop, queue, cost routing | Shape of a code-review-bot answer (500 PRs/day, <5 min latency, precision target, cost per PR). Note what it lacks next to CodeRabbit and Vercel's own docs: no sandbox, no verification of findings before posting (see CATALOG row A8) |
| mchittineni/ultimate-ai-engineering-guide | 35 | 2026-12-15 | headings only (README, topic index, `interview-experience/` file list, the 20-question agent/MCP table) | low: generated Q&A bank, "How to design an autonomous multi-agent software engineering system in a staff-level interview" is a title, I did not read the answer | Large, templated question bank by topic | Topic checklist only (state machine, HITL approval, sync vs async tools, sandboxed code interpreter). Not used as evidence |
| adongwanai/AgentGuide | 12805 | 2026-12-13 | headings only | low for interview evidence (career advice, course material) | Chinese study guide and job-search advice | Not used. Only mention of Vercel is "free hosting for a personal website" |
| WeThinkIn/AIGC-Interview-Book | 5424 | 2026-12-14 | headings only | low | Chinese AIGC / diffusion / LLM interview book, algorithm-role heavy | Not used: the content is model-training oriented, not agent engineering |
| Lau-Jonathan/LLM-Agent-Interview-Guide | 1157 | 2026-02-28 | headings only (it is a ByteDance top-20 八股 list) | low | Chinese 八股 | Not used |
| VanGong1999/llm-agents-interview | 88 | 2026-12-15 | headings only | low-medium | A crawled knowledge base of course notes and blog archives (Stanford AI coding course, Harvard agent systems course, Claude Code / skills / harness topics), not interview reports | Possible reading list later (harness, skills, background agents). Not used as evidence |
| cdavid817/agent-interview | 35 | 2026-08-31 | headings only | low | Chinese question bank with Anki import | Not used |
| JoshithReddyAleti/AI_Engineer_Interview_Prep | 175 | 2026-10-27 | headings only | low | Weekly roadmap of AI-engineer questions | Not used |

## Gaps I did not close

- The answers of mchittineni, AgentGuide, WeThinkIn, Lau, cdavid817, JoshithReddy, VanGong were not read. Reason: their
  READMEs show they are study material or question lists without reported provenance, so reading them would not change what
  counts as evidence for the Vercel Agent loop. If a card agent later needs the answer text for a topic, read the single
  file for that topic, not the repo.
- I did not open the 2026-10 question index of Zchary1106 (156 questions) beyond the source file: the questions are
  "rewritten" by the repo's own statement.
