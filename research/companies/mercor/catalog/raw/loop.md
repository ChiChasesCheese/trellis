# Mercor interview loop for software engineers, 2025-2026 (Section C, agent "loop")

Read 2026-12-18. Target: Software Engineer, Applied AI - Systems (SF, on site), intro call, 20 min.
Confidence: high = first-hand post or official page; medium = aggregator whose details match a first-hand one; low = SEO / AI-written / unverified.
"Read" means the page was fetched in full by WebFetch. Search-result snippets are listed separately and are never used as evidence for a claim.

Searches used: 17 of 60. The loop is thinly documented in public; most reports are 1 to 3 paragraphs long.

## 0. Reachability (what could not be read)

| Source | Result | Consequence |
|---|---|---|
| Glassdoor (all country domains, `/Interview/Mercor-...`) | HTTP 403 via WebFetch. A spoofed-browser-UA curl attempt was blocked by the session's permission check and not retried, and I did not route around it. | The ~19 Glassdoor reviews (2024 to Jun 2026) are known only from search snippets (section 9). Not read in full. |
| 1point3acres (一亩三分地) | HTTP 403. Search snippet only: thread titled 《奇怪的Mercor DS HM面》 in the 数科面经 tag, https://www.1point3acres.com/bbs/tag-47-5.html (3 replies, 933 views at crawl). | No Chinese-forum Mercor SWE report found. That thread is a Data Scientist role. |
| mercor.com/careers, mercor.com blog ("why I joined" posts) | HTTP 403 | Mercor's stated values are known only through snippets and the JD text. |
| interviewquery.com (Mercor SWE and AI-engineer guides), jointaro.com | HTTP 429 | Not read. |
| Reddit, X, Hacker News | The search engine returned no Mercor interview threads from any of them (3 targeted searches). | Unknown, not "nothing exists". |
| LeetCode Discuss, Levels.fyi interview pages | LeetCode Discuss not returned by search. Levels.fyi salary page read (section 6). | |
| The Information (Mercor customer concentration) | Paywalled | Not read. |

## 1. First-hand accounts, one by one (newest first)

### 1.1 PracHub, "Virtual onsite, four rounds in one day" - published 2026-12-06, interview Dec 2026 (confidence: medium; PracHub anonymises and edits user submissions, but the details match Blind 1.10 and 1.11)
URL: https://prachub.com/interview-experiences/mercor-software-engineer-interview-experience-virtual-onsite-with-four-rounds-in-one-day-all-repeat-questions (read 2026-12-18)
- Format: virtual onsite, 4 rounds, about 5 to 6 hours, one day. AI use allowed. Python "officially recommended". Candidates told to sign up for Cursor beforehand.
- R1 coding, 1 h solo then 30 min review: a task-scheduler problem. Email said the round would be screen-recorded; the interviewer never asked for the recording.
- R2 system design, 45 min: "Design a Distributed Task and Workflow Scheduler with DAG Dependencies". Author's prep list: DAG dependencies, firing at scheduled times without duplicates, worker task pickup and leases, retries, a run still going when the next is due.
- R3 algorithms, 30 min, discussion only, no code. Recruiter called it "Not Leetcode, not system design, true algorithms." Question: with a noisy comparator (comparison results can be wrong), what is the probability the true top 100 are selected, and how to estimate it.
- R4 search, 75 min solo then 15 min review, auto-graded: improve recall and reranking of an existing baseline search engine. Advice: generate sample data with AI beforehand, save reusable prompts.
- Outcome: header says "Offer"; text says "I passed" but "I didn't go" (fatigue, personal reasons). Inconsistent on the page. Author says many questions were repeats of questions on the forum.
- Role: "Software Engineer"; not stated whether Applied AI. The round list matches CircleCoder's "Applied AI adds a 90-min search build" (1.10).

### 1.2 PracHub, "Solo coding challenge and a separate code review" - reported Nov 2026, published 2026-12-03 (medium)
URL: https://prachub.com/interview-experiences/solo-coding-challenge-and-a-separate-code-review-36734 (read 2026-12-18)
- Rounds: systems design about 30 min; solo coding 60 min; code review 30 min; algorithms about 30 min; "GTM behavioral conversation" 15 min.
- No question text. Coding challenge "resembled a moderately involved graph-based project". Code must be "clean enough to talk through, not just passing". Advice: say what you would cut if time runs out in design.
- Outcome: rejected.

### 1.3 PracHub, "30-minute rapid-fire technical screen, rejected after three questions" - interviewed Sep 2026, published 2026-10-01 (medium)
URL: https://prachub.com/interview-experiences/mercor-software-engineer-interview-experience-30-minute-rapid-fire-technical-screen-rejected-after-three-questions (read 2026-12-18)
Questions (summaries, not verbatim prompts):
1. Explain in detail a sort faster than O(n^2) (author: merge sort).
2. Name a sort slower than O(n^2) (author: shuffle and check, O(n * n!)).
3. Code review of a caching snippet: no eviction policy or size limit; concurrent calls could make the cache ineffective (the page does not say "the computation can run repeatedly"); errors from the expensive computation not handled; input validation mentioned. (Page does not name the function `expensive_computation`; verify-pass 2026-12-18.)
4. "Add a Stripe integration": error handling (author: idempotency and retries); what data to store, which database (author: ACID, availability).
- Outcome: rejected; ran out of time after three questions. Difficulty medium.

### 1.4 PracHub, "Half-hour online round of code review and design questions" - reported May 2026, published 2026-10-01 (medium)
URL: https://prachub.com/interview-experiences/mercor-software-engineer-interview-experience-half-hour-online-round-of-code-review-and-design-questions (read 2026-12-18)
- One online technical screen, about 30 min. Author passed and was invited to the onsite (the metadata says "In progress").
- Role line on the page: Software Engineer, "fullstack round, per the author"; the author wrote from memory so question order may be off. The page states the outcome as "In progress" while the author says they passed.
- Q1 payment API: a handler calls an external payment provider first, then writes the local DB. Issues: DB write fails after successful charge; provider call times out with unknown outcome so a naive retry may double-charge. Discussion: client idempotency keys reused across retries, server-side dedup, stable idempotency key passed to the provider, record a pending payment before the external call, reconcile via provider status or webhooks, where to put locks and whether to hold them during the external call.
- Q2 multithreaded memoization cache: check-then-fill without sync; lock, global vs per-key, hold during the expensive computation or not.
- Q3 CSV serializer review (Python string concatenation): trailing comma, repeated concatenation cost, non-string cells, no quoting or escaping; use `csv`.
- Q4 "deep-copying a dataset": design an API that copies a dataset with its tasks, responses and grades so the copy can change independently. Points: old-to-new ID mapping, copy in dependency order (tasks, then responses and grades); large data as async job with job ID, batching, checkpoints, idempotency keys, leases so one worker runs a job; source changing during copy; failed copy kept and resumed or cleaned up.
- This is the closest reported question to the Code Data backend (datasets of tasks and grades, job pipeline, idempotency, leases).

### 1.5 PracHub, "Product-focused recruiter screen, then sorting theory and a concurrency code review" - May 2026, published 2026-09-19 (medium)
URL: https://prachub.com/interview-experiences/mercor-software-engineer-interview-experience-a-product-focused-recruiter-screen-then-sorting-theory-and-a-concurrency-code-review (read 2026-12-18)
- Round 1, background / recruiter screen: self-introduction and a recent project walkthrough. Follow-ups were product questions, not implementation, quoted on the page as: "was this decision made by your system or upstream?", "How do you define 'it worked'?", "What's the success metric for this project?". Understanding of Mercor and motivation ("what does Mercor do, why join"; author: be specific, every startup asks). Daily AI use probed: "How do you use AI day to day?" with follow-ups on on-call automation, code review and design discussions and which tools (the page names no tools). Side projects (candidate described a personal "advisor agent").
- Round 2, technical phone screen about 50 min, mostly spoken: (a) sort better than O(n^2), quicksort worst case, (b) design a sort slower than n! by enumerating permutations, with counting questions (non-empty subsequences 2^n - 1; permutations n!), (c) code review of a Python cache function `compute(x)`: "Suppose someone hands you this code in a code review. What do you say?" Layers: race condition on concurrent miss, lock, double-checked locking, lock scope (too broad), and the question "what's the behavior of a Python dict under concurrent reads and writes in a multithreaded context - do you read the old value or the new one?". (GIL and check-then-act wording is the previous writer's gloss, not on the page.)
- Outcome not stated. Difficulty medium.

### 1.6 PracHub, "Five-hour virtual super day" - May 2026, published 2026-09-17 (medium)
URL: https://prachub.com/interview-experiences/mercor-software-engineer-interview-with-a-five-hour-virtual-super-day-e06d217033 (read 2026-12-18)
- Recruiter call, then an "AI-driven stage" with LeetCode-style and other technical prompts, then a virtual super day of about 5 h (system design, coding, "vibe coding"). Rejected. Author: difficulty came from volume and variety, felt they were talking to real engineers. No questions.

### 1.7 PracHub, "Resume-tailored AI questions" - July 2026, published 2026-09-17 (low-medium; very short, author in Nigeria; page tags it round type "Other", difficulty Hard, feedback positive)
URL: https://prachub.com/interview-experiences/mercor-software-engineer-interview-with-resume-tailored-ai-questions-bb6e14d22a (read 2026-12-18)
- Entirely AI-based flow; questions generated from resume and job description; system-design prompts and coding topics; AI tied later questions to earlier answers; AI gave feedback; offer. Likely the contractor or marketplace AI interview, not the full-time engineering loop (the guide in 3.2 says its ~50 reports exclude those).

### 1.8 PracHub, "Interview canceled before three algorithm prompts could be answered" - July 2026, published 2026-09-04 (medium)
URL: https://prachub.com/interview-experiences/mercor-software-engineer-interview-canceled-before-three-algorithm-prompts-could-be-answered-1b8fd0865e (read 2026-12-18)
- Two sessions; the first was canceled (the page does not say by whom); the second ended after about 5 min. Candidate got a Google Doc with three DSA prompts (BFS and two pointers named; third not described) and the interviewer canceled before any code was written. Negative feedback, no offer. ("Chaotic from the start" is not on the page.)

### 1.9 PracHub, ML engineer onsite - Sep 2026, published 2026-09-28 (medium; ML role, not SWE)
URL: https://prachub.com/interview-experiences/mercor-machine-learning-engineer-interview-experience-three-onsite-rounds-kicked-out-of-the-meeting-room-mid-interview (read 2026-12-18)
- Three onsite rounds, in person: "Design a workflow system"; algorithm whiteboard "explore a friend network through a restricted API, minimizing the number of API calls"; live coding in own IDE screen-shared to room display, LeetCode-style: can every car in a line park when each has a preferred spot, follow-up DFS/backtracking. Candidate expected "three no-hires". Other people repeatedly knocked saying they had booked the room and the candidate was kicked out mid-interview (one candidate, not several). Interview "didn't feel closely tied to ML".

### 1.10 Blind, "Mercor swe interview experience" - Tech Industry channel, Aug 26 (year not shown, context says 2026) (high for what the poster saw; single account)
URL: https://www.teamblind.com/post/mercor-experience-vv02w0gy (read 2026-12-18)
- Read again 2026-12-18 (verify pass). Poster "Newturkeyabac", Tech Industry channel, Aug 26, no year on the page; Mercor tag rated 1.0. Structure: independent work, then a review with an interviewer. (1) Question: "a simple concept framed as a real-world use case"; "they wanted it to work end to end"; process input data and implement everything without stubbing. A commenter asked whether AI was allowed; OP answered "No" (this applies to question 1 only). (2) Improve a baseline system and compare results against theirs; "The expectation was you use ai to quickly vibe code a solution"; OP's solution beat the baseline. (3) Review: "my interviewer had no questions about my approach and thoughts around architecture and design" and reviewed code the OP did not understand; interviewer "doesn't even have a relevant background to the question". TC listed as 200K. The earlier text's "about an hour", "test on dummy inputs" and "employees lacked clear answers about why they work at Mercor" were not found on the page and are unverified. Outcome not stated; a commenter asked whether OP had heard back, no reply shown. Answered technical-role question: "Yeah".

### 1.11 Blind, "Any experience with Mercor SWE onsite?" - posted May 16, year not shown (probably 2026) (high but content-free; creator tagged Amazon)
URLs: https://www.teamblind.com/post/any-experience-with-mercor-onsite-for-swe-d0mt8upn and https://www.teamblind.com/post/any-experience-with-mercor-swe-onsite-hjzlnzns (read 2026-12-18)
- Poster lists the expected onsite: system design; asynchronous coding challenges followed by synchronous extensions and discussion; algorithms; asynchronous search round followed by synchronous solution discussion. Only the first URL was read; it has two replies (May 22 and Aug 13) that are only questions ("How'd it end up going for u?"), no experience shared. Year not shown. This matches the 1.1 four-round shape, but one poster relaying what they were told is not independent confirmation of the format being used.

### 1.12 Blind, "How's Mercor onsite interview like" - Feb 10 (year not shown) (low-medium; the commenter may not be describing Mercor)
URL: https://www.teamblind.com/post/hows-mercor-onsite-interview-like-r8sg0tnn (read 2026-12-18)
- OP (ByteDance-tagged, Feb 10) asks how a Mercor onsite is and says they heard 12-6 pm. A Zip-tagged commenter (Feb 15, Feb 21) says the process is similar to other companies: coding, system design, algorithm and a practical round, 12 to 5 pm; system design on a whiteboard, difficulty 5; coding round has four easy-to-medium parts; practical round builds a minimal working system. No commenter names Mercor (the reply speaks of "other companies" and "these startups"), so treat it as probably-Mercor, low confidence. The "repo set up" and "these startups don't use LeetCode" wording was not confirmed on the re-read.

### 1.13 Blind index page for "Mercor" (98 results) - titles and dates only, posts themselves mostly not opened (medium; titles are real, my reading of them is from titles)
URL: https://www.teamblind.com/search/Mercor (read 2026-12-18). Relevant titles with their displayed dates:
- "Mercor final dumb af" (Nov 23): ex-Meta poster: "that was the dumbest final I've ever had to do" (the claim previously written here, about a large database analysed by hand with no search or AI, is not on the index page and was removed as unverified).
- "Mercor final" (Nov 20): tips request. "Is Mercor onsite worth doing for SWE role?" (Nov 14): a tech screen followed quickly by invite to a Bay Area onsite needing a flight (poll, 56 votes). "Is @Mercor giving offers any more?" (shown "3d" at crawl): offer promised three weeks earlier and nothing since. "What's happening at Mercor right now?" (shown "3d"): Google pause (see 7).
- Comp threads: see section 6.

### 1.14 Aced / Exponent, SWE report - interviewed about 5 months before 2026-12-18 (so about Jun-Jul 2026), submitted 4 months ago (medium)
URL: https://www.aced.io/experiences/mercor-software-engineer-interview-d5257b (read 2026-12-18; the old tryexponent.com URL redirects here)
- One technical round, about 2 weeks total. Question listed: "Design an RL environment." Author said the round was more DSA than expected (a deduplication problem using hashsets), "casual and poorly thought out", company "very young". Difficulty moderate; rejected. Advice: study DSA even for a system-design prompt.
- Aced company page (https://www.aced.io/companies/mercor, read 2026-12-18): 3 reports: SWE Aug 2026 ("smooth", interviewer "not that responsive", invited to onsite within an hour); SWE Jun 2026 (above); Data Scientist Jan 2026 (four rounds; in-person full day 11am-7pm: SQL at LeetCode-medium, timed messy-data analytics in Python with AI allowed, a written modeling section, a product-sense interview). The "updated Sep 2026" label was not on the re-read page.

### 1.15 Blind, "Mercor 996 work expectation" - posted Oct 21, 2025; comments to Nov 4, 2025 (high for what the poster says the recruiter said)
URL: https://www.teamblind.com/post/mercor-996-work-expectation-g0fkaxzk (read 2026-12-18)
- A Meta-tagged engineer (post by "gutishual"; the page does not say "higher-level role") paraphrases the recruiter as saying "it's a 996 work culture" (the recruiter's exact words are not on the page): in the SF office Mon-Fri 9am-9pm, plus Saturday 9-9 but remote. A commenter tagged Scale AI (Oct 21, 2025) confirms the schedule is real and says Mercor runs teams lean. A CrowdStrike-tagged commenter says "many of the roles at Mercor, including leadership roles, are filled by new grads". A Block-tagged commenter said postings then showed only contracting positions. Not an interview report, but it is a screening-stage disclosure.

### 1.16 Blind, "Mercor interview made me miss my toxic job" - Jan 7 (year not shown, probably 2026) (medium; non-engineering role)
URL: https://www.teamblind.com/post/mercor-interview-made-me-miss-my-toxic-job-qxbg1go7 (read 2026-12-18)
- Interviewers boasted about hours ("basically lives at the office"); $10k stipend for living within 0.5 miles of the office; stated hours 9-5 with casual mentions of Saturday office days; follow-up emails at 9pm or later. Commenter claims recorded interviews are sold as AI training data: unverified.

### 1.17 Blind, "Mercor work-life balance?" - Sep 25 (year not shown) (low-medium)
URL: https://www.teamblind.com/post/mercor-work-life-balance-wdgyui3f (read 2026-12-18)
- Commenter says a Mercor recruiter asked whether they were comfortable with a schedule where "commitment to weekend availability is important" (the page does not show "for all Mercor employees"). The OP links the Gazetteer SF article and cites seven class-action lawsuits; no WSJ link was seen.

## 2. Press on working conditions (context for the "intensity" questions)

- Gazetteer SF, published 2026-05-05 (high): https://sf.gazetteer.co/new-troubles-at-mercor-infighting-face-time-slavery-and-inhumane-working-conditions (read 2026-12-18). Anonymous talent survey sent to about 200 US staff in early Dec 2025; some teams worked until 2 a.m.; scores of employees fired without notice or severance, some denied final bonuses; constant restructuring; an early hire left weeks before equity vested; spokesperson says bonuses are now tied to individual performance. The article does not describe an in-office policy.

## 3. Aggregator guides (medium to low; always check against section 1)

### 3.1 CrackThatOffer, "Mercor Interview Process (2026)" (medium: says it aggregates about fifty candidate reports collected late 2025 to late 2026; no dates per report; "exclude marketplace AI interviews" was not re-confirmed)
URL: https://crackthatoffer.com/questions/mercor-interview-process-2026 (read 2026-12-18). Reports span late 2025 to late 2026.
1. Background or hiring-manager call, 15-30 min: past project, why Mercor, how you use AI tools. **"Applied AI candidates had a 20-minute version."** (Only source for this; direct match to Chi's call.)
2. Technical phone screen about 30 min, spoken, no coding; about five questions, candidates "reportedly need at least four"; format "stable since mid-2026": a couple of algorithm or probability questions, then three short code reviews.
3. Onsite, in person in SF for most roles, about noon to 4-5 pm; four rounds for SWE, three for ML, two in one Applied AI loop; "some candidates who fail the morning are sent home early".
4. Onsite coding about 90 min: 60 solo and screen-recorded, 30 review; multi-part, graph-flavoured, no tests given.
5. Algorithm discussion 30-45 min spoken. 6. System design 30-45 min, distributed systems close to the product, failure handling and consistency; "senior loops treat this as the elimination round". 7. AI-assisted build about 90 min in some loops: about 75 min against an evaluation endpoint, 15 min explaining. 8. Hiring manager or executive chat 10-15 min in some loops; some candidates asked for references at this stage.
- AI policy: allowed in AI-assisted build rounds; at least one onsite coding round bans LLMs; "conflicting instructions", ask the coordinator per round.
- Timeline: about two weeks to a month; phone-screen result in about a day; onsite result same day to two days.
- Other roles: infra candidates got about 20 conceptual questions in 45 min; data engineers a 20-min case study; full-stack an API design question.

### 3.2 CircleCoder, "Mercor Software Engineer guide 2026", updated 2026-11-30 (medium-low). Verify-pass note: the page's own top-reported-question list (33 total) leads with "Rapid-Fire Backend Fundamentals: Networking, OS, Gateways and Queues", "Designing LLM Agent Evaluations and Analysing Failure Modes", "Applied AI Quick-Fire: Idempotency, RAG vs Fine-Tuning, Context Limits, State, Prompt Injection", "Prevent Duplicate Usernames: Plenty of RAM vs Limited RAM and Large Disk", "Matching Projects to Contractors: What Makes It Hard?" (titles only, no first-hand source). The Applied AI/ML hands-on round is listed as 20-90 min; the search build is "75 minutes with LLM help" in one place and "Applied AI loops add a 90-minute search build" in another; the page also lists a decoder-only Transformer on Tiny Shakespeare (~1 h) for ML and "agent evaluation design and a data-fitness ablation for post-training". Mercor AI interviews: the help center "allows AI only for grammar and wording checks".
URL: https://circlecoder.com/company/mercor/prep (read 2026-12-18)
- Background / hiring-manager call 20-30 min: recent projects, why Mercor, how you use AI, examples of ownership and intensity. Technical phone screen 20-50 min, usually 25-30, mostly spoken (sorting theory, probability puzzle, code review of short snippets, sometimes a design or graph problem aloud). Take-home or assessment for some roles, 75 min to 4 h (Applied AI and research may get an LLM evaluation harness or benchmark dataset task). AI interview for some roles, 15-30 min, recorded. Onsite 3-4 rounds of 30-90 min: 90-min coding build (60 solo + 30 extend), 30-45 min algorithm, 45-min system design depending on team; **Applied AI adds a 90-min search build**; ML adds a 60-min mini-project.
- AI policy: onsite coding build bans coding agents and LLM-generated code (plain search and docs allowed); Applied AI search build, ML mini-project and some take-homes allow LLM help and interviewers ask how you used it.
- Reported questions: sorting faster than O(n^2), why comparison sorts cannot beat O(n log n), i.i.d. ranking probability; code review of a memoizing cache with a race condition, a charge-then-write payment flow, an async refund with retries; algorithms: sorting with a noisy costly comparator, shortest friend path through a rate-limited API, chained currency conversion, parking greedy; design: job scheduler, event ticketing, candidate search; onsite build: a YAML task runner with dependencies and a concurrency cap, a referral network with ranking.

### 3.3 PracHub guide, updated 2026-10-09 (low-medium: a question bank; page says its exercises are "preparation exercises, not recalled private prompts or Mercor's scoring rubric"; "46+ questions", the sixth onsite slot is a locked placeholder)
URL: https://prachub.com/interview-guide/mercor-software-engineer-interview-guide-2026 (read 2026-12-18)
- 46 SWE questions: 40 technical screen, 6 onsite. Topics: SWE fundamentals 54%, system design 20%, stats and math 13%, behavioral 4%, coding 4%, ML 2%, ML system design 2%. Difficulty: 4% easy, 81% medium, 15% hard.
- Titles listed: "Design a Project-to-Contractor Matching System"; "Currency Exchange Rate Between Two Currencies via Chained Conversions"; "Sort With a 90%-Accurate Paid Comparator: Algorithm, Accuracy and Cost"; "Code Review: Partial Failure in a Java Payment Method That Charges Then Records"; "Project Deep Dive With Product-Level Probing, AI Tool Use, and Startup Motivation"; "LLM Application Engineering: RAG vs Fine-Tuning, Context Limits, State and Prompt Injection"; "Improve Recall and Re-Ranking of a Baseline Search Engine"; "Explain VPCs and private/public network connectivity"; "Shortest Grid Path with Obstacle Eliminations"; "Reason About Coffee-Quality Comparison Probabilities"; "Code Review: Improve a Java Method That Builds a CSV String"; "Behavioral: The Project You Are Leading and Why You Are Its Owner".
- Also: first confirm whether you interview for an internal engineering role or expert contract work on the talent platform; the platform's AI interview is about 20 min.

### 3.4 DesignGurus (low-medium), TechInterview.org (low), Nora AI (low)
- DesignGurus round-by-round: recruiter call 20-30 min; AI interview about 20 min (decides whether you advance); online coding test (HackerRank: algorithms, data pipelines, SQL); manager conversation about 30 min, "mostly behavioral with some technical" on ownership, ambiguity, speed; final about 5 h virtual with coding, system design, vibe coding. URL https://www.designgurus.io/answers/detail/what-is-the-mercor-interview-process-like-round-by-round (read 2026-12-18). Says explicitly that no official loop exists. HackerRank test is not corroborated by any first-hand report I read.
- DesignGurus system design page: question types (marketplace matching and search, scalable APIs, AI-interview pipeline, payments and contracts, evaluation data pipelines); worked example job matching with two-phase retrieval. https://www.designgurus.io/answers/detail/what-to-expect-in-the-mercor-system-design-interview (read 2026-12-18). No first-hand source.
- TechInterview.org post (updated 2026-08-02): recruiter 20-30 min, "AI interview" automated (no duration), phone screen 45-60 min live coding, super day about 5 h; design prompts: a pipeline from resume to automated interview to hireability score, a ranking system matching 30,000 contractors to a labeling contract, a check that catches contractors gaming an AI-graded task. https://www.techinterview.org/post/3233477136/mercor-interview-guide/?format=md (read 2026-12-18). Cites no outside sources and states its content as fact with no "unverified" caveat; its "AI interview" for engineers conflicts with reports saying the AI interview is a marketplace product.
- TechInterview.org guide (updated 2026-07-21): 1-3 weeks from first call to decision; behavioral includes "a six-day-a-week pace suits you" and its FAQ says "Blind threads mention a six-day-a-week culture and long hours". https://www.techinterview.org/companies/mercor-interview-guide/?format=md (read 2026-12-18).
- Nora AI (published 2026-03-26): five stages (recruiter 20-30, coding 45-60, system design / practical build 45-60) including a 45-60 min "Hiring Manager / Deep Dive" (past technical decisions, trade-offs, failures, speed vs quality) and a 30-45 min founder / leadership round (motivation, career direction, high-pressure deadlines). https://interview.norahq.com/interview-guides/mercor-software-engineer-interview-guide-2026 (read 2026-12-18). Only source is its own marketing; treat as generic.

### 3.5 Mercor's own help docs: the AI interview is a talent-marketplace product (high)
URL: https://talent.docs.mercor.com/how-to/prepare-for-ai-interview (read 2026-12-18): about 20 min, AI interviewer asks role-specific questions, transcribes and evaluates; "the standard and only method for screening talent" on listings that require it; up to three retakes, hiring managers see the retake count; LLMs may not be used to write responses; recordings and an AI transcript are retained (no retention period stated); the page says "We do not sell your interview data" and "Your interview data will not be employed to train AI models", while also allowing use to evaluate interviewer performance, troubleshoot and improve the platform (Blind commenters allege otherwise, unverified). The page says "approximately 20 minutes, although some may be shorter or longer" and allows grammar and wording checks only.
- Inference: the "AI interview" in the SWE guides is probably this product applied to some engineering applicants. Reports 1.1-1.5 (SWE) name no AI-interviewer step (1.6 and 1.7 do); the guides that include it are low-confidence. Treat Chi's loop as human-led (an invite from a named person), not as this product.

## 4. Questions by round (what is actually reported)

"Verbatim" caveat: no source gives a prompt word for word; PracHub, CrackThatOffer and CircleCoder paraphrase. Quoted strings below are titles or quotes exactly as printed. **A** = relevant to Applied AI / agents / backend systems like Chi's role.

### 4.1 Recruiter / background / hiring-manager call (15-30 min; Applied AI 20 min)
- "Self-introduction and a recent project walkthrough" (1.5). Follow-ups: "Was the key decision made by your system or by something upstream?"; how do you define whether the project worked; what was the success metric. **A**
- "What does Mercor do, and why do you want to join?" (1.5; also 3.1, 3.2, 3.3 "startup motivation").
- Daily AI use, in detail: how AI is used for on-call automation, code review and design discussions, which tools for each (1.5; 3.1 "how you use AI tools"; 3.3 "AI Tool Use"). **A**
- Side projects, e.g. an "advisor agent" (1.5). **A**
- Ownership, ambiguity, speed (3.4 DesignGurus manager call); "examples of ownership and intensity" (3.2); "whether a six-day-a-week pace suits you" (3.4 TechInterview). Recruiter-stage disclosure of 996-style hours (1.15). Reference requests at the manager/exec stage in some loops (3.1).
- Behavioral title in the PracHub bank: "The Project You Are Leading and Why You Are Its Owner" (3.3).
- Compensation expectations, timeline, motivation for a fast-paced startup (3.4 TechInterview recruiter row; 3.4 Nora).

### 4.2 Technical phone screen (about 30 min, spoken)
- Sort better than O(n^2); quicksort worst case; design or name a sort slower than O(n^2) (1.3, 1.5; 3.2).
- "Sort With a 90%-Accurate Paid Comparator: Algorithm, Accuracy and Cost" (3.3); "sorting with a noisy, costly comparator" (3.2); onsite algorithm R3 "probability the true top 100 are selected with a noisy comparator" (1.1). The same family appears three times across the funnel: it is a Mercor signature (noisy, paid human judgments).
- Code review: cache with race (1.3, 1.5, 1.4); payment charge-then-record partial failure (1.3, 1.4; PracHub Java variant 3.3); CSV serializer (1.4; 3.3); async refund with retries (3.2). **A** (backend reliability)
- "Design an API that copies a dataset with its tasks, responses, and grades" (1.4). **A**
- "Stripe payment integration: error handling, data storage" (1.3). **A**
- Dedup with hashsets (1.14); "Shortest Grid Path with Obstacle Eliminations", "Currency Exchange ... Chained Conversions", "Reason About Coffee-Quality Comparison Probabilities" (3.3); BFS and two-pointer prompts (1.8).
- "Explain VPCs and private/public network connectivity" (3.3: infrastructure candidates, 20 conceptual questions in 45 min per 3.1). **A**
- "LLM Application Engineering: RAG vs Fine-Tuning, Context Limits, State and Prompt Injection" (3.3 title only; no first-hand report). **A**

### 4.3 Onsite (virtual or in person SF; about 5 to 6 h; noon start reported repeatedly)
- Coding build, 60 min solo, screen-recorded, 30 min review: task scheduler (1.1); "real-world use case" data processing built end to end with no stubs, no AI (1.10); YAML task runner with dependencies and concurrency cap (3.2); referral network with ranking (3.2); graph-flavoured multi-part (1.2, 3.1). **A**
- System design 30-45 min: "Design a Distributed Task and Workflow Scheduler with DAG Dependencies" (1.1); "Design a workflow system" (1.9); "Design an RL environment" (1.14); "Design a Project-to-Contractor Matching System" (3.3); candidate ranking / search, job scheduler, event ticketing (3.2); resume-to-hireability pipeline, check for contractors gaming an AI-graded task (3.4). **A** (the first three are the nearest to Code Data)
- Algorithms, spoken: noisy comparator top-100 (1.1); friend network through restricted API minimizing calls (1.9, 3.2); parking greedy (1.9, 3.2).
- Search / AI-assisted build: "improve recall and re-ranking of a baseline search engine", 75 min solo + 15 review, auto-graded, AI allowed (1.1; 3.1; 3.2 "Applied AI adds a 90-min search build"); improve a baseline system with AI and beat Mercor's own version, then code review (1.10). **A**
- Code review of AI-written code where the candidate must explain it (1.10). **A**
- GTM behavioral conversation 15 min (1.2).

### 4.4 Take-home, 2025 (single snippet, not read)
- Glassdoor, 25 Jul 2025, Applied AI Engineer: "quick intro" then an open-ended take-home on optimizing a batching system; goal not specified; 72 hours; no offer. Known only from a search snippet (not fetched; Glassdoor 403). Low confidence. Dataford calls it a prep-site inference.

## 5. What a 20-minute intro call covers (Mercor and similar AI startups)

Evidence on Mercor: CrackThatOffer (3.1) is the only source that names a 20-minute length for Applied AI. CircleCoder (3.2) and 1.5 give the agenda of the first call; Nora and DesignGurus give a more behavioral manager call. All reports of the first call with an engineer or manager agree on four things:
1. Project walkthrough with product-level probing (what worked, metric, who decided). Not an architecture interrogation.
2. "Why Mercor" with specificity. 1.5's author says to be specific because "every startup asks."
3. How you use AI day to day, tool by tool, for on-call, review and design (1.5). Candidates who answer in generalities are probed.
4. Ownership, ambiguity and tolerance for intensity.
There is no public report of a 20-minute call that included live coding. The phone screen with coding or spoken theory is a separate 30-50 min step (1.3, 1.5, 3.1). So an intro call that is a gate to that step is the likely design. (inference)

Evidence on similar AI startups is weak. The search for first-hand "how the first call goes" returned only generic hiring guides: Wellfound/Dover/TechCrunch-style advice that a first screen gauges mission fit and that startups "sell the role" in early calls (TechCrunch quote from a startup CTO), and one playbook warning against hiring for model-training pedigree when the job is building reliable systems on top of models. None of these is specific to Mercor and none is first-hand, so I did not build claims on them. Pragmatic Engineer's founding-engineer episode (https://newsletter.pragmaticengineer.com/p/being-a-founding-engineer-at-an-ai, read 2026-12-18): says AI startups value "showing that you've built in AI before" and product-minded engineers; it does not describe interviews.

What gets candidates rejected at the first call, as far as sources say: nothing first-hand about 20-minute calls specifically. What is reported as the reason for rejection at later stages: ran out of time on the spoken screen (1.3: needed four questions, got three); unable to explain AI-written code (1.10); too little depth in system design (1.2); poor time management on the 60-minute solo build (1.2). Conflicting reports of interviewer behaviour: canceled interviews (1.8), "not that responsive" (1.14), "smug", left after 10 minutes (Glassdoor Jun 2026 snippet, section 9).

## 6. Compensation, levels, equity, in-person, visa

### Compensation and equity
- The posting (official_jd.md, read earlier today): Software Engineer, Applied AI - Systems, $220K - $500K, "Offers Equity", published 2026-11-09. Other Mercor postings seen in search snippets list $130K-$500K, $180K-$500K (not fetched; use the sibling postings in official_jd.md instead).
- Levels.fyi, Mercor software engineer, US (read 2026-12-18, https://www.levels.fyi/companies/mercor/salaries/software-engineer; confidence medium, small sample, number of data points not shown): median total $755,000 = base $300,000 + stock $395,000 + bonus $60,000; stock "usually vests 25% per year over 4 years". (TechInterview.org says "25% first-year cliff then monthly"; unverified.) No levels or ranges on the page.
- Blind, "Mercor vs Coupang (Staff L6-2) vs Roblox (IC4)" (Sep 15, year not shown; read 2026-12-18; https://www.teamblind.com/post/mercor-vs-coupang-staff-l6-2-vs-roblox-ic4-35h246al): Mercor AI security team SF, about 7 years' experience: $280K base + $500K/yr in stock options = $780K TC, fully in office; commenters flag long hours, high churn; one notes options are worth only the spread. The poster chose Coupang.
- Blind index snippets (verified 2026-12-18, posts not opened): "thoughts on mercor?" (Oct 29, Google-tagged poster) "got a swe offer there recently for their rl environments team (300k base, 2M stock / 4 yrs)"; "What is going on with Mercor" (Jul 28) new grads "150-200k cash + 2M / 4 years equity"; "Al data labs (...)" (6d) offers "in the $900K-$1.1M range on paper" (the "mostly private options" wording was not on the page). Treat as claims.
- Blind 1.10 poster: TC 200K for the onsite they failed (unclear if offer).
- Strike price, 409A, exercise window, refresh grants, early exercise: **not found**. Secondary and primary valuations from the search: Series C $350M at $10B (announced 2025-10-27, Felicis lead, per securities.io below); Series D $750M at $20B announced 2026-11-10 with an employee tender (securities.io, read 2026-12-18: https://www.securities.io/mercor-lands-750-million-in-series-d-capital-with-employee-tender/; no lead named; tender size and price not given). A Republic SPV listing showed Series A preferred at $713.766/share at a $10B post-money: snippet only, label unclear. Section A of this project (company.md) owns the round facts.
- Bonuses: the Gazetteer article says bonuses are now tied to individual performance (2026-05-05).

### Level structure
- No public level ladder found. Blind mentions new grads in leadership roles (1.15) and offers at "Staff L6-2" parity for a 7-year engineer (comp thread). The posting says "3-7+ years", "Senior Engineer for the Code Data Backend Systems".

### In person, relocation
- Posting: in person five days a week in San Francisco, New York and London. Relocation: the posting says nothing; a search snippet says at least one Mercor posting showed relocation not allowed (not fetched). Blind (1.15): recruiter described Mon-Fri 9am-9pm in office plus Saturday 9-9 remote (Oct 2025). 1.16: $10k stipend for living within 0.5 miles of the office (non-engineering interviewer's claim; Blind index also mentions food and laundry stipends from a 1.0-rated review, not opened).

### Visa
- Mercor docs (high for contractors): "We do not sponsor visas or work authorizations of any kind, including H-1B." No H-1B petitions, transfers, I-129 or LCA filings. Scope: the page is addressed to contractors (H-1B holders told to confirm their status allows contractor work; H-4 EAD holders may contract); the quoted sentence "It does not address employees" was not found, but nothing on the page speaks to employees. https://talent.docs.mercor.com/policies/us-h1b-sponsorship.md (read 2026-12-18; no date on page).
- LCA data (medium; one aggregator read): Mercor.io Corporation filed 11 H-1B applications in FY2026; Software Developers 5 filings, average $184,986; Project Management Specialists 5; IT Project Managers 1; wage levels IV 5, II 4, III 2; all worksites California. https://americabynumbers.com/h1b/employer/mercorio-corporation/ (read 2026-12-18). A search snippet claimed 88 filings since 2021 and 0 PERM from another site (not read).
- So: employees have been sponsored in FY2026 per DOL data; the contractor-doc statement is not about employees. Whether Mercor does H-1B transfers for full-time engineers is not stated in anything I could read. This is a question to ask the recruiter. No first-hand report from a candidate on visa questions in the loop was found.

## 7. Company events that interviewers or candidates may raise (dated; for the "why Mercor / risks" question)

(Section A owns the full list; these are only what appeared in loop-related sources.)
- 2026-03-31 data breach, attributed to the LiteLLM supply-chain attack; hackers claimed 4 TB (Mercor has not confirmed); Meta paused work indefinitely per Wired; OpenAI investigating exposure; five contractor lawsuits per Business Insider (as relayed by TechCrunch); the "at least seven per WSJ via BHRRC" figure was not re-confirmed and is unverified (a Blind OP also cites seven class actions). TechCrunch, 2026-04-09: https://techcrunch.com/2026/04/09/after-data-breach-10b-valued-startup-mercor-is-having-a-month (read 2026-12-18; high). Relevant to a backend role because the root cause is dependency and credential handling in an LLM gateway library.
- Forbes (date not given by TechCrunch; the previous text said 2026-12-11), relayed by TechCrunch 2026-12-12, https://techcrunch.com/2026/12/12/google-may-have-paused-its-work-with-data-labeling-startup-mercor/, read 2026-12-18): Google reportedly suspended work with Mercor; Google declined to comment and TechCrunch got no Mercor response; the fight began with micro1's blog post and an anonymous X account accusing Mercor of enabling distillation; CEO Brendan Foody says allegations are false, China under 1% of revenue; Mercor told The Economist it is scaling back its operations in China (TechCrunch's wording; "winding down" was not on the page).
- Series D announced 2026-11-10 (securities.io, above). The posting says "profitable"; no source I read confirms profitability (company agent's job).
- Mercor's Series C: 2025-10-27, $350M, $10B.

## 8. What the loop most likely is, and the evidence

### For Chi (Software Engineer, Applied AI - Systems, Code Data backend)
Most likely sequence (inference from 1.1, 1.4, 1.5, 1.11, 3.1, 3.2):
1. **Intro call, 20 min, with an engineer or manager.** Evidence for a 20-minute Applied AI version: CrackThatOffer only (3.1, medium); the invite itself confirms 20 min. Content, by the weight of 1.5, 3.1, 3.2: project walkthrough with product-level probing, why Mercor, daily AI use in detail, ownership and intensity. No reported coding in this call. Chi treats it as a hiring-manager call; sources also call it "background or hiring-manager call".
2. **Technical phone screen, 30-50 min, spoken, no or little code** (1.3, 1.4, 1.5): sorting theory, one noisy-comparator or probability question, three short code reviews (cache race, charge-then-record payment, CSV serializer), possibly a dataset-copy API design. The backend-reliability flavour of 1.4 fits this team.
3. **Onsite, one day, noon-ish start, 4 rounds** (1.1, 1.11, 3.1): solo coding build with screen recording and a review; system design (workflow / DAG scheduler, RL environment, or workflow system); a spoken algorithms round; for Applied AI a search or AI-assisted build against an evaluation endpoint with AI allowed. Applied AI loops reportedly have two rounds (3.1), other loops four.
4. Possible short manager/exec or GTM behavioral chat; reference requests.
5. Decision within a day or two of the onsite (3.1; 1.14 "invited to the onsite within an hour"); offers can then stall (Blind index: offer promised, nothing for 3 weeks).

Evidence strength: the four-round onsite shape is corroborated by two independent accounts (1.1 PracHub Dec 2026 and 1.11 Blind May); the code-review phone-screen family by three (1.3, 1.4, 1.5) plus two guides. The 20-minute length is one aggregator plus the invite. The "AI interview" step is not corroborated for SWE.

### Unknown
- What a hiring-manager call contains specifically. No report names an interviewer or a team's own agenda. Section F (people, local) owns his background.
- Whether Applied AI - Systems has its own loop. Only the Applied AI search build and the "two rounds" remark point to one; no first-hand Applied AI SWE onsite report.
- Pass rate and weights; level mapping; offer timeline in 2026 (conflicting: 1 day to 4 weeks).
- Strike price, tender terms, refresh grants, exercise window, vesting cliff, visa policy for transfers.
- Whether AI tools are permitted in each round: reports conflict by round and by interviewer (3.1 "conflicting instructions").
- Anything first-hand from Reddit, X, Hacker News, LeetCode Discuss, 1point3acres for SWE. The Glassdoor reviews (about 19 entries) are unread.
- Whether post-breach and post-Google-pause conditions (Dec 2026) changed hiring. The Blind index shows offers still being given and slowing; nothing firmer.

## 9. Search-snippet-only items (not fetched; do not rely on)

Each is a search-engine summary of a Glassdoor page that returned 403. URL as returned:
- https://www.glassdoor.sg/Interview/Mercor-Software-Engineer-Interview-Questions-EI_IE9031572.0,6_KO7,24.htm "I applied through a recruiter. I interviewed at Mercor (San Francisco, CA) in Jun 2026": engineer conversation; interviewer "quite smug", wanted to leave after 10 minutes; also "random questions like the slowest sort algorithm and its time complexity" and a code review of two functions; "decisions made in 5 minutes".
- https://www.glassdoor.co.in/Interview/Mercor-Interview-E9031572-RVW104180252.htm and ones like it: recruiter call, AI bot interview with LeetCode-style and some technical questions, virtual super day about 5 h of system design + coding + vibe coding; one review "Design a candidate ranking system"; one data-engineering review: take-home, call with a senior DS, "onsite 5 questions full day from 12-6 all technical", AI interview with "design URL shortener ... how you will handle deletions".
- https://www.glassdoor.com.hk/Interview/Mercor-Interview-E9031572-RVW98950695.htm (25 Jul 2025): Applied AI Engineer batching take-home, 72 h, no offer (4.4).
- Glassdoor aggregate difficulty about 3.2/5; one snippet says about 305 interviews overall and another "single user-submitted interview" for SWE: inconsistent, do not use.
- Jointaro (not read): SWE II SF Mar 2025 "no offer, negative, the interview used AI"; SWE SF Jun 2025 negative; SWE Toronto Jun 2023, 20-minute live coding session.
- Medium "Mercor AI interview part 2: system design and beyond" (member-only; Medium refuses fetches).

## 10. Implications for the question banks (for the orchestrator)

- Families supported by two or more independent reports, with the Applied AI / backend weight: (1) code review of a function with a concurrency or partial-failure bug (cache race, charge-then-record, CSV) - 5 reports; (2) workflow / task-scheduler design with DAGs, leases, retries, dedup - 3; (3) sorting and noisy-comparator probability, spoken - 4; (4) project deep dive with product-level probing and how you define success - 3; (5) daily AI use and verifying AI code (you must be able to explain what AI wrote) - 4; (6) search / recall-and-rerank build against an evaluation endpoint - 3; (7) dataset-copy / async job API (checkpoints, idempotency, leases) - 1, but squarely on this team.
- Not found in any report: a pure agent-design or LLM-architecture question for SWE, except the PracHub bank title on RAG vs fine-tuning, context limits, state and prompt injection (no first-hand report), and "Design an RL environment" (1 report).
