# Verification log: Mercor HM/HR and agent question banks (verifier, 2026-12-18)

Files checked: `catalog/raw/hm_hr_questions.md`, `catalog/raw/agent_questions.md`. Verifier did not write them. Method: pages fetched
(curl with a browser user agent, WebFetch, a text mirror for Mercor's own blog which returns 403 to curl and WebFetch), text extracted,
each quoted prompt searched in the page text. Search snippets were never used as evidence. Web searches used: 10 of 50.
people.md: 0 corrections (not touched).

## 1. Prompt sampling (45 prompts or claims opened; 7 not found)

Found and confirmed (source URL, all read 2026-12-18):
- Aced Sierra questions page https://www.aced.io/guides/sierra-agent-engineer-interview/questions : "Tell me about yourself" (134 answers), "most proud of" (60), "Tell me about your past projects", "Explain how RAG works", "Design an AI agent for a streaming service", "conflicting priorities", "explain a technical concept to a non-technical person", "Tell me about a time you failed" (7).
- Aced Sierra experiences https://www.aced.io/guides/sierra-agent-engineer-interview/experiences : "Why are you leaving your company"; staff-level breadth, timelines, delegation, status, delivery.
- https://www.aced.io/experiences/sierra-ai-senior-ai-engineer-interview-087f4e : "Why do you want to work at Sierra".
- Aced OpenAI experiences https://www.aced.io/guides/openai-software-engineer-interview/experiences : "Why do you want to work at OpenAI" in 5 entries (the earlier note said the page says four; five entries carry it), "Why join OpenAI", disagreement with your manager, most technically complex project, role-placement walk, difficult problem.
- https://www.aced.io/questions/5838/why-cursor : "Why do you want to work at Cursor", 45-min informal chat, 8 to 9 hour remote onsite.
- https://www.aced.io/questions/6471/describe-genai-project-experience : GenAI project; LangChain FDE report about background, customers, AI projects.
- Eugene Yan https://eugeneyan.com/writing/how-to-interview/ : error analysis, hard trade-offs, safeguards, done differently, eval harness, predefined thresholds, "inclined to hire".
- Holloway https://holloway.com/g/equity-compensation/sections/questions-candidates-can-ask : fully diluted, 409A, liquidation preference, 90 days, early exercise, "How long will the company's current funding last".
- Aced Anthropic guide https://www.aced.io/guides/anthropic-software-engineer-interview : "Which of Anthropic's values", critiques, ethical risks of agentic AI, "ship a feature that costs customers more", data safe and private, feedback difficult to hear, approach turned out to be limiting, disagreement with another team, technical decision wrong, team environment, resume company by company, distinctive, decision make differently, move from previous role.
- Hello Interview https://www.hellointerview.com/guides/anthropic/senior : conflict with coworker, critical feedback, conflict between teams, changing a colleague's opinion, changed your mind, stock falling to zero.
- Aced Anthropic experiences https://www.aced.io/guides/anthropic-software-engineer-interview/experiences : outside job description, cross-functional team, "Why do you want to work at Anthropic" x3 and "Why Anthropic" x1, agent building exercise, nontechnical values interviewers, uncomfortable questions, other offers.
- KORE1 https://www.kore1.com/ai-agent-engineer-interview-questions/ : finished, step fourteen, MCP, stranger email, "Often, yes" for payment backgrounds.
- Sierra https://sierra.ai/blog/the-ai-native-interview : agency, "OK to cut your scope", "strengths, not just an absence of weakness".
- Aced Mercor report https://www.aced.io/experiences/mercor-software-engineer-interview-d5257b : RL environment, dedup, confusing.
- techinterview.org Mercor guide: the three design prompts and the AI interview round.
- Zeli repost of the HN story https://zeli.app/story/49162299.md and HN item https://news.ycombinator.com/item?id=49162299 (via hn.algolia API): Coinbase quote "the cost of identifying what to build, verifying it's correct, and getting it out safely becomes the limiting factor"; the Anthropic commenter ("nothing was on the topic how do you work with LLMs").
- Mercor PracHub pages (WebFetch): technical screen (charge-then-record, "would a retry charge twice?", multithreaded cache, CSV serializer, dataset-copy API), recruiter round (all questions in section 3 of agent_questions.md), virtual onsite (task scheduler, DAG scheduler, noisy comparator, search 75 min auto-graded), job-scheduler prompt with 4 follow-ups, DAG-scheduler prompt with 3 follow-ups.
- Mercor posts via text mirror (https://r.jina.ai/ + URL; the posts return 403 to curl and WebFetch): 2.5 million workloads a week, 241 models, p90 82% waiting; $7.18 to $2.26 per alert; two nines vendors, Kafka migration, no Temporal, parity tooling; weighted tier 80%.
- Primary numbers: GKE blog (44s-85s to 1.1s-8.8s; 7.5 min to under 10 s; 18,312 to 5,869); EvilGenie tables (0.7%/2.1%/0%, 20.7%, ambiguous set n=9, 30% holdout); OpenAI SWE-bench Verified page (59.4%, 138, 35.5/18.8/5.1, 74.9% to 80.9%) and Pro page (~30%, 27.4%/34.1%, retraction); Anthropic evals (0% pass@100 sentence, CORE-Bench 42% to 95%); SWE-smith ($1,360, 295 GB, 50-150 TB); SWE-rebench (21,336 tasks, 3,468 repos, four stages); SWE-Gym (2,438); Terminal-Bench (about three reviewer-hours per task); Dockerfile task (all 100 tests, only Conda).

## 2. Changes made (claim as written -> what the source says -> action)

hm_hr_questions.md
1. S9 "page undated; I took 2025-07-10 from press snippets" -> the page header reads "Last updated" with HTML time 2025-07-10 (https://www.anthropic.com/candidate-ai-guidance) -> confirmed, caveat removed (ledger and H27).
2. H03 count "OpenAI 5 listed entries - page says four" -> five entries carry the question (https://www.aced.io/guides/openai-software-engineer-interview/experiences) -> kept 13 as a floor, added Mercor and Anthropic FDE.
3. H17 "Coinbase detail from an HN summary only (original 403)" -> original still 403; the quote and the AI-fluency-across-the-loop claim are confirmed by https://zeli.app/story/49162299.md -> added S43; also added Elicit's hiring-side post (https://elicit.com/blog/engineering-interviews-in-the-era-of-agents, 2026-03-30) and the first-hand Mercor "How do you use AI day to day?" question.
4. H04 "No verbatim report found" -> wrong: https://www.aced.io/guides/openai-forward-deployed-engineer-interview has "Why forward deployed engineering specifically, and why now?" and "Have you used the OpenAI API before, and what did you build with it?"; Mercor recruiter round has "What's your understanding of what Mercor does? Why do you want to join?" -> corrected, confidence low to medium.
5. H08 "Tell me about a time you made a bold and difficult decision" [S6] -> not on S6 -> removed.
6. H09 "How do you deal with ambiguous situations?" [S6] -> not on S6 -> removed.
7. H11 "Tell me about a time when you faced a conflict while on a team" [S6] -> not on S6 -> removed.
8. H13 "Tell me about a time when you received negative feedback and how you handled it" [S6] -> not on S6 (S6 has "feedback that was difficult to hear") -> removed.
9. H16 "Describe an experience working in a cross-functional team" [S6] -> not on S6; S7 has "Tell me about a time you led a cross-functional team" -> replaced.
10. H19 "What's your approach to prompt engineering?" [S2] -> not on the Sierra list -> removed.
11. S1 quote "system understanding and production readiness" -> the page says "system understanding" and "the path to production"; "production readiness" is not there -> corrected (section 2 and H19).
12. H19/H21 ethics and safety (Anthropic-only, applied to Mercor by inference) and KORE1 vendor questions -> confirmed present on S6 and S29; the Mercor application stays inference, marked.
13. Section 3 / section 10 "Mercor: no first-hand report of an HM or intro call" -> a Mercor recruiter-round report exists (PracHub, May 2026) -> added to section 3 and to H01, H03, H06, H17, H24.
14. R1 "no verbatim recruiter wording in a read source" -> S6 (read) has "What are your compensation expectations, and where are you based?" and three more recruiter-screen questions -> added; R1 and H29.
15. R6 references "not read" -> S6 says Anthropic may request references early, from a former manager and a close coworker -> added.
16. R7 non-competes/IP "unverified background" -> read the statute text: Business and Professions Code 16600 and Labor Code 2870 (https://california.public.law/codes/ca_bus_and_prof_code_section_16600, https://california.public.law/codes/ca_lab_section_2870) -> replaced with the statutory text and a flagged practical inference.
17. R9 other processes -> S7 report: recruiter fast-tracked a candidate with other offers -> added.
18. Missing families added: H28 difficult stakeholder (top question on the Sierra list, 107 answers), H29 recruiter motivation screen, H30 explaining to customers, H31 does AI fit this problem, H32 strengths and weaknesses, H33 leading AI adoption, H34 confidential data (derived), H35 interviewing others (derived); frequency table rows 28-35 added; sources S38-S43 added.
19. Not verified and left as they were, marked: Blind "what would your manager say" (search snippet only); R8 transfer advice; H34 and H35 prompts are derived, no report.

agent_questions.md
1. `oai-verified` title "Why we no longer evaluate SWE-bench Verified" -> page title is "Why SWE-bench Verified no longer measures frontier coding capabilities" (URL slug differs); numbers confirmed -> corrected.
2. EvilGenie numbers "via summary, medium" -> tables read: unambiguous n=145, ambiguous n=9 (the "22-44% on ambiguous" figure rests on 9 problems) -> upgraded, n=9 caveat added.
3. SWE-Gym and SWE-rebench "search summary only, low" -> arXiv 2505.20411v2 says 21,336 tasks from 3468 repositories, four stages; arXiv 2412.21139 says 2,438 instances -> upgraded to high.
4. SWE-smith numbers "first 100,000 characters only" -> $1,360, 295 GB, 50-150 TB confirmed in the text read -> kept, note added.
5. GKE numbers "vendor blog benchmarking its own product" -> numbers confirmed exactly; the vendor caveat stays.
6. Mercor post numbers -> confirmed (see log above).
7. X4 "Vercel bank? partial" -> kept; SKILL_MAP D3 and P13 exist; the single-flight card is cited under P13.
8. X14 "Vercel bank? no" -> partial: `sr-craft:src-migrations` is cited under B4 -> corrected.
9. X18 "Vercel bank? no" -> partial: K3 receives and verifies webhooks, with webhook-delivery cards cited -> corrected.
10. Other "Vercel bank?" cells checked by grepping SKILL_MAP.md and reading leaf titles (D3, D4, D8, D9, P1, P2, P5, P8, P9, P11, P12, P13, S2, S5, S7, E5-E7, Y3, Y4, Y7, G4, B4, N6, O1-O3, O5, I1, I2, I4, I5, I8, I9, R2, R5, F1, C3, C7, T1, T11, V4, Q6, K3): all cited ids exist and mean what the file says; "no" claims for X8-X12, X15-X17, X22, X27, X29, X33, X37 stand (no hits for reward hacking, hidden tests, contamination, synthetic, backfill, Airflow, CUA, isolation levels).
11. prac-m-onsite outcome "Offer, author did not join" -> page metadata says Offer but the author says they did not proceed because of fatigue and personal circumstances -> reworded.
12. Writers' sample-size caveat on the Mercor scheduler prompts (paraphrase, one aggregator) -> confirmed; the pages are paraphrases and the guide says its bank is original practice questions; kept.
13. X12, X22, untagged strong-answer bullets (fencing token, single-flight, Terraform, ranking, probability) -> engineering synthesis, already declared in section 0; left, not sourced. "RCCA" is still undefined on any page.
14. Families added: X39 AI interview and hireability score, X40 fraud and gaming by contractors, X41 human tagging and rating platform (Snorkel onsite, read), X42 enterprise deployment scenario, X43 benchmark literacy, X44 Kafka semantics; ranking and posting-map rows added.

## 3. What stayed unverified or unreachable
- Mercor-specific hiring-manager call content: none exists in a readable source. Glassdoor 403 on every Mercor page; Blind and Reddit not readable; Exponent/Interview Query refuse.
- The Coinbase post itself (403); the Persona fraud post (403); PracHub Scale quality-pay prompt (title only in search); Dataford Mercor page (not opened).
- The legal statutes were read from a mirror (california.public.law), not leginfo (403).
- Not re-opened: PracHub solo-challenge, super-day, guide and Anthropic infra pages; 1Point3Acres pages; field-guide repo files; the Alibaba Cloud article.
