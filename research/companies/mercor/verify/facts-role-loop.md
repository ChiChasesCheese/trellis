# Verify log: role_team.md and loop.md (read 2026-12-18)

Columns: claim as written | what the source says | URL | action.
people.md: 10 corrections (details stay in that file).

## loop.md

| claim as written | source says | URL | action |
|---|---|---|---|
| 1.3 cache review: "under concurrency the computation can run repeatedly"; function named `expensive_computation` | "concurrent calls could make the cache ineffective"; function name not on page | prachub 30-minute rapid-fire page | rewritten |
| 1.3 "Stripe payment integration" | "asked to add a Stripe integration" | same | reworded |
| 1.4 role/outcome | "Software Engineer (fullstack round, per the author)", listing says "In progress", author says passed; written from memory | prachub half-hour online round | added |
| 1.5 "Was the key decision made by your system or by something upstream?" | "was this decision made by your system or upstream?"; also "How do you define 'it worked'?"; no tool names given | prachub product-focused recruiter screen | quotes corrected |
| 1.5 "design a sort slower than O(n^2)"; "GIL, check-then-act" | "slower than n!" by enumerating permutations; dict question on concurrent reads/writes; GIL wording not on page | same | corrected |
| 1.8 "first canceled by Mercor"; "Chaotic from the start" | first interview canceled (by whom not stated); third prompt not described; phrase not on page | prachub canceled page | corrected, phrase removed |
| 1.9 "candidates were removed" | one candidate kicked out after others said they had booked the room | prachub MLE onsite | corrected |
| 1.10 Blind: "about an hour", "test on dummy inputs", "employees lacked clear answers about why they work at Mercor", "AI wrote most of it" | not found on page; page says no AI for Q1 (OP "No"), "use ai to quickly vibe code", reviewer asked nothing on approach, code OP didn't understand | https://www.teamblind.com/post/mercor-experience-vv02w0gy | rewritten; unverified items marked |
| 1.11 "No replies" | two replies (May 22, Aug 13), both only questions; second URL not read | https://www.teamblind.com/post/any-experience-with-mercor-onsite-for-swe-d0mt8upn | corrected; "independent" confirmation withdrawn |
| 1.12 commenter describes Mercor | no commenter names Mercor; Zip-tagged commenter speaks of "other companies" | https://www.teamblind.com/post/hows-mercor-onsite-interview-like-r8sg0tnn | demoted to low; "repo set up" and "don't use LeetCode" not confirmed |
| 1.14 DS report "a written component" | four rounds; written modeling section; product-sense interview; "updated Sep 2026" not on page | https://www.aced.io/companies/mercor | corrected |
| 1.15 "recruited for a higher-level role"; recruiter quote | OP paraphrases recruiter ("it's a 996 work culture"); phrase "higher-level" absent; commenters Block/CrowdStrike/Scale AI as stated | https://www.teamblind.com/post/mercor-996-work-expectation-g0fkaxzk | corrected |
| 1.17 "for all Mercor employees"; WSJ link | quote is "commitment to weekend availability is important"; OP cites seven class actions; no WSJ | https://www.teamblind.com/post/mercor-work-life-balance-wdgyui3f | corrected |
| 1.13 "Mercor final dumb af": database analysed by hand | index snippet only says "dumbest final I've ever had to do" | https://www.teamblind.com/search/Mercor | claim removed |
| 6 comp: Blind index offers, "mostly private options" | snippets confirm 300k+2M/4yrs, 150-200k+2M/4yrs, "$900K-$1.1M range on paper"; "mostly private options" not on page | same | corrected |
| 3.1 "20-minute version", "two rounds in one Applied AI loop", four/three rounds | confirmed verbatim; "about fifty reports, late 2025 to late 2026"; "excludes marketplace AI interviews" not re-confirmed | https://crackthatoffer.com/questions/mercor-interview-process-2026 | confirmed, caveat added |
| 3.2 "Applied AI adds a 90-min search build" | both: process text says 90-minute search build; round table says 20-90 min and "75 minutes with LLM help"; also lists agent-eval design, Tiny Shakespeare Transformer; top question titles incl. "Designing LLM Agent Evaluations and Analysing Failure Modes" | https://circlecoder.com/company/mercor/prep | confirmed, missing agent questions added |
| 3.3 "original practice exercises, not recalled prompts" | "preparation exercises, not recalled private prompts or Mercor's scoring rubric"; 46+ questions, 40 screen / 6 onsite, percentages confirmed | https://prachub.com/interview-guide/mercor-software-engineer-interview-guide-2026 | quote corrected |
| 3.4 TechInterview "says internal loop is unverified" (brief) | page makes no such statement and cites no outside sources; stages, 45-60 min phone, three design prompts confirmed | https://www.techinterview.org/post/3233477136/mercor-interview-guide/?format=md | wording corrected |
| 3.4 six-day-a-week | confirmed on guide updated 2026-07-21 and FAQ | https://www.techinterview.org/companies/mercor-interview-guide/?format=md | confirmed |
| 3.4 DesignGurus, Nora | confirmed (HackerRank claimed there; "no official loop" stated; Nora 5 stages incl. 45-60 HM, 30-45 founder) | designgurus / norahq URLs | confirmed |
| 3.5 recordings "not sold or used to train AI models" | "We do not sell your interview data"; "will not be employed to train AI models"; may be used to evaluate interviewers/improve platform; ~20 min, 3 retakes, HMs see retake count | https://talent.docs.mercor.com/how-to/prepare-for-ai-interview | quote corrected |
| 6 Levels.fyi $755K = 300+395+60; vesting 25%/yr over 4 yrs | confirmed; sample size not shown; "annualized" not on page | https://www.levels.fyi/companies/mercor/salaries/software-engineer | confirmed, "annualized" removed |
| 6 Blind Mercor vs Coupang | $280k base + $500k/yr options = $780k, AI security team, ~7 yrs, chose Coupang | https://www.teamblind.com/post/mercor-vs-coupang-staff-l6-2-vs-roblox-ic4-35h246al | confirmed |
| 6 visa: "It does not address employees" | page is contractor-oriented; that sentence not found; LCA data confirmed: 11 FY2026 filings, 5 Software Developers avg $184,986, levels IV 5 / II 4 / III 2, all CA | https://talent.docs.mercor.com/policies/us-h1b-sponsorship.md ; https://americabynumbers.com/h1b/employer/mercorio-corporation/ | softened |
| 7 breach: "at least seven per WSJ via BHRRC"; "hackers claimed 4 TB" | TechCrunch: five suits per Business Insider; 4 TB unconfirmed by Mercor; Meta pause per Wired | https://techcrunch.com/2026/04/09/after-data-breach-10b-valued-startup-mercor-is-having-a-month | seven marked unverified |
| 7 Google pause: "2026-12-11 Forbes"; "winding down China" | TechCrunch 2026-12-12 gives no Forbes date; Mercor told The Economist it is "scaling back" China; Google declined comment | https://techcrunch.com/2026/12/12/google-may-have-paused-its-work-with-data-labeling-startup-mercor/ | corrected |
| 7 Series D / Series C | confirmed: 2026-11-10, $750M, $20B, lead not named, employee tender; C 2025-10-27 $350M $10B Felicis | https://www.securities.io/mercor-lands-750-million-in-series-d-capital-with-employee-tender/ | confirmed |
| 2 Gazetteer 2026-05-05 | confirmed (survey ~200 staff early Dec 2025, 2 a.m., scores fired, bonuses tied to individual performance, early hire left weeks before vest; no in-office policy) | https://sf.gazetteer.co/new-troubles-at-mercor-infighting-face-time-slavery-and-inhumane-working-conditions | confirmed |
| 1.1, 1.2, 1.6, 1.7 | confirmed (dates, rounds, "I passed" / "I didn't go" / header "Offer"; 1.7 Nigeria, offer) | prachub pages | confirmed |
| Loop 8 step 1, section 5 | inference from reports; no first-hand Applied AI HM call found; kept labelled INFERENCE | n/a | unchanged |

Not readable (unchanged, unverified): Glassdoor snippets (403), Jointaro, interviewquery, Medium member post, 1point3acres, second Blind URL for 1.11.

## role_team.md

| claim as written | source says | URL | action |
|---|---|---|---|
| 1.2 comp: "Modal also appears once in P6" | P6 has only "multimodal"; Modal is in P1, P3, P8, P12 | catalog/raw/official_jd.md | removed |
| 1.1 table: Ashby team, posted dates, comps for P1-P14 | all match official_jd.md (P13 2026-12-16; 11 of 14 top at $500K) | official_jd.md | confirmed |
| 1.3 stack counts | recount: presence/absence all hold (P1 no Python/Go/Postgres/AWS; Kafka in no posting; P8 Python 2, Temporal 2); plural-form counts for container/sandbox differ | official_jd.md | note added |
| 1.2 org tree, "P1, P3, P9, P13 overlap" | Ashby fields agree with the table; overlap remains INFERENCE (P3 text names an "Environments Infrastructure team", P13 "distributed state machines, not pipelines") | official_jd.md lines 243, 1445 | kept as INFERENCE |
| 2.3 repo ownership by Code Data | no source assigns any repo to Code Data; Mercor-io has only the terminal-bench-3 fork (of harbor-framework/terminal-bench; README: hosted by Stanford and Laude Institute, no Mercor mention); tbench.ai call 2026-03-05 does not mention Mercor | https://github.com/Mercor-io/terminal-bench-3 ; https://www.tbench.ai/news/tb3-contribution-call | caveat strengthened; purpose still unknown |
| 2.2 I "2.5 million expert hours in Q2" | "2.5 million expert hours in Q2 alone"; no year; page dated 2026-12-18 | https://sequoiacap.com/podcast/how-rl-environments-are-built-and-why-they-re-your-ai-moat | confirmed as inference |
| 5 blog: 26.6% via Applied Compute "about 2,000 cases" | Sequoia: "4.7% to 26.6%", "APEX Agents (1,800 tasks)", GLM 4.7; ZenML: 1,928 training tasks, 397B, held-out 480 tasks 16.11% to 27.29%; no 26.6%; no post date or title text | https://www.zenml.io/llmops-database/scaling-reinforcement-learning-for-long-horizon-knowledge-work-agents | corrected; blog dates remain search metadata (unverified) |
| 5 APEX-SWE: 13 authors "Mercor + Cognition"; 40.5% | 13 authors, names only; Claude Opus 4.6 40.5% Pass@1; v1 2026-01-13, v3 2026-03-23; n=100+100, dev set 50 | https://arxiv.org/abs/2601.08806 | affiliation claim marked unverified |
| 5 APEX-Agents | 24 authors; 480 tasks; best Pass@1 24.0% Gemini 3 Flash; v1 2026-01-20, v3 2026-02-23 | https://arxiv.org/abs/2601.14242 | numbers added |
| 5 APEX-v1-extended | 4 jobs, n=400, GPT-5 67.0%, v1 2025-09-30 | https://arxiv.org/abs/2509.25721 | confirmed |
| 5 CoworkerBench | abstract: 100 tasks, submitted 2026-11-26; 566 checks from repo README | https://arxiv.org/abs/2611.36650 ; repo README | confirmed |
| 2.2 Terminal-Bench 93 / 229 / 89 | "93 contributors creating 229 tasks ... we selected 89" | https://arxiv.org/html/2601.11868 | confirmed |
| 2.2 SWE-Bench Pro 1,865 problems, 41 repos, 11/12/18 split | confirmed; per-split problem counts (858, 276) not in abstract, not re-confirmed | https://arxiv.org/abs/2509.16941 | note |
| 2.2 SWE-Lancer 1,488 tasks, $1M | abstract: "over 1,400", about $1M | https://arxiv.org/abs/2502.12115 | softened |
| 2.2 SWE-Universe 807,693; 78.44% vs 77.81% on 320 PRs; layer caching | confirmed | https://arxiv.org/html/2602.02361 | confirmed |
| 2.2 daVinci/OpenSWE 45,320, 12.8k repos, 64 nodes, $891K | confirmed in abstract | https://arxiv.org/abs/2603.13023 | confirmed |
| 2.2 SWE-Factory 671 issues; SWE-smith 50k/128 repos | confirmed (337 valid and $0.047 not re-checked) | arxiv 2506.10954, 2504.21798 | partly confirmed |
| Foody RL environment definition (worlds, apps, tasks) | confirmed | Sequoia URL | confirmed |
| 6 JD mapping D1-D7, R1-R11, N1-N3 | all quotes verbatim against posting P1 | official_jd.md lines 8-120 | confirmed |
| 6 JD mapping completeness | rows missing for About Mercor claims, role charter, QC sentence, "own with observability dashboards", backend-depth war stories, review culture, benefits, location | official_jd.md | rows M1-M9 added |
| 3.3, 4.3, 4.4, 4.5 designs; "Docker-in-Docker costs" | INFERENCE, no source; labels kept; Docker-in-Docker point not sourced | n/a | left labelled; unverified |

Not readable (unchanged): mercor.com pages, work.mercor.com, gated HF cards, Temporal numeric limits, blog titles/dates.
