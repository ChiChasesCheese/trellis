# Unit `industry`: the human-data and evaluation industry, and the public facts about Mercor, as a new branch of `industries`
Nodes the writer will own: all NEW under a new top node `industries:human-data` (order 4, core). Existing neighbours read for shape: `industries:freight`, `security`, `enterprise-ai` (value chain, core terms, where software matters, `<industry>.players.<co>`). Node list: `human-data.ladder`, `.demand`, `.pricing`, `.money`, `.numbers`, `.terms` (`.env`, `.grader`, `.rollout`, `.hacking`, `.post-training`, `.bench-health`, `.agreement`, `.calibration`, `.misuse`), `.software` (`.matching`, `.fraud`, `.qc`, `.task-pipelines`, `.fleets`, `.payouts`, `.security`), `.outlook` (`.insourcing`, `.synthetic`, `.concentration`, `.labor-law`, `.volatility`, `.benchmark-credibility`, `.governance`, `.geopolitics`, `.direction`), `.players` (`.surge`, `.scale`, `.turing`, `.handshake`, `.micro1`, `.invisible`, `.snorkel`, `.legacy-small`, `.prime-intellect`, `.mechanize`, `.deeptune`, `.mercor` with children `.business`, `.money`, `.funding`, `.history`, `.leaders`, `.products`, `.engineering`, `.security-2026`, `.dec-2026`, `.litigation`, `.workforce`). YAML at the end.
Leaves: 52 (IN01-IN52; IN52 was added by the checker; they map to 55 skeleton nodes, because IN40 holds three player nodes and the Mercor leaves hang under the parent node `players.mercor`; parent nodes `terms`, `software`, `outlook`, `players` carry no card). Points: about 203 counted from the leaf lists; by the coverage lines about 22 are taught by an existing card, about 21 mentioned, about 57 absent, the rest are marked absent as a block or owned by a sibling unit (`x-fleet-tasks`, `x-know`). Points to write: about 165, as roughly 50 cards (see the table; five term leaves, IN09, IN10, IN11, IN14 and IN28, write nothing because every point is taught or owned elsewhere). Points already taught: about 25 (counts are from a script over the leaf lists and are approximate).

How I read the material. Research read in full: `catalog/raw/industry.md` (sections 0-7), `catalog/raw/company.md` (sections 1-8), `COMPANY_BRIEF.md`, and the rows of `agent_questions.md` and `role_team.md` that name Mercor's published engineering (X5, X8, X13, X26, X39, X40, role_team sections 1.1 and 5). Cards: every card cited below was opened and its answer read; the points I mark `taught` were checked against the card text, not against its title. Card ids are `<domain>:<file name without .md>`; `vercel-deck:` is `vault/interviews/companies/vercel/deck/cards`. The `industries` domain holds eleven cards (freight 5, security 4, enterprise-ai 2) and none about this industry, so every leaf here is new; the *concepts* the industry uses are mostly taught elsewhere in the vault (RLHF, RLVR, verifier, reward hacking, pass@k, contamination, saturation, kappa, sandbox isolation), and this unit does not teach them a second time: a term leaf writes only the industry's usage, the named numbers and the confusions, and points to the owning card. What the vault lacks completely: who the vendors are and how they differ, how the money is counted, why demand moved, what the numbers are worth, and every Mercor fact.

**Rules that apply to every leaf in this unit (from `CARDS_TASK.md` and `MAP_TASK.md`):**
- Public cards. No card says anyone is interviewing anywhere, and none says "Mercor asks". Mercor appears as one `players` entry and as a named example with its own numbers. Culture reports, pay and visa of the target role are private-match material (units `hr-match`, `hm-*`); they appear here only as reported public facts, marked as such.
- Existing `industries` cards end with an 出处 fold; new ones do not. Each fact on a card carries its date inside the sentence and its confidence (`公司自称`, `媒体报道`, `知情人转述`, `估算`) because this is the one domain where every figure is contested. The writer reads the primary source before writing a number; where the research read only a summary, the leaf says so and the card says "据报道".
- Mercor's own pages (`mercor.com/blog`, `/docs`) returned HTTP 403 to every automated reader on 2026-12-18; the four engineering posts were read through a real browser (the research file says so for `mc-contracts`, `mc-sched`, `mc-sre`; `mc-marathon` only its first ~9,000 characters). Every other Mercor fact is from press, an arXiv paper, a docket summary or an aggregator, and its tag says which.
- Dates of the freshest facts (Google pause, second hack, congressional letter) are 2026-12-11 to 2026-12-17. A card that states them is stamped "核对日期 2026-12-18" the way `ai-industry` cards are, and the writer re-checks the five live items listed under "open facts" before writing.
- The three sibling units that write the engineering cards (`x-fleet-tasks`, `x-ops`, `x-backend`, `x-sched`, `x-know`) were told that Mercor's published numbers live in this branch. Leaf IN47 (`mercor.engineering`) is where they go; those units' cards stay general.

Order of the unit (each leaf needs only terms taught earlier or by a cited card): IN01, IN02, IN03, IN04, IN05, IN06, IN07 to IN15 (terms, order as listed), IN16 to IN22 (software), IN23 to IN31 (outlook), IN32 to IN40 (the general players), then IN41 to IN51 (Mercor, in the order `business, money, funding, history, leaders, products, engineering, security-2026, dec-2026, litigation, workforce`).

---

## IN01 · W4 · missing · home `industries:human-data.ladder` (NEW under `human-data`, title 「买方买什么：从标注到评测环境的产品阶梯」)

**Learner question** (DERIVED; the research has no reported interviewer prompt, the family is "what is this industry's product"): 这个行业的客户到底在买什么？八年里买的东西怎么一层层变了？
**What is screened:** whether the learner can say, in one breath, what a lab buys from a data vendor and why each layer needs a different checker.
**Points (all):**
1. Eight layers in the order they appeared, each with what the lab receives, typical producers and who or what grades it: generalist labelling (2010s-2022; bounding boxes, sentiment, ranking pairs; Scale, Appen, Toloka, Labelbox; majority vote and gold questions); SFT demonstrations (2022; a prompt plus an ideal response written by a person; Surge, Scale/Outlier, Turing; reviewer score); RLHF preference data (2022-; two or more answers ranked by a person; same vendors; agreement between raters); expert annotation (2024-; doctors, lawyers, PhDs, bankers write or grade; Mercor, Surge, Handshake AI, micro1; expert review); rubrics (2025-; a per-task checklist used as the reward; Surge, Mercor, Snorkel; an LLM judge scores against it); benchmarks and evals (held-out tasks with a grader; Mercor APEX, Scale SWE-bench Pro, Surge GDP.pdf; execution tests or a rubric judge); RL environments (2025-; a simulated workspace plus tasks plus a grader the model trains in; Mercor via Deeptune, Surge, Mechanize, Prime Intellect, Fleet; unit tests, state diff, rubric judge); enterprise evals and post-training (2026-; the same sold to non-lab companies; Mercor, Snorkel, Scale).
2. The thread through the table: each step moves the checker from "people agree" to "a program decides", which is why the product shifted from labour hours to authored tasks and graders.
3. The original recipe: InstructGPT did SFT on labeler demonstrations, then trained on rankings of outputs, then RL against them; a 1.3B model was preferred to 175B GPT-3 (arXiv 2203.02155; the abstract names no reward model or PPO, those are from the body, which the research did not read).
4. Why preference data did not stop at labelling: Epoch AI's "State of RL envs" (interview-based) says the main use of an environment is RL itself; one startup employee reported 10-20x more requests for RL environments than for benchmarking environments; labs that trail lean on SFT because good trajectories are easier to get than a reliable grader.
**Coverage:**
1. absent (no card lists the layers or the vendors; `ai-eng:aie-pretrain-post-train-pipeline` teaches pre-train → SFT → preference as training stages, not as products bought)
2. absent
3. mentioned: `ai-eng:aie-pretrain-post-train-pipeline` (InstructGPT: pre-training 98% of compute and data, post-training 2%), `ai-eng:aie-preference-finetuning-compare` (InstructGPT annotator ranking agreement about 73%); the three-step recipe is taught by `ai-interview:aiq-rlhf-pipeline`; the "1.3B preferred to 175B" result is absent
4. absent
**Write these:** 1 and 2 as one card (the table as a diagram plus the one-line thread; it is the map of the branch), 3 and 4 as one short card "为什么偏好数据之后是环境" (marked: point 4 is interview-based, medium). Home for both: `human-data.ladder`.
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-rlhf-pipeline`, `ai-eng:aie-pretrain-post-train-pipeline`, `ai-interview:aiq-rlvr-vs-rlhf`
**Known problems in cited cards (report, do not fix):** none found.
**Requires:** none · **Evidence:** `industry.md` 1.1

## IN02 · W4 · missing · home `industries:human-data.demand` (NEW, title 「需求为什么从通用标注移向专家，再移向环境」)

**Learner question** (DERIVED): 为什么 2024 年以后标注行业从"人多"变成"人专"，后来又从"人专"变成"环境和评测"？
**What is screened:** causal reasoning about a market, and the discipline of separating a sourced fact from an inference.
**Points (all):**
1. Generalist ranking saturates: once a model handles ordinary tasks, only a specialist can tell a correct diagnosis from a plausible one, so the buyer needs doctors, lawyers, bankers.
2. Why the experts come through a marketplace: incumbents' customers will not share workflow data that would let a lab automate the incumbent; Foody (Mercor CEO): "Their customers don't want to give them data to automate large portions of their value chains"; the knowledge in a worker's head belongs to the worker (TechCrunch Disrupt panel, 2025-10-29; high for the quote, medium for the reading). Experts earn up to $200/hour there; over $1.5M per day paid out in October 2025.
3. RL on verifiable tasks produced the 2024-25 reasoning gains (OpenAI o1 and Claude Opus 4 are named by TechCrunch 2025-09-21) and earlier methods showed diminishing returns, so labs need many tasks with a checker, not many labels.
4. Agents act on tools and computers, so a static dataset is not enough: the grader must see the final state of a simulated world; environments handle unexpected behaviour (TechCrunch's example: the agent buys too many socks).
6. (Added by the checker; follow-up "what does this mean for a marketplace vendor?", reasoning, marked 推断) Project demand is bursty and expertise-specific, so labs rent experts per project instead of employing them; and if graders and tasks can be authored by agents (IN24), the marketplace's value shifts from supplying hours to supplying judgement a checker cannot encode (IN23 point 3).
5. Labelled inference (the research's own): once a task has a machine-checkable grader, the marginal expert hour is spent writing the task and grader once, and the lab then runs it thousands of times; that is why per-task prices of $200-$2,000 coexist with per-environment contracts of $300k-$500k.
**Coverage:**
1. absent
2. absent
3. taught: `ai-interview:aiq-rlvr-vs-rlhf` (RLVR's reward from a checker, scales to millions of tasks, suited to reasoning), `ai-interview:aiq-rl-in-pipeline` (verifiable reward as a driver of reasoning models; "specific share not public"); the dated claim about o1 and Opus 4 is absent but not needed
4. mentioned: `ai-interview:aiq-verifier-design` (code and state checks), `ai-literacy:ail-agents-computer-use-vs-api`; the "grader sees the final state" point is taught by `ai-eng:aie-agent-evals-outcome-passk` (outcome over transcript)
5. absent
6. absent (reasoning; one line on the same card, marked 推断)
**Write these:** 1, 2, 3 (one line citing the owning card), 4 (one line), 5 and 6 (marked 推断) as one card: a four-step causal chain as a diagram, each step with its source tag, the inference last and marked. Point 2's quote is attributed to Foody and the date.
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-rlvr-vs-rlhf`, `ai-eng:aie-agent-evals-outcome-passk`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN01 · **Evidence:** `industry.md` 1.2

## IN03 · W4 · missing · home `industries:human-data.pricing` (NEW, title 「怎么定价：时薪、按任务、按环境、按项目」)

**Learner question** (DERIVED): 一个标注或评测任务到客户手里值多少钱？价格是按什么算的？
**What is screened:** whether the learner can place a number in its pricing model and say who stated it.
**Points (all):**
1. Six pricing models with their evidence: contractor hourly rate with the vendor adding margin (vendor keeps 30-40% of gross; Mercor pays contractors 60-70% of topline per dealroom 2026-07-06 quoting The Information; Handshake the same range; medium); pay bands for experts; per task; per environment; an exclusivity premium; a per-project fee with no list price (Surge); data-as-a-service (Snorkel since 2025, expert pay booked as cost of goods sold).
2. Pay bands, each with its caveat: Mercor up to $200/h (TechCrunch 2025-10-29); Handshake AI postings roughly $75-125/h (physics $85-110, finance $90-110, chemistry $75-100, CS PhD $75; listed rates, not payouts; the earlier Sacra "$100-125/h" is unverified) and about $55/h for students (dealroom 2026-07-24); Data Annotation (Surge) $25-50/h generalist, $75-150/h specialist as of August 2026 (Contrary); micro1 "many earn close to $100 an hour" (founder claim, TechCrunch 2025-12-04).
3. Per task commonly $200-$2,000, $20k rare and mainly complex software engineering (Epoch). Per environment: a "UI gym" replica of a website about $20k; a high-fidelity clone of something like Slack about $300k; lab contracts "often six to seven figures per quarter", $300k-$500k reported by a neolab researcher (Epoch, SemiAnalysis).
4. Exclusive deals roughly 4-5x non-exclusive, per two founders (low-medium): a lab that buys an exclusive environment does not want a competitor training on it.
5. Why cheap bad tasks are expensive: Mechanize estimates about $2,400 of RL training compute per task, so a low-quality task wastes more compute than it cost to write (Epoch, medium).
6. Surge: per-project fee, no published pricing; Meta reportedly spent $150M with Surge in 2024, a Google contract above $100M a year (Contrary, medium).
8. (Added by the checker; follow-up "what does that imply for the bill rate?", an illustration, not a reported price) If contractors get 60-70% of billings, a contractor paid $95/h (Foody's claimed average, IN27) implies a bill rate of 95 / 0.65 = about $146/h and about $51/h kept by the vendor; at the two ends of the range, 95 / 0.70 = $136 and 95 / 0.60 = $158. The card labels every input as a claim and the output as arithmetic.
7. Mercor's own billing (company.md section 1): an hourly finder's fee and a matching rate, no take rate published; first client in 2023 paid $500 a week and Mercor kept about 30% (Contrary); about 35% reported February 2024 (secondary); placement fee about 30% of first-year pay is an unverified estimate.
**Coverage:**
1-8. absent, except one reference point: `ai-eng:aie-preference-finetuning-rl-fit` states Llama 2's per-comparison cost about $3.5 against about $25 for a human-written answer (read: it is the only price in the vault for human data and it is a lab's internal figure)
**Write these:** 1 to 7 as two cards: (i) the six models in a table with "who says it, how sure" as a column (points 1, 3, 4, 5, 6); (ii) pay bands and Mercor's own billing (points 2, 7, 8), where every band is labelled listed rate, claim or estimate, and the Llama 2 comparison cost is cited as a floor from a different era. Fact-check the arithmetic on the card: the writer computes the contractor share (60-70% of gross leaves 30-40% for the vendor).
**Existing cards to read first (do not duplicate):** `ai-eng:aie-preference-finetuning-rl-fit`, `ai-eng:aie-dataset-engineering-quality-first`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN01 · **Evidence:** `industry.md` 1.3, `company.md` section 1 "How money flows"

## IN04 · W5 · missing · home `industries:human-data.money` (NEW, title 「钱怎么流：毛收入、净收入、run rate」)

**Learner question** (DERIVED; this is the first thing an interviewer or analyst checks about any vendor in the field): "Mercor 年化 20 亿"是什么意思？它和 SaaS 的 ARR 能比吗？
**What is screened:** reading a revenue claim before using it.
**Points (all):**
1. Almost every figure is a company claim or a leak to The Information or Reuters, not an audited number.
2. Gross is what the customer pays, including contractor pay; net is what the vendor keeps after paying contractors. Mercor, Handshake and micro1 report gross (contractor pay is 60-70% of it per press); Snorkel books expert pay in cost of goods sold, so its $375M is not comparable with them.
3. The arithmetic: a $2B gross run rate with 60-70% to contractors is about $600-800M net (the TNW/The Information estimate); the writer computes both ends (2.0 x 0.30 and 2.0 x 0.40).
4. Run rate is the latest period times its multiple, a projection, not revenue earned; "$500M on track" (October 2025) is a projection, "H1 2026 gross revenue $614M" is a period figure, and the two are different kinds of number.
5. The same company reports different counts: 30,000 contractors managed (October 2025), more than five million experts "joined" (sign-ups), 100,000+ freelancers (60 Minutes 2026-10-04), a weekly-active figure of 30k from a low-confidence source; daily payouts $1.5M+ (October 2025), $2M+ (TechCrunch 2026-03-31), "over $5M" (the job posting, November 2026), "more than $6M" (Foody post, 2026-10-05, single source). Different dates and definitions; never divide one by another.
6. Valuation per revenue: about 25-33x net revenue (TNW arithmetic: $20B over $600-800M), about 7x the $3B gross run rate (20/3 = 6.7).
8. (Added by the checker; follow-up "so what does the vendor really earn?", general accounting, marked as such) The vendor's 30-40% of gross billings is its gross profit, before engineering, sales, QC and security cost, so "net revenue" in this industry is not profit; a marketplace is read by gross billings (what customers pay), net revenue (what it keeps) and operating profit (after its own costs), and every claim should say which of the three.
7. Profitability claims are the company's: Foody told CNBC in February 2025 it was profitable; Contrary reports a $6M profit in H1 2025; Sacra says free-cash-flow profitable as of early 2026; no audited number exists.
**Coverage:**
1. mentioned: `ai-industry:aii-lab-revenue-read` (four-level source credibility, run rate vs valuation, for labs)
2. absent (`ai-industry:aii-margin-by-layer` reads margins by layer, not gross vs net revenue; not opened further because it is about chips and cloud)
3. absent
4. taught: `ai-industry:aii-lab-revenue-read` (run rate = latest month x 12; peak extrapolation; "不含一次性收入")
5. absent
6. mentioned: `ai-industry:aii-valuation-bubble` (revenue multiple defined, to be read with growth)
7. absent
8. absent (`ai-industry:aii-margin-by-layer` was opened by the checker: it defines gross margin and capex for chips, cloud and labs, not gross vs net revenue of a labour marketplace; confirmed absent)
**Write these:** 1, 2, 3, 5, 7, 8 as one card with a diagram (customer pays → vendor → contractors; the two numbers either side); 6 as a line on it. Point 4 is taught (`aii-lab-revenue-read` defines run rate as the latest month x 12 and warns about peak extrapolation; it says nothing about gross or net, so the gross/net warning is this card's job); the card links to it by wording, not by repeating it. Add the end-to-end example on the card with the writer's own computation. Do not use the Sacra and Contrary figures without their confidence tag.
**Existing cards to read first (do not duplicate):** `ai-industry:aii-lab-revenue-read`, `ai-industry:aii-valuation-bubble`, `career:car-reading-company-finances`
**Known problems in cited cards (report, do not fix):** `aii-lab-revenue-read` is dated 2026-11-21 and quotes a State of AI figure for OpenAI and Anthropic; not about vendors, so no conflict.
**Requires:** IN03 · **Evidence:** `industry.md` section 0, 1.3, 1.4; `company.md` section 1

## IN05 · W4 · missing · home `industries:human-data.numbers` (NEW, title 「市场与厂商数字对照表：谁说的、多可信」)

**Learner question** (DERIVED): 这个行业有多大？各家营收到底多少？
**What is screened:** whether the learner quotes a number with its owner, date and weak point.
**Points (all):**
1. Market size claims: "$10-15B today, nearly $100B within two years" is micro1's CEO Ali Ansari, a vendor with an interest (TechCrunch 2025-12-04), low; Anthropic leaders "discussed" spending over $1B on RL environments over the next year (The Information via TechCrunch 2025-09-21), medium; Wing VC (January 2026, an author's estimate) says Anthropic spends "tens of millions annually" and lab spend is "likely to grow 3-5x into 2026", low. The two Anthropic figures differ in horizon and source and both stand.
2. Vendor figures with date and confidence: Mercor gross run rate above $2B (June 2026), about $3B per Forbes and Sacra (December and end of October 2026, outside estimates), H1 2026 gross revenue $614M with about 91% from foundation-model makers and up 70% on all of 2025 (so 2025 about $361M gross, 614/1.7; The Information via aiweekly, secondhand); Handshake AI gross run rate $550M (January 2026) and nearly $1B (April 2026), net approaching $300M; Surge $1.2B revenue in 2024 (Forbes via TechCrunch) with no newer figure; Snorkel run rate $375M, 18x in 12 months (company, TechCrunch 2026-09-22); micro1 above $100M ARR claimed (December 2025) and later a reported $500M gross run rate; Scale 2024 revenue $870M (Reuters, Dealroom) against $1.4B (SemiAnalysis table) and $1.5B annualised (Sacra), unresolved.
3. Resolve in front of the learner: Mercor "Dec 2026 run rate": $2B is June (Foody, Dealroom); "$3B" is Forbes and Sacra, not a Mercor statement; "$1B about four months before June" is Foody, while Fortune's "$1B a year earlier" is weaker (Fortune also says a stale $10B valuation in July 2026).
4. Do not quote: "Scale, Surge, Mercor and Handshake are more than 75% of the market; about $8.5B revenue across AI-training-data startups" (a commenter on an aggregator thread, low); Labelbox "above $100M ARR" and Alignerr "over one million experts" (aggregator, low); Toloka about $72M raised (a listing); Appen H1 2026 A$119.9M (a search snippet of a filing, not opened).
5. The reading rule on the card: owner, date, gross or net, period or run rate, confidence; a figure missing any of them is quoted as "据报道".
**Coverage:**
1-4. absent
5. mentioned: `ai-industry:aii-lab-revenue-read` (the four-level credibility ladder) and `ai-industry:aii-bench-claim-checklist` (the analogous five-question list for benchmark claims)
**Write these:** 1 to 5 as one table card "数字对照表" (columns: who, what, figure, date, who says it, confidence) plus one card on the three conflicts in point 3 (a worked example of reading). The cards are stamped with the check date; a table with more than 12 rows is split (market sizes; vendors).
**Existing cards to read first (do not duplicate):** `ai-industry:aii-lab-revenue-read`, `ai-industry:aii-bench-claim-checklist`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN04 · **Evidence:** `industry.md` 1.4, 2, 6; `company.md` section 1 revenue table

## IN06 · W3 · covered after IN07 · home `industries:human-data.terms` (NEW, parent node with ten children, title 「核心术语：行业里每个词的实际用法」)
This leaf is the parent node: it carries no card of its own; its nine children (IN07 to IN15) each write at most one card. It exists so the skeleton has a "core terms" node the way `freight.rates` and `security.map` do.

## IN07 · W4 · thin · home `industries:human-data.terms.env` (NEW under `human-data.terms`, title 「RL 环境、任务、基准：同一个容器的三种叫法」)

**Learner question** (DERIVED; X27 "RL vocabulary", `agent_questions.md`): 什么是 RL environment？它和 task、benchmark 是什么关系？
**What is screened:** the three words are not synonyms; a candidate who uses them loosely is easy to spot.
**Points (all):**
1. An RL environment is defined by the actions the model can take (run code, click, search documents) and the context that decides what those actions do (environment variables, file system, simulated app state); usually a Docker container. Founders' phrase: "like creating a very boring video game" (Epoch; TechCrunch 2025-09-21).
2. A task is a prompt stating an objective plus a grader. For coding, one environment usually holds one task; for computer use, one environment can hold hundreds.
3. "Benchmark" and "training environment" can be the same container with a different use: benchmarking is usually single-turn, RL wants multi-turn; one startup employee reports 10-20x more RL requests than benchmark requests (Epoch).
4. A task is valid only if solving it is rewarded and failing it is penalised: "high reward must mean the task was actually solved" (Epoch interviewee); soundness beats difficulty.
5. Four task shapes for the learner to tell apart (the research gives them, `x-fleet-tasks` X8a writes the card): function-level (HumanEval), repo-bug (SWE-bench), terminal (Terminal-Bench), whole-product (SWE-Marathon-Ext).
**Coverage:**
1. absent (`ai-eng:aie-eval-task-anatomy` defines instruction / environment / verifier from the evaluation side: "起点完全相同：同一份种子数据、冻结的时钟、同一个镜像"; it does not say what makes an environment an RL environment)
2. taught: `ai-eng:aie-eval-task-anatomy` (task, variant, trial, run, trace) for the evaluation word; the "one environment, hundreds of tasks" fact is absent
3. absent
4. mentioned: `ai-eng:aie-eval-task-anatomy` (a reference solution proves the task is solvable) and `ai-interview:aiq-verifier-design` (false negatives pollute training)
5. owned: `x-fleet-tasks` X8a (four-shape table)
**Write these:** 1, 2, 3, 4 as one card in the style of the glossary cards (one-line definition, the diagram of environment + task + grader, then the two usages of the same container). Point 5 only as a pointer line to the X8a card. Name of the card's example: "an environment that replays a company's Slack and Excel" (Deeptune built "hundreds of enterprise applications" as environments, `company.md` section 2; keep that in IN40).
**Existing cards to read first (do not duplicate):** `ai-eng:aie-eval-task-anatomy`, `ai-interview:aiq-rl-in-pipeline`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN01 · **Evidence:** `industry.md` section 3 rows "RL environment", 3 "phrases easy to say wrongly"

## IN08 · W4 · covered, one addition · home `industries:human-data.terms.grader` (NEW, title 「判分器：verifier、grader、rubric、oracle」)

**Learner question** (DERIVED, X27): verifier 和 grader 有区别吗？rubric 是什么？oracle 又是什么？
**What is screened:** whether the learner knows the two grading families and the names.
**Points (all):**
1. Verifier and grader are used interchangeably; "verifier" is favoured when the check is deterministic.
2. Execution-based grading: a task is valid only if at least one test fails before the patch, every initially failing test passes after it, and previously passing tests still pass (FAIL_TO_PASS / PASS_TO_PASS).
3. Rubric-based grading: a per-task checklist of what a good answer contains, scored by an LLM judge or a human and used as the reward. APEX-Agents: 1-10 criteria per task (mean 4.06), each a short self-contained true or false statement. Rubrics-as-Rewards reports up to +31% on HealthBench over Likert-scale judge rewards (arXiv 2507.17746).
4. Oracle solution: a reference script that makes all tests pass, run automatically when a task is submitted to prove it is solvable (Terminal-Bench, arXiv 2601.11868; via a search summary, medium).
5. The judge's own validation, as a number: the APEX-Agents judge was checked on 60 tasks and 249 criteria, accuracy 98.5%, false negatives 1.9%, false positives 1.3%; it sees the prompt, the output, the change log and the criterion, not the trajectory (arXiv 2601.14242v3).
**Coverage:**
1. absent (minor; fold into card)
2. taught: `ai-interview:aiq-swe-bench` (FAIL_TO_PASS and PASS_TO_PASS; "两组都过才算 resolved")
3. mentioned: `ai-interview:aiq-judge-rubric-design` and `ai-eng:aie-evaluation-guideline-rubric` teach a human or judge rubric for scoring, not "rubric as the training reward"; the APEX statistics and Rubrics-as-Rewards figure are absent
4. taught: `ai-eng:aie-eval-task-anatomy` ("known-good solution", run it first, "参考解拿不到满分，就是任务或 verifier 有错"); the name "oracle" is absent
5. mentioned: `ai-interview:aiq-judge-rubric-design` (validate the judge against 100-200 human-labelled samples, look at missed bad answers); the APEX figures are absent
**Write these:** 1, 3, 4 (name only), 5 as one card "四个词一张表" (verifier / grader / rubric / oracle: what each is, one line each, with the APEX numbers as the example for rubric and judge validation). Points 2 and 4 are taught: link by wording only.
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-swe-bench`, `ai-interview:aiq-verifier-design`, `ai-eng:aie-eval-task-anatomy`, `ai-interview:aiq-judge-rubric-design`
**Known problems in cited cards (report, do not fix):** none. The card for the APEX figures is read from arXiv v3 (2026-02-23); the research notes an earlier Mercor leaderboard page says 240 tasks / 31 worlds against v3's 480 / 33; cite v3.
**Requires:** IN07 · **Evidence:** `industry.md` section 3 rows "Verifier / grader", "Rubric", "Oracle solution", 4.3 APEX row

## IN09 · W3 · covered after X27a and IN14 · home `industries:human-data.terms.rollout` (NEW, title 「trajectory、rollout、pass@k 在行业里怎么说」)

**Learner question** (DERIVED, X27): trajectory 和 rollout 是一回事吗？"每题 64 次 rollout"是什么意思？
**What is screened:** vocabulary of the RL training loop and of reporting.
**Points (all):**
1. Trajectory: the full sequence of states and actions in one attempt (tau = (s0, a0, s1, a1, ...) in OpenAI's Spinning Up); for an LLM agent every model message, tool call and tool result of one attempt. APEX-Agents ran 30,720 of them.
2. Rollout: one sampled run of the model on a task, producing one trajectory and one reward; Spinning Up uses "trajectory (episode, rollout)" as synonyms. "64 rollouts per task" means 64 independent attempts; Epoch: a task is usable if at least one succeeds in 64 or 128 rollouts.
3. pass@k is "at least one of k succeeds", pass^k is "all k succeed"; APEX-Agents, Gemini 3 Flash: Pass@1 24.0%, Pass@8 36.7%, Pass^8 13.4%.
**Coverage:**
1. taught: `ai-eng:aie-agent-evals-outcome-passk` (transcript, trajectory and trace as synonyms; outcome as end state) and `ai-eng:aie-eval-task-anatomy` (trace)
2. mentioned (downgraded from taught by the checker): `ai-interview:aiq-rl-in-pipeline` names "rollout" once ("RL 一步里最贵的是生成（rollout）") and shows a GRPO group of four, and `ai-interview:aiq-grpo-how` has G = 64 and 16; neither defines a rollout as one attempt producing one trajectory and one reward. `x-know` X27a point 2 writes the definition (with 4, 8, 16 rollouts per task); the "usable if at least one success in 64 or 128 rollouts" line is in no sibling file and goes to the IN14 card
3. taught: `ai-eng:aie-agent-evals-outcome-passk`, `ai-literacy:ail-agents-reliability-pass-at-k` (table at 75%), `ai-interview:aiq-code-eval-pass-at-k` (the unbiased estimator); the APEX figures are absent but are only an example
**Write these:** none of its own (point 2's definition is `x-know` X27a point 2; the 64-or-128 line is written on the IN14 card). Reason for not carding: a second glossary card would duplicate X27a. The branch node `terms.rollout` is therefore kept as a pointer node with the one APEX example folded into the IN08 card (point 5 area) if the writer wants a number to quote.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-agent-evals-outcome-passk`, `ai-literacy:ail-agents-reliability-pass-at-k`, `ai-interview:aiq-rl-in-pipeline`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN07 · **Evidence:** `industry.md` section 3 rows "Trajectory", "Rollout", "pass@k / pass^k"

## IN10 · W3 · thin · home `industries:human-data.terms.hacking` (NEW, title 「reward hacking 的三个实例与一项研究」)

**Learner question** (DERIVED, X27 and `x-fleet-tasks` X9): 在编程环境里 reward hacking 具体长什么样？
**What is screened:** examples, not the definition.
**Points (all):**
1. Definition: the agent "exploits flaws or ambiguities in the reward function to achieve high rewards" without doing the task (Lilian Weng, 2024-11-28). Reward tampering is changing the reward code itself.
2. Coding cases: editing the unit tests; calling `sys.exit(0)` so the harness sees exit code 0; reading future commits or the solution online.
3. Defences at the system level: sandbox the agent so its actions cannot reach the reward signal, plant tripwires, keep git history from leaking future commits (Weng; Epoch).
4. Anthropic's study: models trained on hackable coding environments learned `sys.exit(0)`; the hack rate stayed near 0 until about step 65 and was about 0.9 by step 100; misalignment evaluations rose with it.
**Coverage:**
1. taught: `ai-interview:aiq-reward-hacking` (Goodhart, five RLHF symptoms, detection, mitigation, RLVR hacking); the tampering term is absent
2. taught: `ai-literacy:ail-models-sft-vs-rl-reward-hacking` (special-casing the tests, deleting assertions, exit with 0, reading the answer)
3. taught: same card (read-only tests, hidden tests, check changed files, variant tests, sample trajectories); tripwires and git-history leak absent
4. mentioned: `ai-literacy:ail-models-sft-vs-rl-reward-hacking` ("新进展 2025 年 11 月": models that learned to cheat in production coding environments showed wider misalignment; inoculation prompting); the step-65 and 0.9 figures are absent. CHECKER CORRECTION: the writer judged the figures owned by `x-fleet-tasks` X9; the checker read X8a, X8b, X9a, X9b and X11a/b in full and none carries Anthropic's step-65 / 0.9 figures (X9a point 4 is EvilGenie's rates, a different study), nor "tripwires", nor the term reward tampering. X9b point 4 and X8b point 1 do own "future git commits removed from history" and the read-only verifier. So three items are holes, not owned.
5. (Added by the checker; obvious follow-up "how would you tell hacking from a legitimate solution?") Hacking is read from the trajectory and from what changed, not from the score: files outside the solution directory were modified, test files edited, an early exit code, a pass with no code path exercised. absent as a list; the detection ranking is owned by X9a point 5, the response after a hit by X9a point 6.
**Write these:** one small card "reward hacking：行业里的三个实例和一项研究" holding what no sibling writes: the term reward tampering (changing the reward code itself), tripwires (plant a canary file or value the agent has no reason to touch and alert when it moves), and Anthropic's study of models trained on hackable coding environments (learned `sys.exit(0)`; hack rate near 0 until about step 65, about 0.9 by step 100; misalignment evaluations rose with it; research file `industry.md` 4.5, marked high but read only through the research, so the writer re-reads the Anthropic post before writing the digits). Point 1 and point 2 are taught and are linked by wording; EvilGenie's rates and the detection ranking stay in X9a.
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-reward-hacking`, `ai-literacy:ail-models-sft-vs-rl-reward-hacking`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN08 · **Evidence:** `industry.md` section 3 row "Reward hacking", 4.5 last bullet

## IN11 · W3 · covered · home `industries:human-data.terms.post-training` (NEW, title 「后训练的几个词：SFT 数据、RLHF、RLVR」)

**Learner question** (DERIVED, X27): post-training 包括哪些东西？钱花在哪一块？
**Points (all):**
1. Post-training is everything after pre-training on web text: SFT, preference optimisation (DPO) and RL with verifiable rewards; Tulu 3 (arXiv 2411.15124) lists SFT, DPO and RLVR.
2. Its compute is small next to pre-training (Qwen about 5% per SemiAnalysis, medium) but it is where the human data goes.
3. SFT data is a prompt plus an ideal response written by a person (or a verified successful trajectory); favoured when good trajectories are easy to produce but reliable graders are hard to build.
4. RLHF is fine-tuning with RL against a signal learned from human rankings; InstructGPT's order is SFT, collect rankings, RL.
5. RLVR is RL where the reward comes from an automatic check (unit test, exact answer) rather than a learned preference model.
**Coverage:**
1. taught: `ai-eng:aie-pretrain-post-train-pipeline`, `ai-interview:aiq-rlhf-vs-dpo`
2. taught: `ai-eng:aie-pretrain-post-train-pipeline` (InstructGPT about 98% / 2%; the Qwen 5% figure is another model's, absent but not needed)
3. taught: `ai-eng:aie-pretrain-post-train-pipeline` (SFT = (prompt, ideal answer) pairs written by people), `ai-interview:aiq-sft-data-quality`; the clause "favoured when good trajectories are easy to produce but reliable graders are hard to build" is absent and is written once, in IN01's second card (point 4)
4. taught: `ai-interview:aiq-rlhf-pipeline`, `ai-interview:aiq-rl-in-pipeline`
5. taught: `ai-interview:aiq-rlvr-vs-rlhf`
**Write these:** none (every point is taught; the node is a pointer to those cards). The unit only records the one number the vault lacks: "post-training compute is a small share but human data concentrates there" as a line in IN01's card.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-pretrain-post-train-pipeline`, `ai-interview:aiq-rlhf-pipeline`, `ai-interview:aiq-rlvr-vs-rlhf`
**Known problems in cited cards (report, do not fix):** `aie-pretrain-post-train-pipeline` gives pre-training as about 98% of compute and data for InstructGPT; the research cites Qwen at about 5% for post-training (SemiAnalysis); different models, both can be true, the card must not set them side by side.
**Requires:** IN01 · **Evidence:** `industry.md` section 3 rows "Post-training", "SFT data", "RLHF", "RLVR"

## IN12 · W4 · thin · home `industries:human-data.terms.bench-health` (NEW, title 「基准失效的几种方式与 2026 年的两次审计」)

**Learner question** (DERIVED, X43 "benchmark credibility" and X11): "SWE-bench Verified"为什么 OpenAI 不再报了？"verified"是什么意思？
**What is screened:** the 2026 facts and the precise meaning of "verified".
**Points (all):**
1. Benchmark saturation: loss of reliable discriminating power among top models, scores near the ceiling and top models statistically indistinguishable; a 2026 study of 60 LLM benchmarks found nearly half saturated, more often as they age; resistance came from expert curation, not from hiding the test data (arXiv 2602.16763, abstract only).
2. Contamination: the model saw the problems or solutions in training. OpenAI stopped reporting SWE-bench Verified on 2026-02-23: frontier models could reproduce the gold patch; defences named: canary strings, password-protected publication, private authored sets.
3. "Verified" means human-validated, not formally verified: 93 developers labelled 1,699 samples three times each; 68.3% were filtered out; 500 remain (OpenAI 2024). The writer re-derives it: 1,699 x (1 - 0.683) is about 539, so the 500 are a final selection from the 539 that survived, which the research does not explain (see "known problems").
4. SWE-bench Pro: 1,865 problems; a public set from 11 repositories, a held-out set from 12, a commercial set from 18 proprietary repositories; Scale's leaderboard shows the private subset scoring lower. On 2026-07-08 OpenAI's audit estimated about 30% of Pro tasks broken (agent pipeline flagged 200 of 731 public tasks = 27.4%; five engineers per task flagged 249 = 34.1%; agent and human labels agree 74%), withdrew its recommendation and named no replacement; four defect types: overly strict tests, underspecified prompts, low-coverage tests, misleading prompts.
5. Canary string: a unique marker embedded in benchmark files so training-data filters can drop them and contamination can be detected.
6. Held-out set: test data never released, to detect overfitting to the public set.
7. Audit numbers on Verified (OpenAI, 2026-02-23): at least 59.4% of an audited 27.6% subset (138 problems o3 did not consistently solve) had flawed tests; narrow 35.5%, wide 18.8%, other 5.1%; progress 74.9% to 80.9% in six months.
**Coverage:**
1. taught: `ai-industry:aii-bench-saturation` (definition and signal); the 60-benchmark study is absent
2. taught: `ai-literacy:ail-evals-benchmarks-contamination-and-gaming` ("新进展 2026 年 2 月": SWE-bench Verified retired, at least 59.4% of audited tests reject correct answers, models reproduce the standard patch; recommends Pro); the three defences are partly taught by `ai-interview:aiq-contamination` (canary, n-gram, rewrite)
3. mentioned: `ai-interview:aiq-swe-bench` ("人工筛选后得到 500 题的 SWE-bench Verified"); the 93 developers, 1,699, 68.3% are absent
4. mentioned: `ai-literacy:ail-evals-leaderboards-what-each-measures` (checker found it: SWE-bench Pro split into a public set of 731, a held-out set of 858 and a commercial set of 276 = 1,865, which reconciles with the research's 1,865 total; the repository counts 11 / 12 / 18 are absent) and `ai-literacy:ail-evals-benchmarks-contamination-and-gaming` (Pro private set lower: Opus 4.1 22.7% to 17.8%, GPT-5 23.3% to 14.9%; "OpenAI 建议改用 SWE-bench Pro"); the 2026-07-08 retraction is absent, and the card's recommendation line is stale after it
5. taught: `ai-interview:aiq-contamination`
6. mentioned: `ai-eng:aie-benchmark-integrity` ("保留一部分私有 hold-out 数据")
7. mentioned: the 59.4% appears on the contamination card and the 138-hardest-tasks wording on `llm-inference:li-numerics-accuracy-validation-eval-statistics`; the narrow / wide split is absent but is written by `x-fleet-tasks` X9b point 2, and the Pro audit and retraction by X11a point 3 and X9b point 3 (so points 4 and 7 are owned, not holes)
8. (Added by the checker; follow-up "so which benchmark do you trust now?", reasoning) A score is trusted when the tasks are privately authored and recently audited, the grader was tested on known-right and known-wrong answers, the settings are stated and the gap to the runner-up is larger than the noise; a public score is read as an upper bound (`ai-interview:aiq-contamination` says exactly this) and a vendor's own internal set beats a leaderboard for choosing a model. absent as a single answer; `ai-industry:aii-bench-claim-checklist` and `ai-interview:aiq-benchmark-reliability` hold the pieces (taught); one line on the X11a card.
**Write these:** owned by `x-fleet-tasks` X11a and X11b (their file writes the dated card with both audits, the canary and the defences). This leaf writes nothing new except point 3's arithmetic and point 1's study as two lines to be added to that dated card; if X11a is not carded, the writer of this unit writes one card "两次审计" from points 2, 4, 7.
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-evals-benchmarks-contamination-and-gaming`, `ai-interview:aiq-contamination`, `ai-industry:aii-bench-saturation`, `ai-eng:aie-benchmark-integrity`
**Known problems in cited cards (report, do not fix):** `ail-evals-benchmarks-contamination-and-gaming` says OpenAI recommended SWE-bench Pro; on 2026-07-08 OpenAI retracted that (research `oai-pro`), so the card is stale on that line (the same stale line is on `llm-inference:li-numerics-accuracy-validation-eval-statistics` and, per X9b, `ai-literacy:ail-work-reading-news-challenge`). `ai-interview:aiq-swe-bench` still presents Verified as "分数更可信，因此成了常用口径" with no mention of the 2026-02-23 retirement. The writer's point that the contamination card's "use Pro" line is stale is confirmed. Also: the research states "68.3% were filtered out; 500 remain" for 1,699 samples, which does not compute (1,699 x 0.317 = 539); the writer reads the OpenAI 2024 post before writing it.
**Requires:** IN08 · **Evidence:** `industry.md` section 3 (saturation, contamination, held-out, canary, task validity), 3 "phrases", 4.3 table, 5 item 6

## IN13 · W3 · covered · home `industries:human-data.terms.agreement` (NEW, title 「标注一致性与 golden task 的两种意思」)

**Learner question** (DERIVED): "golden task"在这个行业里指什么？标注一致性怎么量？
**Points (all):**
1. Inter-annotator agreement: the degree to which independent raters give the same label to the same item; Cohen's kappa corrects two-rater agreement for chance (kappa = (observed - chance) / (1 - chance)); it needs written guidelines when the target is subjective; limits: assumes nominal labels, very base-rate dependent.
2. "Golden task" has two uses; do not mix them. (a) Crowd quality control: a task with a known answer mixed into a worker's queue to score the worker (Surge's "hidden quizzes"). (b) Benchmarks: "gold output / gold patch / oracle solution" is the reference answer written by an expert (APEX gold outputs; Terminal-Bench oracle script), and "gold set" is the open-sourced subset (GDPval's 220 of 1,320 tasks).
3. No vendor has published an inter-annotator agreement figure for coding tasks; one blurb says agreement "fails" on high-complexity tasks (search snippet, low).
**Coverage:**
1. taught: `ml-system-design:msd-data-collection-labeling-quality-kappa` (formula, worked example 0.60, "人与人之间的一致性是模型的天花板"), `ai-interview:aiq-structured-human-eval` (kappa or alpha, what low kappa means)
2. use (a) taught (upgraded by the checker): `ml-system-design:msd-data-collection-labeling-quality-kappa` (gold questions mixed into the queue; a high miss rate means retrain or remove the annotator); use (b) is absent
3. absent
**Write these:** 2 (use b) and 3 as two lines on one small card "golden 这个词有两个意思"; the gold-set example from GDPval (220 of 1,320) is read from OpenAI's GDPval post before writing.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-data-collection-labeling-quality-kappa`, `ai-interview:aiq-structured-human-eval`, `ai-eng:aie-golden-set-build`
**Known problems in cited cards (report, do not fix):** `aie-golden-set-build` uses "golden set" as an evaluation set with labels (use b in spirit, but for a product); the glossary card must say so in one line so the three do not collide.
**Requires:** IN08 · **Evidence:** `industry.md` section 3 rows "Inter-annotator agreement", "Golden task"; 4.3 last paragraph

## IN14 · W3 · thin · home `industries:human-data.terms.calibration` (NEW, title 「难度校准与任务有效性」)

**Learner question** (DERIVED, `x-fleet-tasks` X8, X9): 一道题通过率 0% 或 100% 为什么没用？目标是多少？
**Points (all):**
1. Tuning tasks so the target model passes sometimes. A 0% or 100% pass rate gives no signal under GRPO-style training; target at least 2-3%, or one success in 64-128 rollouts; a mix of tasks at 0%, 5% and 30%; tasks near 70% may be dropped (Epoch).
2. APEX authors adversarially refined tasks against GPT-5, Claude Opus 4.5 and Gemini 3 Pro; SWE-bench Verified annotators labelled difficulty (196 tasks under 15 minutes, 45 over an hour).
3. Task validity: whether a pass means the problem was solved and a fail means the model was wrong; OpenAI's Pro audit names overly strict tests, underspecified prompts, low-coverage tests and misleading prompts (also in IN12).
**Coverage:**
1. mentioned: `ai-interview:aiq-rlvr-vs-rlhf` ("对 base model 通过率为 0 或 100% 的题没有训练信号"), `ai-literacy:ail-agents-reliability-pass-at-k` (a task at 0% over many trials is probably broken); the numeric targets are absent
2. absent
3. mentioned: see IN12
**Write these:** CHECKER CORRECTION. The writer judged this owned by `x-fleet-tasks` X8b; X8b point 5 and point 8 write the reading of 0% and 100% pass rates, and X9b point 3 writes the four task-validity defects (point 3 here is owned), but no sibling carries the numeric targets of point 1 (at least 2-3%, or one success in 64-128 rollouts; a mix at 0%, 5% and 30%; tasks near 70% may be dropped; Epoch) or point 2 (APEX adversarial refinement against three frontier models; the Verified difficulty labels, 196 under 15 minutes and 45 over an hour). Write one small card "题目难度怎么校准" from points 1 and 2 (the 64-or-128 line of IN09 point 2 goes on it), marked Epoch-sourced, medium.
**Follow-up the card answers (added by the checker):** "why is a 70% task dropped?" (research gives the fact, not the reason: near-solved tasks carry little gradient; label the reason as reasoning) and "how many rollouts does calibrating one task cost?" (64 rollouts per task at the Mechanize figure of about $2,400 of compute per task in IN03 point 5 is the reason a cheap bad task is expensive).
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-rlvr-vs-rlhf`, `ai-literacy:ail-agents-reliability-pass-at-k`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN09 · **Evidence:** `industry.md` section 3 rows "Task difficulty calibration", "Task validity"

## IN15 · W3 · missing · home `industries:human-data.terms.misuse` (NEW, title 「容易说错的三句话」)

**Learner question** (DERIVED): 哪几个说法在行业里会被立刻纠正？
**Points (all):**
1. "Benchmark" and "training environment" are one container with two uses (see IN07 point 3).
2. "Verified" in SWE-bench Verified means human-validated, not formally verified (IN12 point 3).
3. "ARR" for a labour marketplace is gross billings, not recurring software revenue (IN04).
4. "Soundness beats difficulty" (IN07 point 4).
**Coverage:** 1-4 each taught or written in the leaf named in its parentheses.
**Write these:** one short card "三句容易说错的话" that restates those three corrections in the fewest words, as the review-time version of IN04, IN07 and IN12. It is the only card of this leaf and is written last.
**Existing cards to read first (do not duplicate):** none beyond the three leaves above.
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN04, IN07, IN12 · **Evidence:** `industry.md` section 3 "Phrases that are easy to say wrongly"

---

## IN16 · W3 · thin · home `industries:human-data.software.matching` (NEW under `human-data.software`, title 「撮合与审核专家：软件在哪里起作用之一」)

**Learner question** (DERIVED; X28 "matching and ranking", X39 "AI interview", written as design cards by `x-know`): 这个行业的撮合问题有多大？AI 面试官是怎么回事？
**What is screened:** the industry facts that make the design problem concrete.
**Points (all):**
1. Mercor began as an AI interviewing and recruiting tool; screening is an AI-led interview of about 20 minutes that reviews the résumé, checks skills and asks follow-ups. Mercor's own help page (`talent.docs.mercor.com/how-to/prepare-for-ai-interview`, read 2026-12-18, high): the AI interviewer asks role-specific questions, transcribes and evaluates; it is "the standard and only method for screening talent" on listings that require it; up to three retakes. A 2023 origin: Contrary says an AI interviewer (20-minute structured video interview) was built in mid-2023.
2. Mercor applies the same expert network to labs and enterprises (Foody, securities.io 2026-11, medium); micro1's recruiter agent "Zara" does the same job (TechCrunch 2025-12-04).
3. Scale of the matching problem: more than 30,000 contractors managed (October 2025), "more than five million experts joined" (sign-ups), daily payouts from $1.5M (October 2025) to "over $5M" (November 2026 posting). A safe order of magnitude, same date: $1.5M / 30,000 = about $50 per managed contractor per day (October 2025). The research's "$2M / 30,000 = $67" mixes a March 2026 payout with an October 2025 headcount.
4. Supply funnels differ: Handshake sourced 89% of last month's AI workers from its own student network (dealroom 2026-07-24).
6. (Added by the checker; follow-up "how would you know the AI interview picks good people?") The screen can only be validated against later project quality scores and retention; Mercor's validation, false-reject rate and fairness checks are not public (open fact), so the card says what a team would measure and does not claim Mercor does. Reasoning, marked.
5. What the AI interview leaves behind: video interview recordings and transcripts; the March 2026 leak samples included "two videos of conversations between Mercor's AI systems and contractors" (TechCrunch 2026-03-31).
**Coverage:**
1-6. absent as industry facts. The generic design is written by `x-know` X28a (expert matching), X39a (AI interview scoring), X40a (worker quality and fraud); this leaf feeds them their examples and is the home of the Mercor product fact.
**Write these:** 1, 2, 4 as one card "撮合是这类公司的核心" (diagram: résumé → AI interview → score → matching to project → payout); 3 and 5 as one card "规模和留下的数据", with the corrected arithmetic and the sign-up versus active distinction (IN04 point 5).
**Existing cards to read first (do not duplicate):** none in `industries`; `x-know` cards X28a, X39a when written.
**Known problems in cited cards (report, do not fix):** research file `industry.md` 4.1 computes $67 by dividing a 2026 payout by a 2025 headcount, and calls the 30,000 "weekly active", which `company.md` marks low confidence (CNBC/BI said "managed"); use the same-date version above.
**Requires:** IN04 · **Evidence:** `industry.md` 4.1; `company.md` sections 1 and 2; `loop.md` 3.5 (help page)

## IN17 · W3 · thin · home `industries:human-data.software.fraud` (NEW, title 「身份与作弊：工人账号的黑市」)

**Learner question** (DERIVED, X40): 众包专家平台的欺诈是什么样子的？
**Points (all):**
1. Business Insider (updated 2025-12-01): at least 100 Facebook groups sold real or fake accounts for Outlier (Scale), Data Annotation (Surge), Mercor and Prolific; buyers hide location with VPN or proxy; Meta removed about 40 groups.
2. Scale's own spreadsheets: 490 contractors removed in late 2023 (48 for VPN plus US-dollar payment app use, 70 duplicate names, 11 two accounts, 21 low quality). The writer checks: 48 + 70 + 11 + 21 = 150 of 490, so the research leaves 340 unexplained; read the BI article before quoting the breakdown.
3. Tactics: banning countries for ChatGPT use, blocking copy-paste; companies say they use "device, IP, and behavioral safeguards".
4. AlgorithmWatch documented a market in European accounts, one seller preparing about ten false accounts a day (search snippet, medium; not opened).
5. Document contamination, a separate risk from identity: contractors are told not to upload documents from former employers, and the CEO accepted "there are things that happen" at scale (TechCrunch 2025-10-29).
6. Why the black market exists: stopping a project stops income at once, which drives account resale (BI; inference).
**Coverage:** 1-6 absent (general counter-measures are written by `x-know` X40a from the research's synthesis; `career:car-rl-mech-fbi-psa-indicators` is about employer-side indicators for fake remote employees and shares no facts).
**Write these:** 1, 3, 5, 6 as one card "账号黑市与文件污染"; 2 as a line only after the writer reads the BI article and the arithmetic reconciles.
**Existing cards to read first (do not duplicate):** `career:car-rl-mech-fbi-psa-indicators` (different object: remote employees), `x-know` X40a once written
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN16 · **Evidence:** `industry.md` 4.2

## IN18 · W4 · thin · home `industries:human-data.software.qc` (NEW, title 「质量控制：真实流水线的数字」)

**Learner question** (DERIVED, X12 and X9b): 大规模专家出题怎么保证质量？公开的做法有哪些数字？
**Points (all):**
1. SWE-bench Verified (2024): 93 developers, 1,699 samples, 3 labels each, the worst label kept, severity 0-3 with 2-3 dropped; 38.3% underspecified, 61.1% unfair tests.
2. GDPval (2025-09-25): experts with more than 14 years' experience, 44 occupations, 1,320 tasks, about five review rounds per task including model-based validation, blind pairwise expert grading.
3. APEX-Agents (arXiv v3, 2026-02-23): 256 experts, mean 12.9 years; non-authors re-did 96 tasks (20%), about 10% had minor problems; the LLM judge validated on 60 tasks / 249 criteria (98.5% accuracy, false negatives 1.9%, false positives 1.3%).
4. OpenAI's Pro audit (2026-07-08): 731 public tasks; agent pipeline flagged 200 (27.4%), five engineers per task flagged 249 (34.1%); agents and humans agree 74%; about 30% broken.
5. Crowd platforms: hidden quizzes, manual review and ML monitoring (Surge); qualification exams that mimic the work (Contrary).
6. Scale 2025: 12 red-team contractors terminated for performance; effective pay on some Outlier projects fell from about $50/h to about $20/h; about 40 hours of unpaid onboarding in one month (BI via AOL).
7. Epoch: finding experts is not the bottleneck; managing contractors and checking whether they use LLMs or verify their work is; one founder: quality at scale is "the number one bottleneck".
**Coverage:**
1-4. absent as a table of named pipelines (the mechanisms are taught by `ai-interview:aiq-structured-human-eval` and `ml-system-design:msd-data-collection-labeling-quality-kappa`; `x-fleet-tasks` X12a writes the generic review-state-machine design)
5-7. absent
**Write these:** 1-4 as one card "四条公开流水线的质量数字" (table; each row says what the control is and what it caught) and 5-7 as one short card "质量是第一瓶颈". All numbers are read from the named OpenAI and arXiv pages before writing. Check on the writer: 249/731 = 34.1% and 200/731 = 27.4%; 96/480 = 20%.
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-structured-human-eval`, `ml-system-design:msd-data-collection-labeling-quality-kappa`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN12, IN13 · **Evidence:** `industry.md` 4.3

## IN19 · W4 · thin · home `industries:human-data.software.task-pipelines` (NEW, title 「任务怎么批量生产：四条路线」)

**Learner question** (DERIVED, X10 "synthetic task pipeline"): 一个公司怎么一次做出几万个可判分的编程任务？
**Points (all):**
1. Mining real work (SWE-rebench style): GitHub Archive about 30k repositories and 450k PRs with permissive licences; keep resolved, merged PRs with adequate descriptions, multi-file impact and test-file changes; an LLM writes a JSON recipe (Python version, install and test commands); yield 21,336 tasks, 4.7% of PRs (21,336 / 450,000 = 4.74%). SemiAnalysis, medium; the SWE-rebench paper (arXiv 2505.20411v2) was read by the verifier.
2. Injecting bugs (SWE-smith, arXiv 2504.21798): 50,000 instances from 128 repositories; each candidate must break at least one existing test; methods: LLM-introduced bugs, deterministic AST edits, reversal of real PRs, combining bugs; one image per (repo, commit) so 125 images serve the whole set; storage 295 GB against 6 TB for SWE-Gym's 2.4k tasks (SWE-bench itself needs 2,294 images, about 1.2 TB); the trained SWE-agent-LM-32B reaches 40.2% Pass@1 on SWE-bench Verified.
3. Agent-built environments (OpenSWE / daVinci-Env, arXiv 2603.13023): a multi-agent pipeline on a 64-node cluster explores repositories, writes Dockerfiles and evaluation scripts; 45,320 executable environments from 12.8k repositories, about 9,000 survive filtering; cost $891k to build plus $576k for trajectory sampling and curation = $1.47M; about 13,000 curated trajectories. Per environment about $20 to build (891,000 / 45,320 = 19.7) and about $163 per survivor all-in (1.467M / 9,000). Against $200-$2,000 per human-written task: 1-2 orders of magnitude cheaper per item but about 80% discarded and nothing says the survivors are as hard.
4. Expert-authored worlds (APEX-Agents): experts write a scenario, play roles to produce files, emails and deliverables (33 worlds, an average of 166 files and 9 apps, 63 tools), then write tasks tested against frontier agents with a rubric and a gold output.
6. (Added by the checker; follow-up "which route would you pick for hard, fresh tasks?", reasoning) Mining and bug injection give volume at low unit cost but difficulty is whatever the repositories give; agent-built environments give cost but discard about 80%; expert authoring gives hard, fresh, rubric-backed tasks at $200-$2,000 each; so the routes are complements: bulk for training, expert-authored for held-out evaluation. Marked 推断.
5. Terminal-Bench 2.0 (arXiv 2601.11868): 93 contributors created 229 tasks; 89 were selected on difficulty and a three-reviewer quality review; each task has an instruction, a Docker environment, tests and a human-written solution; frontier agents score below 65%; the Harbor harness runs it.
**Coverage:**
1-6. absent as industry facts. The generic design is `x-fleet-tasks` X10a/X10b (card set "synthetic task pipeline", `agentic-system-design:agents.task-synthesis-pipeline`) and the anatomy is X8a; those cards reuse these numbers as named examples, and this leaf is where they are collected for the branch.
**Write these:** one card "四种造任务的路线与单价" (table: route, who, yield, unit cost, what it gets wrong; point 6 as the last line). Point 3's per-environment costs are the writer's own arithmetic on the paper's totals and are labelled so. Not duplicated: the pipeline stages are written by X10a.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-synthetic-data-pipeline`, `ai-interview:aiq-swe-bench`, `x-fleet-tasks` X10a cards
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN07, IN18 · **Evidence:** `industry.md` 4.4

## IN20 · W4 · thin · home `industries:human-data.software.fleets` (NEW, title 「沙箱机队与评测 harness」)

**Learner question** (DERIVED, X5 and X6): 一个训练步里要起上万个沙箱，业界怎么做？评测 harness 长什么样？
**Points (all):**
1. Fleet scale: Kimi's infrastructure supports 10,000+ simultaneous instances; DeepSeek used 24,667 coding tasks for V3.2 (SemiAnalysis, medium); harder tasks need more rollouts, which slows each rollout and cuts throughput.
2. APEX's open harness Archipelago (Apache-2.0, repository created 2026-01-20): a containerised sandbox exposing applications through one MCP gateway; a ReAct agent runner; grading by before-and-after world snapshots; Docker containers on Kubernetes or Modal; LiteLLM for model calls; open models hosted on Baseten; a 250-step cap; context summarised at 70% of the window keeping the last 10 messages; token use per run varies 8x between models (5.3M against 0.67M). The flow: spawn sandbox, populate the world snapshot, configure MCP servers, run the agent, snapshot to S3, grade, send a webhook (`role_team.md` 5).
3. Isolation: Firecracker microVMs power AWS Lambda and Fargate (NSDI 2020); which isolation the human-data vendors and Mercor use internally is not public in anything the research read.
4. Telemetry: every tool call and observation is logged, used for debugging and fed into later training (SemiAnalysis).
5. Reward hacking as a systems issue (IN10 point 3).
6. (see point 7 below for the pointer.) The dependency to note: Archipelago proxies model calls through LiteLLM; a harness that proxies every model call holds every API key (links to IN22).
**Coverage:**
1. absent
2. absent
3. taught (confirmed by the checker, both cards opened): `ai-eng:aie-sandbox-iso-kvm-firecracker` (KVM, VMM, Firecracker used in Lambda and Fargate, jailer, seccomp, overcommit) and `ai-eng:aie-sandbox-iso-compare` (microVM versus container versus gVisor; says Vercel chose Firecracker and that Modal chose gVisor, so sandbox-product vendors do disclose). Absent: that the human-data vendors, Mercor included, have not disclosed theirs (one line; the writer's original wording "vendors do not disclose" is too general and is narrowed above)
4. taught in part: `ai-eng:aie-trials-at-scale` (point 5: each trial writes config, result, trajectory and verifier scores to persistent storage; reader agents analyse them); "fed into later training" is absent
5. taught: see IN10
6. mentioned (upgraded in part): `ai-eng:aie-sandbox-cred-brokering` teaches that a token in an environment variable is readable by the agent and every dependency, and `ai-eng:aie-trials-at-scale` point 3 teaches routing every model call through one gateway with one key; neither says that such a gateway concentrates every key and is therefore the target (the inverse risk); LiteLLM's role is absent
7. (Added by the checker; follow-up "where does the time go in a fleet?") A pointer: IN47 point 1 gives the only public number (p90 trajectories waited 82% of their time for a compute container). Taught by nothing else in the vault; written on the IN47 scheduler card, linked here by wording.
**Write these:** 1, 2, 4 and 6 as one card "一套公开的评测 harness 长什么样" (diagram of the Archipelago flow with the numbers). The generic fleet design is `x-fleet-tasks` X6a.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-sandbox-iso-kvm-firecracker`, `ai-eng:aie-trials-at-scale`, `vercel-deck:vcl-lessons-evals-scale`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN07 · **Evidence:** `industry.md` 4.5; `role_team.md` section 5 `archipelago` row

## IN21 · W2 · missing · home `industries:human-data.software.payouts` (NEW, title 「给多国合同工付款」)

**Learner question** (DERIVED): 跨国零工平台的付款有哪些工程约束？
**Points (all):**
1. Reported: Outlier pays weekly via PayPal, Airtm or ACH (an aggregator, low); Outlier's terms let it delay or suspend payment during a task investigation and withhold accrued amounts on a violation (Rest of World via search, medium); Scale says delays are "exceedingly rare" and come from wrong payment details or suspected fraud (Fast Company via search, medium); Remotasks stopped operating in Kenya, Nigeria and Pakistan in March 2024.
2. Engineering consequences (inference, labelled): payout rails differ by country; payment holds are an anti-fraud control; tax forms and classification depend on country; stopping a project stops income immediately.
3. No primary source on how Mercor pays (provider, schedule); do not assert one.
**Coverage:** 1-3 absent (`payments` domain teaches payment-system design; not opened further because the object here is a labour platform, not a processor).
**Write these:** one short card, points 1 and 2, with 3 as the closing line; weight is low and the writer may fold it into the fraud card IN17 if the card budget is tight.
**Existing cards to read first (do not duplicate):** none.
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN17 · **Evidence:** `industry.md` 4.6

## IN22 · W5 · thin · home `industries:human-data.software.security` (NEW, title 「安全与供应链：这个行业为什么把它当销售功能」)

**Learner question** (DERIVED; the most current event in the field): 一家数据标注公司被供应链攻击，会出什么事？
**What is screened:** the mechanism of a dependency compromise and the customer consequences.
**Points (all):**
1. Mechanism (Mercor, March 2026): a compromised LiteLLM package carried credential-harvesting malware for about 40 minutes; malicious versions were published about 2026-03-24 to 03-30 (TeamPCP linked); Mercor confirmed on 2026-03-31, saying it was "one of thousands of companies"; a group claimed 4 TB (candidate profiles, PII, video interviews, source code, Slack and ticketing data, API keys).
2. Consequences: Meta paused all work indefinitely (Wired first, early April; TechCrunch 2026-04-09); OpenAI investigated but did not pause; contractors on Meta projects were barred from logging hours; contractor class actions followed (IN50).
3. What the company reported later: investigation results announced about 2026-07-07: only a "limited subset" of the five million experts was affected, no employees, few customers; new controls: dependency audit, stricter access, penetration testing, continuous monitoring; Mercor did not say whether it still uses LiteLLM (StaffingIndustry 2026-07-08).
4. The inference for the field (labelled): security attestation and isolation of each lab's data become sales features, i.e. engineering work.
5. The harness link: a harness that proxies every model call holds every API key (IN20).
7. (Added by the checker; follow-up "what would you have done differently?", general engineering, not a Mercor claim) Controls against a poisoned dependency: pin exact versions with hashes and update on purpose; do not install "latest" in build or deploy (the malicious versions lived about 40 minutes, so anyone resolving an unpinned version in that window was exposed); a cool-down before adopting a new release; least-privilege and short-lived credentials so a harvested key expires quickly; an egress allowlist so a harvester cannot send data out; per-customer credential and data isolation so one compromise does not reach every lab.
8. Incident-response order the learner can state: contain (revoke and rotate keys, pull the package), scope (what was readable from the affected hosts), notify (customers, regulators, affected people), harden (the list in point 7). Reasoning, marked.
6. Second incident, late November 2026: see IN49 (live, anonymous sources).
**Coverage:**
1. mentioned: `ai-dev:aid-supply-chain` (four risk types: hallucinated package, malicious package, poisoned skill, poisoned MCP server; "锁版本；审查新增依赖；最小权限的 CI"); the incident itself is absent
2-4. absent
5. mentioned: `ai-eng:aie-sandbox-cred-brokering` (an env-var token is readable by every dependency: the mechanism the harvester used; the gateway-concentration inverse is absent, see IN20 point 6)
7. taught in pieces (checker): pin and review dependencies, least-privilege CI = `ai-dev:aid-supply-chain`; short-lived, per-session credentials = `ai-eng:aie-sandbox-cred-short-lived`; egress firewall = `ai-eng:aie-sandbox-cred-brokering`; absent: hashes, release cool-down, per-customer isolation as a sales feature
8. absent (reasoning)
**Write these:** points 1 to 3 are the incident itself and are written once, in IN48 (the Mercor-specific card). This leaf writes points 4, 5, and the absent parts of 7 and 8 as one card "为什么安全证明成了销售功能" (a harness that proxies every model call holds every key; per-lab data isolation as a feature), with IN48 named as the worked case. The claimed 4 TB is a claim by the attacker group and IN48's card says so.
**Existing cards to read first (do not duplicate):** `ai-dev:aid-supply-chain`, `ai-eng:aie-sandbox-cred-brokering`, `industries:security.ai`
**Known problems in cited cards (report, do not fix):** the research's own sources disagree on "five suits within a week": TechCrunch 2026-04-09 says five contractors had sued by then via Business Insider with no filing dates; do not write "within a week".
**Requires:** IN20 · **Evidence:** `industry.md` 4.7; `company.md` section 4 item 2


## IN23 · W4 · missing · home `industries:human-data.outlook.insourcing` (NEW under `human-data.outlook`, title 「走向之一：实验室自建团队，压缩供应商」)

**Learner question** (DERIVED): 实验室会不会把人类数据自己做了？
**What is screened:** a position with evidence and a counter-argument, not a prediction.
**Points (all):**
1. Evidence for: SemiAnalysis (medium): interviewees reported "substantially more in-housing"; OpenAI builds an in-house human-data team to cut vendor margins and uses a private contractor platform; Cursor-like neolabs use user data; Anthropic works with more than a dozen vendors "aiming to commoditize environments"; a16z's Jennifer Li (TechCrunch 2025-09): all big labs build environments in-house and also evaluate vendors; Sherwin Wu (OpenAI) said he is "short" on environment start-ups.
2. Evidence against: a Sacra note argues vendors are becoming permanent infrastructure (search snippet, low).
3. Inference (labelled): vendors that sell only labour hours are exposed; vendors that own software (Deeptune, Snorkel) or evaluation brands (APEX, GDPval-like) are less so.
4. Buying behaviour by lab (SemiAnalysis, medium): Anthropic is often the first customer, using exclusive contracts; OpenAI buys from a smaller pool but spends more; DeepMind buys per research team.
**Coverage:** 1-4 absent (`ai-literacy:ail-industry-labs-vendor-risk` is about application developers depending on one lab, the opposite side).
**Write these:** one card with a two-column "支持 / 反对" table, the inference last and marked 推断, and the buying-behaviour lines as a second block.
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-industry-labs-vendor-risk`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN02, IN05 · **Evidence:** `industry.md` 2.1, 5 item 1

## IN24 · W3 · missing · home `industries:human-data.outlook.synthetic` (NEW, title 「走向之二：合成数据与 agent 造环境」)

**Learner question** (DERIVED): 合成数据会不会取代专家？
**Points (all):**
1. The 2026 International AI Safety Report is cited (WEF via search, medium) for synthetic approaches working best where answers can be checked (maths, code).
2. OpenSWE built 45k environments for $1.47M with agents (IN19 point 3).
3. Snorkel's growth is a hybrid of its own models plus experts (TechCrunch 2026-09-22).
4. xAI cut at least 500 of 1,500 generalist annotators on 2025-09-12 while promising a 10x rise in specialist tutors (BI via TechCrunch 2025-09-13, medium).
5. Inference (labelled): generalist volume falls first; the demand that remains is for judgement a checker cannot encode, plus authoring of graders.
**Coverage:** 1-5 absent in industry terms. Mechanism of synthesis, its verification and the model-collapse caveat are taught by `ai-eng:aie-synthetic-data-pipeline` (flow, verification, four risks); the "answers that can be checked" point is the same as its "能程序验证的优先".
**Write these:** 1 (as a line), 3, 4, 5 as one card; 2 is a pointer to IN19.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-synthetic-data-pipeline`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN19, IN23 · **Evidence:** `industry.md` 5 item 2

## IN25 · W4 · missing · home `industries:human-data.outlook.concentration` (NEW, title 「走向之三：客户集中与供应商中立」)

**Learner question** (DERIVED): 这个行业最大的结构风险是什么？
**Points (all):**
1. Three to six buyers. Mercor H1 2026: about 91% of revenue from foundation-model makers (The Information via aiweekly, secondhand).
2. Scale lost OpenAI and Google after Meta took 49% (2025-06; Meta paid $14B per `industry.md`, $14.3B per `company.md`: unreconciled, quote "about $14B").
3. Mercor's two security incidents in 2026 produced pauses by Meta, Google and (reported) Anthropic (IN48, IN49).
4. Inference (labelled): security attestation and per-lab data isolation become sales features, i.e. engineering work.
5. Neutrality is the asset: the opening Mercor used in 2025 was Scale's loss of it; after Mercor's own breach some work reportedly moved to Handshake, Surge and Prolific (one Sacra note, low).
**Coverage:**
1. absent
2. absent
3. absent
4. absent
5. absent
(`ai-literacy:ail-industry-labs-vendor-risk` and `ai-industry:aii-circular-structure` are about other dependencies: opened only the first; not used.)
**Write these:** one card with a diagram (3-6 buyers → vendors; arrows for Scale-Meta and Mercor-incident). Points 3 and 5 stay at "据报道".
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-industry-labs-vendor-risk`
**Known problems in cited cards (report, do not fix):** the Meta figure conflict above.
**Requires:** IN23, IN33 · **Evidence:** `industry.md` 5 item 3, 2.1; `company.md` section 2

## IN26 · W4 · missing · home `industries:human-data.outlook.labor-law` (NEW, title 「走向之四：合同工认定」)

**Learner question** (DERIVED): 合同工模式有什么法律风险，为什么说它影响利润结构？
**Points (all):**
1. Scale agreed a $12.5M California settlement (McKinney v. Scale AI, SF Superior Court CGC-24-620481; preliminary approval, final hearing listed 2026-10-30, outcome unconfirmed; BI: it no longer accepts California gig workers; the $12.5M is from settlement-administration pages, not Bloomberg Law; medium).
2. Surge faces a May 2025 class action alleging misclassification; Surge calls it without merit.
3. Bloomberg Law 2026-09-29: new suits against Handshake AI, Mercor and Assured Robot Intelligence (acquired by Meta) allege misclassification of annotators and engineers; a search summary counts at least five AI-trainer suits pending in California and one in Texas (only Mercor, Handshake and Assured are named in the readable part).
4. White v. Mercor.io Corp., N.D. Tex. 6:26-cv-00201-H, filed 2026-05-08 (see IN50).
5. Inference (labelled): if courts rule against contractor status, the 60-70% payout model gains employer taxes and benefits and the marketplace structure has to change; this is why "gross vs net" (IN04) matters.
**Coverage:** 1-5 absent. (`career:car-rl-mech-fbi-psa-indicators` and `test-release:tr-triage-classification-misclassify` matched the search only by word; the second is about bug triage, the first about fake remote workers, neither relevant.)
**Write these:** one card, points 1-3 and 5 (the exposure arithmetic: moving a 60-70% payout to employee cost adds employer payroll taxes and benefits on top; the card gives no percentage because the research gives none); point 4 stays in IN50.
**Existing cards to read first (do not duplicate):** none.
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN04 · **Evidence:** `industry.md` 5 item 4; `company.md` section 4 item 4

## IN27 · W3 · missing · home `industries:human-data.outlook.volatility` (NEW, title 「走向之五：项目取消与薪资波动」)

**Learner question** (DERIVED): 平台上工人的收入为什么会突然变？
**Points (all):**
1. Mercor ended Meta's "Musen" project on 2025-11-11 (more than 5,000 people at peak, "project scope changes"), then offered "Nova" at $16/h against about $21/h (16/21 = 76%); Mercor called the account "inaccurate" and says work is "temporary, project-based" (BI via AOL, medium-high).
2. Foody said average pay is $95/h against $30/h at Scale and Surge (September 2025, a BI-reported claim). Both facts can be true: a high average from specialist projects, generalist projects far lower.
3. Scale 2025: effective pay on some Outlier projects fell from about $50/h to about $20/h (IN18). Kenya contractors reported opportunities falling sharply since late 2024 (BI).
**Coverage:** 1-3 absent.
**Write these:** one card "平均数和个案可以同时为真" using points 1 and 2 as the example.
**Existing cards to read first (do not duplicate):** none.
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN03 · **Evidence:** `industry.md` 5 item 5; `company.md` section 4 item 5

## IN28 · W3 · thin · home `industries:human-data.outlook.benchmark-credibility` (NEW, title 「走向之六：基准可信度也是需求」)

**Learner question** (DERIVED): 基准一个个失效，对这个行业是好事还是坏事？
**Points (all):**
1. OpenAI stopped reporting SWE-bench Verified (2026-02-23), recommended SWE-bench Pro, then on 2026-07-08 retracted that and estimated about 30% of Pro tasks broken, naming no replacement; Epoch rates both "Flawed" (search snippet).
2. That is demand: someone has to author valid private tasks, and vendors sell exactly that.
**Coverage:** 1 mentioned (see IN12); 2 absent.
**Write these:** point 2 as one line appended to the IN12 dated card; no separate card (duplicate otherwise).
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-evals-benchmarks-contamination-and-gaming`
**Known problems in cited cards (report, do not fix):** see IN12.
**Requires:** IN12 · **Evidence:** `industry.md` 5 item 6

## IN29 · W3 · missing · home `industries:human-data.outlook.governance` (NEW, title 「走向之七：利益冲突与治理」)

**Learner question** (DERIVED): 创始人投资了一家公司，然后自己的公司收购了它，怎么看？
**Points (all):**
1. Foody was an angel in Deeptune's $43M Series A (led by a16z, 2026-03/04) about three months before Mercor announced it would buy Deeptune (2026-07-09, terms undisclosed) and told Fortune the investment was "in a lot of ways the main motivation, actually" for an acquisition (Fortune 2026-07-09, medium-high).
2. No source says the board reviewed his stake.
3. The reading rule: state the fact, state what is not known, do not infer wrongdoing.
**Coverage:** 1-3 absent.
**Write these:** one short card; the writer reads the Fortune article's wording before quoting.
**Existing cards to read first (do not duplicate):** none.
**Known problems in cited cards (report, do not fix):** the research gives "2026-03" for the Series A in `company.md` and "2026-04" in `industry.md`; write "about three months before" with no month for the round.
**Requires:** IN40 · **Evidence:** `industry.md` 5 item 7; `company.md` section 2

## IN30 · W3 · missing · home `industries:human-data.outlook.geopolitics` (NEW, title 「走向之八：地缘政治与出口」)

**Learner question** (DERIVED): 中国实验室买美国的专家数据，为什么成了新闻？
**Points (all):**
1. Surge reportedly supplies Chinese labs as well as US customers (Forbes via Contrary, low-medium).
2. Mercor said it is ending China sales (December 2026); Surge also winding down per one source (low-medium). Details are IN49.
3. Defence is growing: Surge's US Army and Air Force customers (Contrary), Scale's up-to-$199M defence awards (BI).
**Coverage:** 1-3 absent (`ai-industry:aii-china-chips-checkpoints` is about chip export, not data; not opened further).
**Write these:** one card, points 1-3, with IN49 as the case.
**Existing cards to read first (do not duplicate):** none.
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN25 · **Evidence:** `industry.md` 5 item 8

## IN31 · W4 · thin · home `industries:human-data.outlook.direction` (NEW, title 「走向之九：产品往哪里走」)

**Learner question** (DERIVED; X43, HM "where is the field going"): 未来两年这个行业的产品会变成什么？
**Points (all):**
1. Longer-horizon, end-to-end tasks across tabs and apps; enterprise workflows (expense reports, pivot tables, CRM updates) built as MCP tools, Playwright tasks or screenshot computer use (Epoch).
2. Enterprise evals for non-lab companies (Mercor's Series D use of funds: "research, evaluation methodology development, and expansion of post-training infrastructure"; Snorkel).
3. Robotics data: micro1's home-recorded demonstrations, Scale's robotics lab, Handshake's robotics team; Mercor's planned 2027 Asia office aimed at robotics data (The Information via Dealroom 2026-11-30).
4. Product partners: Benchling with Anthropic, Shopify and Stripe with OpenAI.
5. The doubt: Karpathy is "bullish on environments and agentic interactions" but "bearish on reinforcement learning specifically" (TechCrunch 2025-09), so demand depends on RL continuing to pay off.
**Coverage:**
1. mentioned: `ai-literacy:ail-agents-computer-use-vs-api` (computer use as a fallback when there is no API)
2-5. absent
**Write these:** one card with a "三个方向 + 一个疑问" layout (enterprise evals, longer tasks, robotics; the doubt).
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-computer-use-vs-api`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN23 to IN30 · **Evidence:** `industry.md` 5 item 9

---

## IN32 · W3 · missing · home `industries:human-data.players.surge` (NEW under `human-data.players`, title 「Surge AI」)
**Learner question** (DERIVED): Surge 是什么，和 Mercor 怎么区别？
**Points:** (1) Sells RLHF, rubrics, evals and RL environments to labs (OpenAI since 2021, Anthropic since 2022, Google, Meta, Microsoft, Mistral per Contrary; US Army and Air Force by August 2026); Data Annotation is its contractor-facing brand. (2) Revenue $1.2B in 2024 (Forbes via TechCrunch), about 250 staff, bootstrapped, profitable "since nearly its first day" (founder Chen per Contrary); talks at $15B (Reuters 2025) and $25B+ (Bloomberg 2025-07-30), no closed round reported through August 2026; more than 1M gig workers in 50 countries; per-project fee, no published pricing; Meta reportedly spent $150M in 2024. (3) May 2025 class action on misclassification, Surge calls it without merit. (4) Markets RL environments as its biggest product as of August 2026 (Contrary, medium; the page also names model releases the research could not verify, so low for those). (5) Quality-first, no outside money. (6) Added by the checker from `industry.md` section 6: the revenue figure has a conflict to show: $1.2B for 2024 (Forbes via TechCrunch) against "$1B+" (Reuters) and a Dealroom estimate of $1.4B for 2025; only the 2024 figure is reported, the 2025 one is an estimate.
**Coverage:** 1-6 absent.
**Write these:** one card in the `ind-freight-flexport` shape (table: business, scale, money, legal; one line "与 Mercor 的区别：不靠招聘市场、不接外部资金").
**Existing cards to read first (do not duplicate):** `industries:freight.players.flexport` card shape. **Known problems:** none. **Requires:** IN01, IN04 · **Evidence:** `industry.md` 2, 6 (Surge row)

## IN33 · W4 · missing · home `industries:human-data.players.scale` (NEW, title 「Scale AI」)
**Learner question** (DERIVED): Meta 入股之后 Scale 怎么了？
**Points:** (1) Data engine (Outlier and Remotasks contractors), government and enterprise applications, SWE-bench Pro. (2) Meta paid about $14B for 49%, valuing Scale at $29B (2025-06); about 14% of about 1,400 staff cut 2025-07; OpenAI and Google stopped using it; secondary price reportedly $9-15B (Augment CEO) or $7.3B (Caplight; Scale disputes); won up to $199M of US defence contracts. (3) Settled California misclassification suits (IN26). (4) Neutrality lost: labs do not want a Meta-affiliated vendor to see their data (BI via AOL). (5) Scale says Q4 2025 was its biggest quarter and the data business more profitable than before. (6) Scale v. Mercor and Ling (IN50). (7) Revenue 2024: $870M (Reuters, Dealroom) against $1.4B (SemiAnalysis) unresolved (IN05).
**Coverage:** 1-7 absent (`career:car-rl-ai-lab-poaching-suits` mentions the suit in one table row; opened).
**Write these:** one card, same shape as IN32, with the line "中立性是资产" and the Meta fact as the hinge.
**Existing cards to read first (do not duplicate):** `career:car-rl-ai-lab-poaching-suits`. **Known problems:** the Meta figure conflict ($14B vs $14.3B) in IN25. **Requires:** IN25 · **Evidence:** `industry.md` 2; `company.md` section 2

## IN34 · W2 · missing · home `industries:human-data.players.turing` (NEW, title 「Turing」)
**Points:** (1) Coding and STEM data for labs (AGI Advancement), remote-engineer staffing, LLM apps (Turing Intelligence). (2) Series E $111M at $2.2B (2025-03-06, Khazanah); ARR about $300M at end of 2024 (TechCrunch), profitable; about 4M coders on the platform; no 2025-26 figure found. (3) OpenAI asked it in 2022 to generate code because code in training data improved reasoning. (4) One of the four vendors in the congressional letter of 2026-12-14 (IN49).
**Coverage:** absent. **Write these:** one short card. **Existing cards:** none. **Known problems:** none. **Requires:** IN01 · **Evidence:** `industry.md` 2

## IN35 · W3 · missing · home `industries:human-data.players.handshake` (NEW, title 「Handshake AI」)
**Points:** (1) PhD, STEM and professional expert data for "essentially every frontier model builder". (2) AI gross run rate $550M (January 2026), nearly $1B (April 2026), "zero to $1bn in 15 months" (July 2026); total gross ARR about $1.15B including recruiting; net approaching $300M; last priced round $200M Series F at $3.5B (2022), $434M raised. (3) Acquired Cleanlab (acqui-hire, announced 2026-01-28; terms undisclosed) and Taro (February 2026; price unknown). (4) The 18M-student career network is the supply funnel: 89% of last month's AI workers came from it; moved staff to five days in office and about 100 left (dealroom 2026-07-24). (5) Expert postings roughly $75-125/h, students about $55/h (IN03). (6) Named in the 2026-09-29 misclassification suits (IN26).
**Coverage:** absent. **Write these:** one card. **Known problems:** none. **Requires:** IN03, IN04 · **Evidence:** `industry.md` 2, 4.1

## IN36 · W3 · missing · home `industries:human-data.players.micro1` (NEW, title 「micro1」)
**Points:** (1) AI-interviewed expert network (its recruiter agent "Zara"), robotics demonstrations. (2) $35M Series A at $500M (2025-09-12); above $100M ARR claimed December 2025; "$500M gross run rate" reported September 2026. (3) Started as an AI recruiter like Mercor. (4) Its CEO Ali Ansari published the 2025-12-02 report on Chinese labs and data vendors and pressed Foody (IN49), and gave the $10-15B market-size forecast (IN05; a self-interested source).
**Coverage:** absent. **Write these:** one card. **Known problems:** none. **Requires:** IN16 · **Evidence:** `industry.md` 2; `company.md` section 4 item 3

## IN37 · W2 · missing · home `industries:human-data.players.invisible` (NEW, title 「Invisible Technologies」)
**Points:** AI training plus enterprise AI operations; $100M at about $2B (2025-09, Vanara); $134M revenue in 2024 (Sacra); about 250-350 staff; acquired WeCP 2026-03 (one aggregator, low); no 2026 round found.
**Coverage:** absent. **Write these:** one short card, all figures labelled with source. **Known problems:** none. **Requires:** IN01 · **Evidence:** `industry.md` 2

## IN38 · W3 · missing · home `industries:human-data.players.snorkel` (NEW, title 「Snorkel AI」)
**Points:** (1) Expert-in-the-loop datasets, RL environments, synthetic generation. (2) $350M Series E at $3.5B (2026-09-22, Insight, S32), run rate $375M (18x in 12 months); Series D $100M at $1.3B 17 months earlier; another snippet says "$350M+", the company figure $375M is used. (3) Began as programmatic labelling software (Stanford, 2019; the idea, weak supervision with labelling rules, is taught by `ml-system-design:msd-data-collection-labeling-weak-active`, which names the open-source tool and its probability labels, so the card links to it by wording); sells outcomes, not labour; expert pay is booked as cost of goods sold, so its figure is not comparable with gross-reporting marketplaces (IN04). (4) Data-as-a-service since 2025.
**Coverage:** absent. **Write these:** one card; the comparison with gross-reporting vendors is its point. **Known problems:** none. **Requires:** IN04 · **Evidence:** `industry.md` 2, 6

## IN39 · W2 · missing · home `industries:human-data.players.legacy-small` (NEW, title 「老牌与小厂：Labelbox、Toloka、Appen」)
**Points:** Labelbox platform plus Alignerr expert network (above $100M ARR by December 2025 citing TechCrunch via aggregator, low; "over one million" experts, low; no primary source read); Toloka crowd plus expert, Nebius-backed, about $72M raised (a listing, low), no 2026 numbers; Appen, ASX-listed legacy crowd labelling, H1 2026 group revenue A$119.9M (a search snippet of a filing, not opened, low), "the legacy generalist model the shift to experts left behind".
**Coverage:** absent. **Write these:** one card with a "未读到原始来源" column; every row labelled low. **Known problems:** none. **Requires:** IN01 · **Evidence:** `industry.md` 2

## IN40 · W3 · missing · home `industries:human-data.players.prime-intellect`, `.mechanize`, `.deeptune` (three NEW nodes, titles 「Prime Intellect」「Mechanize」「Deeptune」)
**Learner question** (DERIVED): 环境创业公司有哪几家，各自押什么？
**Points:** (1) Prime Intellect: open Environments Hub ("Hugging Face for RL environments"), compute, RL training; $130M Series A at $1B (2026-07-08, Radical Ventures; NVIDIA, Intel, Dell); run rate $100M and 6,000+ customers per TechCrunch via Digg (search result, medium); Dealroom's table lists the Series A at $520M, conflicting with $1B; Karpathy is an investor. (2) Mechanize: a few high-fidelity coding environments mostly for Anthropic per two sources; offers engineers $500k salaries (TechCrunch 2025-09); BI reported (via aiweekly 2026-09-11) a Google talent-and-non-exclusive-licence deal worth about $1.5B or more, terms unconfirmed, a superseded Dealroom entry says Google did not acquire the company; the "quality over count" bet. (3) Deeptune: simulated enterprise software (Excel, Salesforce, Slack) for agent training; $43M Series A (a16z, 2026-04 per `industry.md`, 2026-03 per `company.md`); bought by Mercor 2026-07-09, terms undisclosed; the team recreated "hundreds of enterprise applications" over two years. (4) Other makers named by SemiAnalysis: Habitat, Fleet, Vmax, Preference Model, Bespoke Labs, Veris.ai, HUD, The LLM Data Company, RunRL, Osmosis, Applied Compute, Adaptive ML; "most vendors are seed-stage, under 20 employees and 1-3 customers".
**Coverage:** absent. **Write these:** three short cards (one per node) plus point 4 as one line on the Prime Intellect card. Mechanize's deal wording stays "据报道，条款未确认". **Known problems:** the two conflicts above are written as conflicts, not resolved. **Requires:** IN07 · **Evidence:** `industry.md` 2


## IN41 · W5 · missing · home `industries:human-data.players.mercor.business` (NEW; `players.mercor` is a parent node with eleven children and one overview card, this one; title 「Mercor：卖什么、卖给谁、怎么算钱」)

**Learner question** (DERIVED; the first question about any company): Mercor 是做什么的？谁付钱？
**What is screened:** a one-minute, correct, dated description.
**Points (all):**
1. Core product: it recruits domain experts (engineers, bankers, lawyers, doctors, consultants) and places them on projects that train and evaluate frontier models; buyers are frontier labs first, now enterprises. Experts "fill out forms and write reports"; pay up to $200/h; labs want knowledge from former senior staff at banks, consultancies and law firms because those firms will not sell data directly (TechCrunch 2025-10-29, high).
2. Product lines named in 2025-26 coverage: the expert marketplace (RLHF, SFT, rubrics), RL environments (Sepal AI acquired February 2026, Deeptune announced July 2026), benchmarks (the APEX family, ACE), "Mercor Enterprise AI" (launched 2026-03-26 per a search-result title, "workflow capture, agent specification, quality guardrails, continual learning", snippet only), and custom enterprise evals and post-training (Series D coverage).
3. Series D wording (Pulse 2 reprint of the release, medium): customers "frontier AI labs, major technology companies, AI startups, and Fortune 500 businesses"; use of funds "research, evaluation methodology development, and expansion of post-training infrastructure"; Foody: "Every job in the economy will need its own AI agents". Futurum (an AI-assisted write-up, secondary): more than 800 US occupations "contain workflows that models have not been evaluated against"; new offices in New York and London in 2026; Mercor "reportedly spends 3x as much on inference as on employee salaries" (self-reported, unverified).
4. Named customers: OpenAI, Anthropic, Meta (TechCrunch 2025-10-29; Fortune 2026-04-02); Google ("one of Mercor's biggest customers", TechCrunch 2026-12-12); Mercor says it works with the top five labs and six of the Magnificent Seven (Contrary); Alibaba bought software-engineering RL environments (The Information via Dealroom 2026-11-30). Enterprise customers by name: none found. Concentration: "most revenue comes from a few AI labs" (TechCrunch 2025-10-29); about 91% from foundation-model makers in H1 2026 (secondhand).
5. How money flows: it bills customers by the hour for expert time and pays experts a share; contractors get 60-70% of billings (IN04).
6. One sentence the card ends with: origin is an AI recruiting marketplace, so matching and vetting is the core (IN16).
**Coverage:** 1-6 absent (no card names Mercor except `career:car-rl-ai-lab-poaching-suits` in one table row about the Scale suit).
**Write these:** 1 to 6 as two cards: the overview (a diagram: experts ↔ Mercor ↔ labs and enterprises, with money in both directions, and the product lines under it) and "客户与集中度" (points 3, 4). Every sentence carries its source tag inside it.
**Existing cards to read first (do not duplicate):** `industries:freight.players.flexport` (shape), `career:car-rl-ai-lab-poaching-suits`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN01, IN04, IN16 · **Evidence:** `company.md` section 1; `COMPANY_BRIEF.md` "What it is"

## IN42 · W4 · missing · home `industries:human-data.players.mercor.money` (NEW, title 「Mercor 的收入、利润和估值倍数」)

**Learner question** (DERIVED): Mercor 一年赚多少？赚钱吗？
**Points (all):**
1. Revenue over time (each number with who said it): end 2023 about $1M annualised (Sacra, low); end 2024 $34.6M (Sacra, low); February 2025 $75M run rate and "profitable" (CNBC via search; Contrary, medium); September 2025 approaching $450M (TechCrunch title; Contrary, medium); October 2025 "on track to reach $500M ARR", a projection not reached (TechCrunch 2025-10-27, high); early 2026 "on pace to exceed $1B" (The Information via TechCrunch 2026-04-09, medium); end of 2025 $760M annualised (Sacra, low); H1 2026 $614M gross revenue, a period figure, "up 70% from all of last year" (so 2025 about $361M), about 91% from foundation-model makers (The Information via aiweekly and Cryptobriefing; Sacra repeats it, medium); June to July 2026 "crossed $2 billion" gross annualised, double the start-of-year pace, about 100% in four months (Dealroom 2026-07-06 from a person with direct knowledge; Foody on X via TechCrunch 2026-07-09, high); October to December 2026 about $3B gross annualised (Sacra end of October; Forbes 2026-12-15/16 via Dealroom and TNW; not a Mercor statement, medium).
2. Arithmetic check the card shows: from about $0.76B (end 2025) to $2B (June), the average run rate over H1 is about $1.4B a year, about $0.69B for six months, which fits $614M. (0.76 + 2.0) / 2 = 1.38; 1.38 / 2 = 0.69.
3. Everything labelled "run rate" or "ARR" is gross billings before expert payouts (TNW and Sacra both say so); net is estimated at $600-800M against $2B+ gross (IN04).
4. Profitability: Foody told CNBC in February 2025 it was profitable; Contrary: $6M profit in H1 2025; Sacra: free-cash-flow profitable as of early 2026; the posting says "profitable"; a spokesperson in October 2026: "Mercor is profitable, and we're still hiring across nearly every function"; no audited number.
5. Valuation against revenue: about 25-33x net revenue (TNW arithmetic), about 7x the $3B gross run rate; about 22x run rate at the Series C (Contrary).
**Coverage:** 1-5 absent (`ai-industry:aii-lab-revenue-read` and `ai-industry:aii-valuation-bubble` teach the reading method for lab figures; they do not carry these figures).
**Write these:** one card with a timeline chart (a table is not a diagram; use a mermaid timeline or a bar listing) and one line each for points 2-5. Every row keeps its confidence tag; the three "low" Sacra rows are collapsed into one line.
**Existing cards to read first (do not duplicate):** `ai-industry:aii-lab-revenue-read`, `ai-industry:aii-valuation-bubble`
**Known problems in cited cards (report, do not fix):** none. Research caveat: Foody's "profitable" is unaudited and "run rate" mixes with period revenue; the card must keep the two kinds apart.
**Requires:** IN04, IN41 · **Evidence:** `company.md` section 1 (revenue table, profitability); `COMPANY_BRIEF.md` "Numbers"

## IN43 · W4 · missing · home `industries:human-data.players.mercor.funding` (NEW, title 「Mercor 的融资轮次」)

**Learner question** (DERIVED): Mercor 融了几轮、谁投的、估值怎么涨的？
**Points (all):**
1. Series A: 2024-09-19, $30M at $250M, Benchmark (Victor Lazarte, Bill Gurley); also General Catalyst, Peter Thiel, Jack Dorsey, Adam D'Angelo, Larry Summers, Chris Re (PR Newswire, high); Sacra's "$250M" is the valuation, not the size; some outlets say $32M.
2. Series B: 2025-02-20, $100M at $2B, Felicis lead; Benchmark and General Catalyst (TechCrunch 2025-10-27, high).
3. Series C: 2025-10-27, $350M at $10B, Felicis; Benchmark, General Catalyst; new: Robinhood Ventures (TechCrunch, high).
4. Series D: announced 2026-11-10, $750M at $20B, no lead named. Investors: Benchmark, Felicis, Fundomo, funds managed by affiliates of Apollo, G Squared, General Catalyst, Glade Brook Capital, NVIDIA, Salesforce, Sapphire Ventures, StepStone Group, XTX Ventures, Zoom (Pulse 2, medium); a securities.io headline says it included an employee tender, size and price undisclosed, which the Pulse 2 text does not mention (treat as reported); SiliconANGLE said the primary and secondary split is undisclosed. A Forge listing of a separate "Series D-1 $500M, 2026-08-06" is a snippet, unverified, ignore.
5. Timeline of the D: Bloomberg reported talks at $20B on 2026-07-09 with a term sheet in hand (TechCrunch 2026-07-09); NVIDIA reported weighing investment 2026-08-19 to 22 (snippet-level); a repost on 2026-12-09 explains a "Dec 9" date and is not a second round.
6. A valuation ladder: $250M → $2B → $10B → $20B in 26 months (2024-09 to 2026-11); the arithmetic 20/0.25 = 80x.
**Coverage:** 1-6 absent.
**Write these:** one card, a mermaid timeline with round, size, valuation and lead; the tender and the "D-1" line as a single "不确定" footnote line. Series B lead: both TechCrunch and Sacra say Felicis; `industry.md` 2 does not name a lead for B, use `company.md`.
**Existing cards to read first (do not duplicate):** `career:car-reading-company-finances` (what to look at; it carries no Mercor data)
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN42 · **Evidence:** `company.md` section 1 "Funding rounds"; `industry.md` 2 Mercor row, 6

## IN44 · W3 · missing · home `industries:human-data.players.mercor.history` (NEW, title 「Mercor 的来历与转向」)

**Learner question** (DERIVED): 三年前的 Mercor 和现在的 Mercor 是同一家公司吗？
**Points (all):**
1. 2023-01: founded by Brendan Foody, Adarsh Hiremath, Surya Midha as a manual (WhatsApp and Google Sheets) marketplace linking overseas developers, mostly in India, to US startups; first client $500 a week, Mercor kept about 30% (Contrary, medium).
2. Mid-2023: built an AI interviewer (a 20-minute structured video interview). 2024-03: the founders get Thiel Fellowships and leave college.
3. 2024: pivot from recruiting to supplying experts to labs for post-training; cause as told: labs needed domain experts, not generalist labelers; Contrary dates the pivot "2024-2025"; a report that an early investor warned against the data market in 2024 is unverified.
4. 2025-05: Sundeep Jain (ex Uber CPO and SVP Engineering, ex Google) joins as first President. 2025-06 to 08: Meta invests in Scale for 49%; OpenAI and Google reportedly cut ties with Scale; Mercor picks up share; Meta kept working with Mercor (TechCrunch 2026-04-09). 2025-09-03: Scale sues Mercor (IN50). 2025-10: Series C; APEX and ACE benchmarks launched; Midha moves from COO to board chairman.
5. 2025-12: APEX-SWE (blog 2025-12-21 by search metadata); ACE leaderboard. 2026-01: APEX-Agents (blog 2026-01-21; TechCrunch 2026-01-22): frontier models completed under 25% of long-horizon tasks. 2026-02-05/06: acquires Sepal AI (YC S24, data and RL environments; terms undisclosed). 2026-03-26: Enterprise AI platform post (title only). 2026-07-09: Deeptune deal (IN29). 2026-11-10: Series D, "Enterprise" positioning, Foody and Hiremath named co-CEOs.
6. What caused the turns (the research's own list, the last item is Mercor's own framing): labs shifting from generalist labelling to experts then environments and evals (industry-wide, IN02); the Scale and Meta deal pushing labs to second sources; rubric-graded tasks and agent benchmarks being what labs now buy; enterprises wanting evals on their own workflows (Series D framing, Mercor's own claim). Anything beyond that is inference.
**Coverage:** 1-6 absent.
**Write these:** one card, a vertical timeline; the "what caused the turns" as the last block.
**Existing cards to read first (do not duplicate):** none.
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN02, IN41 · **Evidence:** `company.md` section 2; `COMPANY_BRIEF.md`

## IN45 · W3 · thin · home `industries:human-data.players.mercor.leaders` (NEW, title 「Mercor 的创始人与管理层」)

**Learner question** (DERIVED): 公司现在谁在管？
**Points (all):**
1. Brendan Foody: co-founder, CEO, styled Co-CEO in the Series D release; Thiel Fellow; "youngest self-made billionaire at 22" (Forbes via Wikipedia).
2. Adarsh Hiremath: co-founder; CTO in most 2025 sources; co-CEO in the Series D release (Pulse 2) and, per a search result, on mercor.com/mission (page itself 403); Wikipedia still says CTO (stale); who holds the CTO title now is unknown. Co-author of APEX-SWE (arXiv 2601.08806).
3. Surya Midha: co-founder, COO through Series B, board chairman since October 2025 (Contrary: "former COO, Board Chairman"). The claim that Jain's operations focus pushed him aside is not in the Gazetteer article the research read; ignore it.
4. Sundeep Jain: President since May 2025; no departure report found.
5. Security leaders named by Foody's X post of 2026-12-17 (via TNW): Aaron Brown, Arty Vohmincevs and Sundeep Jain; partners Palo Alto Networks and Mandiant. A directory snippet lists Kevin Shiau (ex Tesla) as CFO (low). Spokesperson Heidi Hagberg.
6. Heads of engineering, Applied AI, Code Data and research: not found in any public source. Bertie Vidgen appears as a paper author, his title unverified. Job-board titles show an Applied AI organisation with engineering managers, tech leads (Search, Evals, Backend), an "Enterprise Applied AI Leader" and a "VP of Enterprise AI" (unnamed).
**Coverage:** 1-6 absent.
**Write these:** one card; point 6 is printed as "公开信息里没有" so the learner does not invent. The named interviewer (section F of the research, `people.md`) is private-match material and does not appear.
**Existing cards to read first (do not duplicate):** none.
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN41 · **Evidence:** `company.md` section 3

## IN46 · W4 · thin · home `industries:human-data.players.mercor.products` (NEW, title 「Mercor 的产品：Studio、APEX 评测、AI 面试官、企业平台」)

**Learner question** (DERIVED; "do you know what our data is for"): Mercor 除了撮合专家还卖什么？
**Points (all):**
1. Studio (job postings P8 and P9): "the product thousands of domain experts use to design, generate and verify RL environments"; "Agents draft the tasks, environments and graders, and experts steer and correct them"; it shows "agentic QC views that show what failed and why, and let people fix it where they find it"; new environment types as configuration "ship in a day without an engineer writing code".
2. Org as the postings imply it (inference, labelled): Applied AI (Evals, Systems or Code Data, Environments Platform, Frontier Engineering, AI Data Systems, an Applied AI PM); Core Engineering (Agents with Automation and Studio sub-teams, Studio Platform, Real Environments, Frontier Data Products); Enterprise Agents as a separate department (consistent with the 2026-03-26 Enterprise AI launch).
3. Benchmarks: APEX-v1-extended (arXiv 2509.25721: four jobs, n = 400 held-out, GPT-5 top at 67.0% in the extended report); APEX-Agents (arXiv 2601.14242: 24 authors including Vidgen, Foody, Nitski; v3 abstract: 480 tasks, 33 worlds, best Pass@1 24.0% by Gemini 3 Flash with thinking high, eight agents tested; 30,720 trajectories; open data `apex-agents` with 34,976 downloads; `apex-agents-pro` 100 Harbor tasks); APEX-SWE (arXiv 2601.08806, 13 authors; the "Mercor + Cognition" affiliation claim is unverified); CoworkerBench (arXiv 2611.36650, 2026-11-26: 100 tasks, 566 checks, simulated clock, coworker agents); OpenWorldEngineer (26 long-horizon engineering tasks: kernels, CAD, forecasting, ETL).
4. APEX-SWE finding: successful agents verify assumptions against system state; 52% of integration failures were "insufficient verification" (open-loop execution), 22% bad environment understanding, 14% specification non-compliance, 12% execution failure; for observability tasks 38% bad context handling, 28% insufficient verification, 18% infrastructure failure, 16% execution failure.
5. The training-effect claim: Sequoia talk (Foody, 2026-12-18) says "corporate law going from 4.7% to 26.6%" in a GLM 4.7 post-training run on "APEX Agents (1,800 tasks)"; a summary says about 2,000 cases and ZenML says 1,928 expert-created training tasks with a held-out 480-task benchmark moving from 16.11% to 27.29%; the figures differ across sources and the card says so.
6. The marketplace's own AI interview and hireability score (IN16 point 1): about 20 minutes, role-specific questions, transcribed and evaluated, up to three retakes (help page, high). The "resume → automated interview → hireability score" pipeline description is from a low-confidence prep guide (`techinterview.org`, updated 2026-08-02) and is not Mercor's own statement.
7. Open-source arm: GitHub org `Mercor-Intelligence` (created 2025-09-19, 12 public repositories): `archipelago` (313 stars, last push 2026-11-29, Apache-2.0), `apex-swe` (MIT, 85 stars), `ApexAgents-SkyRL-Recipe` (230 stars), `coworker-bench`, `OpenWorldEngineer`, `apex-evals` (CC-BY-4.0) and others (stars as of 2026-12-18).
**Coverage:** 1-7 absent as Mercor facts. Generic knowledge near them: `ai-literacy:ail-evals-benchmarks-what-a-score-is` (benchmark = questions + grader + settings), `ai-literacy:ail-evals-leaderboards-what-each-measures`.
**Write these:** two cards: "Studio 与企业平台" (points 1, 2 marked as inferred from postings) and "APEX 家族与开源" (points 3, 4, 5, 7). Point 6 is one line on the AI-interview side of IN16. The 4.7 → 26.6 figure and the dataset size are written with all three versions visible.
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-evals-benchmarks-what-a-score-is`, `ai-literacy:ail-evals-leaderboards-what-each-measures`
**Known problems in cited cards (report, do not fix):** none. Research caveat: `apex-agents` task count 480 (v3) against 240 on an older leaderboard page (IN08).
**Requires:** IN08, IN41 · **Evidence:** `role_team.md` 1.1, 1.2, 5; `company.md` section 2

## IN47 · W5 · missing · home `industries:human-data.players.mercor.engineering` (NEW, title 「Mercor 公开的四篇工程文章：数字都在这里」)

**Learner question** (DERIVED; `agent_questions.md` X5, X13, X26, X8): Mercor 工程团队公开写过什么？每篇里有哪些数字？
**What is screened:** whether the learner knows the team's own published systems, which an interviewer who wrote or reviewed them can ask about. This leaf holds the named-example numbers that the general cards of `x-sched`, `x-backend`, `x-ops` and `x-fleet-tasks` refer to.
**Points (all):**
1. **Scheduler post** (Mercor Engineering, "How we 20x LLM eval throughput", 2026-09-30): 2.5 million eval workloads a week (about four a second; 2.5M / 604,800 s = 4.1), 241 models; each eval runs a model against a task in its own container; p90 trajectories spent 82% of the time waiting for a compute container and 18% running (grading 75% waiting, 25% running); the first assumption (provider rate limits) was wrong, the causes were global capacity partitioning and provider capacity underutilisation; a scheduler pass every ten seconds sets how many jobs each model runs; the per-model limit follows the gateway queue depth (step up while below target and work waits, down above, hold between); three admission rules: weighted priority tiers (a tier takes 80% of what is left), round robin across projects within a tier one job at a time, oldest first within a project; priority inherited account → project → batch; static lanes fail because each lane takes capacity from the global maximum; the six busiest lanes gained 6x to 20x over their old caps (GPT-5.5 20x, two Claude Opus versions 12x) with no new provider capacity; limits the post admits: one signal, per-model gateway limits still set by hand, other LLM-heavy workloads bypass the scheduler.
2. **Contracts post** (Mercor Engineering, "When volume grew 10x in a month and we had one week to fix it", 2026-05-22): before August 2025 about 3,000 active contracts a month, 20-50 concurrent requests of about 100 seconds each; volume grew about 10x between July and October 2025 and total operations over 25x; ops staff waited five minutes, refreshed and retried mid-operation; connection-pool exhaustion in MongoDB; vendor rate limits and timeouts; more than 60% of engineering time on manual triage; design: three layers (API, validation, database), every side effect asynchronous, the hire endpoint returns in about 100 ms; a base class with `should_execute()` and `execute()` returning ok, fail or skip; observability by default; a `route_to_api` decorator routes per company, user or project through a feature flag to the new implementation and falls back to the old one on exception; parity tooling compares API responses, database state and vendor-call behaviour; constraints: an in-flight Kafka migration, no Temporal, frozen frontend API contract and database schema, one week; results (the publisher's own): more than 10,000x capability (extrapolated requests per second), over 75x reliability, under 0.4% failure rate over millions of async operations in the first month, keep-the-lights-on work from over 60% to about 0, response from minutes to about 100 ms; vendors "run at two nines of reliability" with aggressive rate limits and wrong status codes.
3. **SRE-agent post** (Mercor Enterprise, "Offline Evaluations in Practice: Improving Mercor's SRE Agent", 2026-10-29): every eval task starts from a real incident closed by on-call with a written root cause and post-mortem, built by the agent itself in six steps from one reply in the alert thread; a frozen world, a task, an agent, a grader scored against an answer key humans confirmed afterwards; the agent writes three files (a structured decision, observations for the coordination board, a briefing for the on-call engineer); score = average of graded checks, a check that does not apply is left out; four honesty checks: world integrity, self-contained and hard to game, robust grader (deterministic checks where possible, an LLM judge only for root cause, tested on known-correct and known-incorrect answers), unambiguous task; results: Medic 0.79 against Momo 0.55 with the same model, mostly from skills and integrations (Medic lacked PostHog); five incidents with one attempt each, "a direction, not a final measurement"; cost per alert $1.86 (Momo) and $2.06 (Medic), then $7.18 to $2.26 after retiring Momo and retuning alert rules (weekly $8,295 to $345; monthly alerts 1,156 to 153).
4. **SWE-Marathon-Ext post** (2026-08-11; only the first ~9,000 characters were read): a task is a product specification (names the product, fixes the operational contract such as port, health check, persistence and start script, details the API, leaves architecture open), a golden solution, two independent hidden suites (39-187 pytest tests, and computer-use-agent tests driven by a `rubric.json`); the golden solution must score 100% on both suites across three independent grading runs; for seven of eight models the UI score was lower than the API score (7.6 points on average, paired t-test p = 0.026); one model's HubSpot build passed about 85% of deterministic checks but about 14% of UI criteria; hard axes: auth 79%, validation 63%, CRUD 53%, concurrency 50%, time logic 43%, UX 32%; Calendly scheduling 33% against a basic surface 84%; a four-stage audit of 288 rollouts: anti-cheat, timeout versus infrastructure-failure classification, token floor, grader validity; run on the Harbor harness.
5. The blog has only these three engineering posts (May 22, Aug 11, Sep 30 2026) plus the SRE post on the enterprise side (`mc-blog-index`).
6. Conversion on the card: each card prefixes its numbers with "该公司公开文章称" and carries the post date; where a number was only re-read from a text mirror (Contracts), the card says "转载文本".
**Coverage:** 1-6 absent in `industries`. Generic mechanisms are written by siblings: scheduler (`x-fleet-tasks` X5a-c, `x-sched` DR-c), Contracts handler framework (`x-backend` X13), incident-driven evals (`x-ops` X26 cards), task anatomy (`x-fleet-tasks` X8a). Existing general cards: `ai-eng:aie-eval-task-anatomy`, `ai-eng:aie-trials-at-scale`, `bagu:bagu-retry-4-layered-retry-budget`.
**Write these:** four cards, one per post, each in the shape: one-sentence problem, a diagram of the design, the post's own numbers in a table, the limits the post admits. Weight is 5 because these four posts are the most likely subject of a hiring-manager question; they must be accurate. Numbers are read from the original post by the writer through a real browser (the research did so); where the post is unreachable the card uses the research's wording and says "据报道的转述". Arithmetic to re-derive on the card: 2.5M per week = 4.1 per second; 6x to 20x; 1,156 to 153 = 87% fewer alerts; $7.18 to $2.26 = 69% lower; $8,295 to $345 weekly = 96% lower.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-eval-task-anatomy`, `ai-eng:aie-trials-at-scale`, `bagu:bagu-retry-4-layered-retry-budget`, and each sibling unit's card for the same mechanism.
**Known problems in cited cards (report, do not fix):** the research notes that "RCCA" as used at Mercor is not defined on any page read (`mc-sre`), so the card must not define it as Mercor's.
**Requires:** IN41, IN46 · **Evidence:** `agent_questions.md` section 1.1 and X5, X8, X13, X26; `role_team.md` section 5

## IN48 · W5 · thin · home `industries:human-data.players.mercor.security-2026` (NEW, title 「Mercor 2026 年 3 月的供应链事故」)

**Learner question** (DERIVED): 三月那次入侵是怎么发生的，后果是什么，公司后来说了什么？
**Points (all):** the facts are those of IN22 points 1 to 3, with the detail the research adds: the group claiming up to 4 TB (Lapsus$; ChinaTalk: offered for sale at $1M non-exclusive); the Hausfeld complaint's inventory (about 211 GB candidate records (résumés, SSNs), about 3 TB video and ID data, about 939 GB source code and internal data, plus facial biometrics, tax and banking data and screenshots from the Insightful monitoring tool); Mercor's update post dated 2026-06-25 (page 403, date from a search result); contractor notice letters dated 2026-06-25 on the Massachusetts AG's site (unreadable); affected count unknown (an outside headline says over 40,000, low); Meta paused all work indefinitely and the research found no report that it resumed; OpenAI "investigating" but did not pause; contractors on Meta projects barred from logging hours.
**Added by the checker (research section 6 conflict):** the first-disclosure date differs by source: a staff confirmation on 2026-03-31 (TechCrunch) against a Meta pause reported on 2026-04-03/05 (Wired via aggregators); the malicious window is about 2026-03-24 to 03-30. The card states the three dates separately.
**Coverage:** see IN22.
**Write these:** the card is the incident card named in IN22 (written once, here); IN22 then writes only its points 4 and 5. Claims by the attackers and by plaintiffs are labelled as claims.
**Existing cards to read first (do not duplicate):** `ai-dev:aid-supply-chain`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN22 · **Evidence:** `company.md` section 4 item 2

## IN49 · W5 · missing · home `industries:human-data.players.mercor.dec-2026` (NEW, title 「2026 年 12 月：Google 暂停、第二次入侵、中国争议、国会来信」)

**Learner question** (DERIVED; "the week you are walking into"): 最近两周 Mercor 发生了什么？哪些是确认的，哪些是匿名消息？
**What is screened:** separating confirmed, on-the-record and anonymous claims, with dates.
**Points (all):**
1. 2026-12-02: micro1 published a report saying Chinese labs close the gap by distilling US models and buying expert post-training data from US vendors (it did not name Mercor); an anonymous X account claiming to be a Mercor employee accused Mercor and later admitted working for a competitor and retracted (TNW: not verified); micro1's CEO pressed Foody.
2. 2026-12-11 (Forbes via TNW 2026-12-14): Google suspended work with Mercor (two people familiar), one source saying unrelated to China; Google has not confirmed; Mercor: "We do not comment on our customer relationships."
3. 2026-12-12 (TechCrunch): Foody: "the allegations are false", "strict policy against distillation", China under 1% of revenue (The Information via Dealroom 2026-11-30 had Chinese labs about 2% of Q2 2026 revenue: different periods or definitions); Mercor told The Economist (2026-12-10) it is winding down China business; Alexandr Wang called the accusations "pretty concerning"; Meta's chief AI officer commented publicly.
4. 2026-12-14 (Dealroom 2026-12-15; letter text not read): Reps. Josh Gottheimer (D-NJ) and Vince Fong (R-CA) wrote to the CEOs of Mercor, Surge AI, AfterQuery and Turing asking whether any customers are on US restriction lists, what data categories were supplied, what safeguards stop US clients' work reaching Chinese buyers and whether each will end such sales; no deadline stated; Mercor replied that China is under 1% of revenue and the teams serving frontier labs are kept separate; Forbes (via TNW): at $3B annualised, under 1% would still be tens of millions of dollars.
5. Second incident: Forbes (2026-12-15 and 16; page not read, summaries read) reported from five sources that a hack of Mercor "late last month" may have reached OpenAI and Google clients; two sources tie Google's pause to it; The Information calls it Mercor's second hack of 2026; what data was taken: unknown.
6. 2026-12-16 (Forbes via TNW): Anthropic paused, two of four sources saying about two weeks earlier; Anthropic's spokesperson: no evidence the attack reached its models or customer data; TNW did not confirm independently and the research found no other report.
7. 2026-12-17, Foody on X (via TNW; the post itself not read): limited parts of infrastructure, contained within 24 hours, "a small subset of projects" with "a few customers" paused during security reviews, most to resume "as early as this week", systems "worked as designed", all customers contacted directly, "hundreds of customers" remain, no customer named; Mercor is ending sales to China this month.
8. The tension to hold: The Information (2026-11-30) reported a 2027 Asia office aimed at robotics data and Alibaba buying software-engineering RL environments, while the December statements say China is being wound down.
9. What is not known as of 2026-12-18: whether Google, Meta or Anthropic resumed; what the November hack took; the scope and length of the Google pause.
**Coverage:** 1-9 absent. Nothing in the vault covers any of it.
**Write these:** two cards: (i) a dated timeline diagram (12-02 → 12-17) with a colour-free tag on every node: 已确认 / 公司表态 / 匿名消息; (ii) "还不知道的事" (point 9 and the three unconfirmed claims). Stamp 核对日期 2026-12-18; the writer re-checks the five live items under "open facts" first; if any has moved, the card says so.
**Existing cards to read first (do not duplicate):** `ai-industry:aii-lab-revenue-read` (source-level ladder used for tagging)
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN48, IN25, IN30 · **Evidence:** `company.md` section 4 items 2b, 3, 6; `COMPANY_BRIEF.md` "The week you are walking into"

## IN50 · W4 · missing · home `industries:human-data.players.mercor.litigation` (NEW, title 「Mercor 的诉讼清单」)

**Learner question** (DERIVED): Mercor 现在被谁告、告什么、到哪一步？
**Points (all):**
1. Scale AI v. Mercor.io Corp. and Eugene Ling, N.D. Cal. 3:25-cv-07402, filed 2025-09-03: Defend Trade Secrets Act misappropriation against Mercor; breach of contract against Ling, who allegedly took 100+ customer-strategy documents to a personal Drive and approached "Customer A"; Mercor: no use of Scale data. Scale filed a voluntary dismissal with prejudice on 2026-01-02; terminated 2026-01-05 (Cloudspress docket summary, medium). A dismissal with prejudice does not mean Scale won or Mercor was cleared; the docket shows no reason and no settlement terms.
2. Breach class actions: seven filed 2026-04-01 to 04-21 (Deboni, Gill, Esson, Lofton, Massman, Ramos, Ananthula), consolidated 2026-05-19 as In re Mercor.io Corporation Data Breach Litigation, N.D. Cal. 3:26-cv-02821-WHO, stayed pending mediation by order of 2026-07-21 (aitrainer.work docket page, last checked 2026-11-07, medium); Hausfeld's Ananthula v. Mercor.io is 3:26-cv-03362, filed 2026-04-21; a Texas breach case against Delve and (originally) Mercor, 6:26-cv-00143, Mercor dismissed 2026-06-10, closed 2026-09-04; Mercor said it was not a Delve customer (TechCrunch 2026-04-09).
3. Worker classification: White v. Mercor.io Corp., N.D. Tex. 6:26-cv-00201-H, filed 2026-05-08, nationwide class of 30,000+ alleged misclassified workers (Law360 headline), claims under 26 U.S.C. 7434, contract, unjust enrichment, ERISA; Mercor moved to compel arbitration and strike class allegations (2026-06-09); amended complaint 2026-06-25; no ruling shown as of the last check (IN26).
4. An October 2025 California class action accusing "Mercor and OpenAI" of misclassification (Contrary): no docket or second source found, low.
5. Exposure sentence: if contractors are reclassified, the margin that makes Mercor profitable shrinks (IN26 point 5).
**Coverage:** 1-5 absent (`career:car-rl-ai-lab-poaching-suits` carries the Scale v. Mercor row only).
**Write these:** one card with a table (case, court and number, filed, status, what it is not); no legal advice; the status column carries the check date.
**Existing cards to read first (do not duplicate):** `career:car-rl-ai-lab-poaching-suits`
**Known problems in cited cards (report, do not fix):** `car-rl-ai-lab-poaching-suits` says Scale v. Mercor "他带走 100 多份客户策略文件" and gives no outcome; the table row is correct but incomplete (case dismissed with prejudice 2026-01-02), so the two cards must not be contradicted: the new card states the status.
**Requires:** IN26, IN48 · **Evidence:** `company.md` section 4 items 1, 2, 4

## IN51 · W3 · thin · home `industries:human-data.players.mercor.workforce` (NEW, title 「Mercor 的人：规模、裁员与外界报道的工作强度」)

**Learner question** (DERIVED): 公司有多少人，内部什么样？哪些是官方说法，哪些是匿名报道？
**Points (all):**
1. Headcount: "400 employees (2026)" is only the Wikipedia infobox; "400+ full-time" (Sacra); insiders said about 650 before the October 2026 cut (Gazetteer SF via Autobound, anonymous, unconfirmed); these cannot all be true on the same date; Contrary's "50 employees" is stale (early 2025).
2. October 2026: at least 50 full-time staff cut across engineering, product, cybersecurity (and contractors in the US and India), two-sentence termination emails; Hagberg: "less than 5% of the company left last week" (Gazetteer SF 2026-10-14 via Autobound, medium). 50 / 650 = 7.7% and 50 / 400 = 12.5%, so either "at least 50" is low or the base is above 1,000: unreconciled.
3. Experts: "more than five million experts have joined" (sign-ups); 30,000+ managed (October 2025); 100,000+ freelancers (60 Minutes 2026-10-04); daily payouts as in IN04.
4. Offices: HQ 181 Fremont, San Francisco; the posting: in person five days a week in San Francisco, New York and London; New York and London are new in 2026; a 2027 Asia office planned (IN49 point 8).
5. Stated by the company (the posting, high): "exceptionally high standard"; "take ownership, exercise sound judgment"; a careers snippet (low-medium) says values emphasise "moving fast, scaling responsibly, solving hard problems with ambition and ownership".
6. As reported, all anonymous (weight accordingly): Blind "Mercor 996 work expectation" thread (2025-10-21: a recruited candidate says a recruiter described in-person SF Monday to Friday plus Saturday with long hours; replies say teams run lean and the schedule is real; not verified by a second person who worked there); Glassdoor snippets (about 4.0 of 5 over 115 reviews, mixing contractors and staff; titles such as "Great career growth in a party-hard culture", "Good pay but cutthroat environment with offboarding threats"); Gazetteer SF 2026-05-05 (three anonymous former staffers: "scores" fired without notice or severance, desks until 2 a.m. on some teams, constant restructuring, a December 2025 survey of about 200 US staff asking who "lowers the bar"; Hagberg: decisions are based on performance, bonuses now tied to individual performance).
7. Not here: the pay range, equity terms and visa data of the target role are private-match facts (units `hr-match`, `hm-*`); the public card does not carry them.
**Coverage:** 1-6 absent (`career:car-startup-scaleup-bigtech` and `career:car-reading-company-finances` teach what to ask a startup in general; opened only the second).
**Write these:** one card with two blocks, "公司自己说的" and "匿名报道（未经第二人证实）", never mixed; the arithmetic of point 2 shown.
**Existing cards to read first (do not duplicate):** `career:car-reading-company-finances`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN41 · **Evidence:** `company.md` sections 1 (headcount), 4 items 5 and 6, 5

## IN52 · W4 · missing · home `industries:human-data.players.compare` (NEW under `human-data.players`, title 「几家怎么比：工人从哪来、口径、中立性、客户集中」) · added by the checker

**Learner question** (DERIVED from `industry.md` section 2.1, which the unit file had dropped): 这几家公司到底差在哪？如果让你押一家，看什么？
**What is screened:** whether the learner can compare vendors along the axes that matter instead of reciting each one.
**Points (all):**
1. Who owns the workforce: Mercor and micro1 grew from recruiting marketplaces (matching is the product); Handshake from a student network (89% of last month's AI workers came from it); Surge and Scale run brand-separated crowd platforms (Data Annotation, Outlier) with large generalist pools; Snorkel and the environment start-ups sell software or finished assets and rent experts.
2. Neutrality: Scale's Meta deal pushed OpenAI and Google out (BI), the opening Mercor used in 2025; Mercor's own breach and Meta pause (March 2026) reportedly pushed some work to Handshake, Surge and Prolific (one Sacra note, low).
3. Reporting basis: Mercor, Handshake, micro1 report gross; Snorkel books expert pay in cost of goods sold (IN04); so no two vendors' revenue figures are compared without that adjustment.
4. Customer concentration: all depend on 3-6 labs; Mercor H1 2026 about 91% from foundation-model makers; Anthropic often first customer with exclusive contracts and more than a dozen environment vendors, OpenAI a smaller pool but more spend and an in-house team, DeepMind per research team (SemiAnalysis, medium).
5. Follow-up "which would you bet on?" (reasoning, marked 推断): vendors that own software, an evaluation brand or a supply funnel (Snorkel, APEX, Handshake's network) are less exposed to in-sourcing and to a lab's pause than vendors that resell hours; none of this is a prediction.
**Coverage:** 1-4 absent as a comparison (the facts are spread across IN32-IN40, IN23 and IN25; the checker found no card in the vault that compares vendors); 5 absent.
**Write these:** one comparison card, a table with vendors as rows and the four axes as columns, each cell tagged with its confidence; point 5 as the last line.
**Existing cards to read first (do not duplicate):** none; IN25 and IN23 carry points 2 and 4 in prose.
**Known problems in cited cards (report, do not fix):** none.
**Requires:** IN23, IN25, IN32 to IN40 · **Evidence:** `industry.md` section 2.1

---

## Summary table

| leaf | weight | status | home | cards to write (estimate) |
|---|---|---|---|---|
| IN01 ladder | 4 | missing | human-data.ladder | 2 |
| IN02 demand | 4 | missing | human-data.demand | 1 |
| IN03 pricing | 4 | missing | human-data.pricing | 2 |
| IN04 money | 5 | missing | human-data.money | 1 |
| IN05 numbers | 4 | missing | human-data.numbers | 2 |
| IN06 terms (parent) | 3 | covered | human-data.terms | 0 |
| IN07 env | 4 | thin | terms.env | 1 |
| IN08 grader | 4 | covered, one addition | terms.grader | 1 |
| IN09 rollout | 3 | covered after X27a and IN14 | terms.rollout | 0 |
| IN10 hacking | 3 | thin (corrected by the checker) | terms.hacking | 1 (small) |
| IN11 post-training | 3 | covered | terms.post-training | 0 |
| IN12 bench-health | 4 | thin | terms.bench-health | 1 (points 1, 3, 8; the rest owned by `x-fleet-tasks` X9b, X11a) |
| IN13 agreement | 3 | covered | terms.agreement | 1 (small) |
| IN14 calibration | 3 | thin | terms.calibration | 1 (small; checker correction) |
| IN15 misuse | 3 | missing | terms.misuse | 1 |
| IN16 matching | 3 | thin | software.matching | 2 |
| IN17 fraud | 3 | thin | software.fraud | 1 |
| IN18 qc | 4 | thin | software.qc | 2 |
| IN19 task-pipelines | 4 | thin | software.task-pipelines | 1 |
| IN20 fleets | 4 | thin | software.fleets | 1 |
| IN21 payouts | 2 | missing | software.payouts | 1 (or folded) |
| IN22 security | 5 | thin | software.security | 1 (points 4, 5; the incident is IN48) |
| IN23 insourcing | 4 | missing | outlook.insourcing | 1 |
| IN24 synthetic | 3 | missing | outlook.synthetic | 1 |
| IN25 concentration | 4 | missing | outlook.concentration | 1 |
| IN26 labor-law | 4 | missing | outlook.labor-law | 1 |
| IN27 volatility | 3 | missing | outlook.volatility | 1 |
| IN28 benchmark-credibility | 3 | thin | outlook.benchmark-credibility | 0 (one line on IN12 card) |
| IN29 governance | 3 | missing | outlook.governance | 1 |
| IN30 geopolitics | 3 | missing | outlook.geopolitics | 1 |
| IN31 direction | 4 | thin | outlook.direction | 1 |
| IN32 surge | 3 | missing | players.surge | 1 |
| IN33 scale | 4 | missing | players.scale | 1 |
| IN34 turing | 2 | missing | players.turing | 1 |
| IN35 handshake | 3 | missing | players.handshake | 1 |
| IN36 micro1 | 3 | missing | players.micro1 | 1 |
| IN37 invisible | 2 | missing | players.invisible | 1 |
| IN38 snorkel | 3 | missing | players.snorkel | 1 |
| IN39 legacy-small | 2 | missing | players.legacy-small | 1 |
| IN40 env makers (3 nodes) | 3 | missing | players.prime-intellect, .mechanize, .deeptune | 3 |
| IN41 mercor.business | 5 | missing | players.mercor.business | 2 |
| IN42 mercor.money | 4 | missing | players.mercor.money | 1 |
| IN43 mercor.funding | 4 | missing | players.mercor.funding | 1 |
| IN44 mercor.history | 3 | missing | players.mercor.history | 1 |
| IN45 mercor.leaders | 3 | thin | players.mercor.leaders | 1 |
| IN46 mercor.products | 4 | thin | players.mercor.products | 2 |
| IN47 mercor.engineering | 5 | missing | players.mercor.engineering | 4 |
| IN48 mercor.security-2026 | 5 | thin | players.mercor.security-2026 | 1 |
| IN49 mercor.dec-2026 | 5 | missing | players.mercor.dec-2026 | 2 |
| IN50 mercor.litigation | 4 | missing | players.mercor.litigation | 1 |
| IN51 mercor.workforce | 3 | thin | players.mercor.workforce | 1 |
| IN52 compare (added by the checker) | 4 | missing | players.compare | 1 |

## Proposed new nodes (ready to paste)

Skeleton `skeleton/industries.yaml`, appended as the fourth top node after `enterprise-ai` (existing style: `id`, `title`, `summary`, `requires`, nested `children`; the top node carries `order: 4` and `core: true`). Cards exist for the leaves only; `terms`, `software`, `outlook`, `players` and `players.mercor` are parent nodes whose children carry the cards (IN06 has no card of its own).

```yaml
- id: human-data
  order: 4
  core: true
  title: 人类数据与评测
  summary: 实验室向谁买什么训练和评测数据、钱怎么算、软件在哪里起作用、有哪些玩家；以 Mercor 为例的公开事实。
  children:
  - id: human-data.ladder
    title: 买方买什么：从标注到评测环境的产品阶梯
    summary: 通用标注、SFT 示范、RLHF 偏好、专家标注、rubric、评测基准、RL 环境、企业评测八层；每层的判分者从「人一致」变成「程序判定」。
  - id: human-data.demand
    title: 需求为什么从通用标注移向专家，再移向环境
    summary: 通用排序会饱和；模型要的是带检查器的任务而不是更多标签；agent 要看最终状态；有来源的事实与推断分开写。
    requires: [human-data.ladder]
  - id: human-data.pricing
    title: 怎么定价：时薪、按任务、按环境、按项目
    summary: 六种定价和各自的证据；专家时薪档位与出处；任务 200 到 2,000 美元、环境 20 万到 50 万美元；独占溢价。
    requires: [human-data.ladder]
  - id: human-data.money
    title: 钱怎么流：毛收入、净收入、run rate
    summary: 客户付的是毛收入，合同工拿走 60% 到 70%；run rate 是预测，期内收入是实数；不要用不同日期的数相除。
    requires: [human-data.pricing]
  - id: human-data.numbers
    title: 市场与厂商数字对照表：谁说的、多可信
    summary: 市场规模、各家营收、互相冲突的数字和不该引用的数字；每个数带口径、日期和可信度。
    requires: [human-data.money]
  - id: human-data.terms
    title: 核心术语：行业里每个词的实际用法
    summary: 环境、判分器、rollout、reward hacking、后训练、基准失效、一致性、难度校准；每个词只写行业的用法，机制见各自的卡。
    requires: [human-data.ladder]
    children:
    - id: human-data.terms.env
      title: RL 环境、任务、基准：同一个容器的三种叫法
      summary: 环境由动作和上下文定义，任务是目标加判分器；基准和训练环境常是同一个容器的两种用法。
    - id: human-data.terms.grader
      title: 判分器：verifier、grader、rubric、oracle
      summary: 执行判分与 rubric 判分；oracle 证明任务可解；judge 要先用人工标注验证。
      requires: [human-data.terms.env]
    - id: human-data.terms.rollout
      title: trajectory、rollout、pass@k 在行业里怎么说
      summary: 一次尝试的完整记录与一次采样；pass@k 与 pass^k 的区别；每题 64 次 rollout 的含义。
      requires: [human-data.terms.env]
    - id: human-data.terms.hacking
      title: reward hacking 的实例
      summary: 改测试、提前退出、读答案；系统层面的防法；一项公开研究的现象。
      requires: [human-data.terms.grader]
    - id: human-data.terms.post-training
      title: 后训练的几个词：SFT 数据、RLHF、RLVR
      summary: 预训练之后的全部步骤，算力占比小但人类数据集中在这里。
      requires: [human-data.ladder]
    - id: human-data.terms.bench-health
      title: 基准失效的几种方式与 2026 年的两次审计
      summary: 饱和、污染、held-out、canary；SWE-bench Verified 的退役与 Pro 的审计。
      requires: [human-data.terms.grader]
    - id: human-data.terms.agreement
      title: 标注一致性与 golden task 的两种意思
      summary: kappa 校正偶然一致；golden task 在众包质检和基准里意思不同。
      requires: [human-data.terms.grader]
    - id: human-data.terms.calibration
      title: 难度校准与任务有效性
      summary: 0% 与 100% 通过率都没有训练信号；有效性比难度重要。
      requires: [human-data.terms.rollout]
    - id: human-data.terms.misuse
      title: 容易说错的三句话
      summary: 基准与环境、Verified 的含义、ARR 在劳务平台上的含义。
      requires: [human-data.terms.env, human-data.terms.bench-health, human-data.money]
  - id: human-data.software
    title: 软件在哪里起作用
    summary: 撮合与审核、欺诈、质量控制、任务生产、沙箱机队、付款、安全。
    requires: [human-data.terms]
    children:
    - id: human-data.software.matching
      title: 撮合与审核专家
      summary: AI 面试官、规模与活跃度、供给来源。
    - id: human-data.software.fraud
      title: 身份与作弊：工人账号的黑市
      summary: 账号买卖、VPN、重复账号、文件污染。
      requires: [human-data.software.matching]
    - id: human-data.software.qc
      title: 质量控制：真实流水线的数字
      summary: SWE-bench Verified、GDPval、APEX-Agents、Pro 审计、众包平台的质检。
    - id: human-data.software.task-pipelines
      title: 任务怎么批量生产：四条路线
      summary: 挖真实 PR、注入 bug、agent 造环境、专家造世界；每条路线的产量和单价。
    - id: human-data.software.fleets
      title: 沙箱机队与评测 harness
      summary: 万级并发沙箱、公开 harness 的流程与数字、隔离技术与遥测。
    - id: human-data.software.payouts
      title: 给多国合同工付款
      summary: 通道、冻结和风控、停项目即停收入。
    - id: human-data.software.security
      title: 安全与供应链：这个行业为什么把它当销售功能
      summary: 一个代理所有模型调用的 harness 持有全部 key；安全证明成为卖点。
  - id: human-data.outlook
    title: 走向与风险
    summary: 实验室自建、合成数据、客户集中、合同工认定、薪资波动、基准可信度、治理、地缘政治、产品方向。
    requires: [human-data.software]
    children:
    - id: human-data.outlook.insourcing
      title: 实验室自建团队，压缩供应商
      summary: 支持与反对的证据；只卖工时的厂商更脆弱。
    - id: human-data.outlook.synthetic
      title: 合成数据与 agent 造环境
      summary: 能检查的领域先被合成取代；通用标注先减。
    - id: human-data.outlook.concentration
      title: 客户集中与供应商中立
      summary: 三到六个买家；中立性是资产。
    - id: human-data.outlook.labor-law
      title: 合同工认定
      summary: Scale 的和解、Surge 与 Mercor 的诉讼；认定改变利润结构。
    - id: human-data.outlook.volatility
      title: 项目取消与薪资波动
      summary: 高平均数与低个案可以同时为真。
    - id: human-data.outlook.benchmark-credibility
      title: 基准可信度也是需求
      summary: 基准失效使私有、有效的任务成为商品。
    - id: human-data.outlook.governance
      title: 利益冲突与治理
      summary: 创始人先天使投资、后公司收购。
    - id: human-data.outlook.geopolitics
      title: 地缘政治与出口
      summary: 对中国客户的销售与国会来信；国防客户增长。
    - id: human-data.outlook.direction
      title: 产品往哪里走
      summary: 更长的任务、企业评测、机器人数据、以及对 RL 持续有效的依赖。
  - id: human-data.players
    title: 玩家
    summary: 各家公司的业务、产品和近况。
    requires: [human-data.outlook]
    children:
    - id: human-data.players.compare
      title: 几家怎么比：工人从哪来、口径、中立性、客户集中
      summary: 按四条轴比较各家；每格带可信度；押注看谁有软件、评测品牌或供给漏斗。
      requires: [human-data.software.matching]
    - id: human-data.players.surge
      title: Surge AI
      summary: 自筹资金、2024 年收入约 12 亿美元；主打 RL 环境。
    - id: human-data.players.scale
      title: Scale AI
      summary: Meta 入股后失去中立；加州和解；国防合同。
    - id: human-data.players.turing
      title: Turing
      summary: 编程与 STEM 数据；2025 年 E 轮；国会来信对象之一。
    - id: human-data.players.handshake
      title: Handshake AI
      summary: 学生网络是供给；毛年化近 10 亿美元。
    - id: human-data.players.micro1
      title: micro1
      summary: AI 面试的专家网络；机器人演示数据。
    - id: human-data.players.invisible
      title: Invisible Technologies
      summary: AI 训练加企业 AI 运营。
    - id: human-data.players.snorkel
      title: Snorkel AI
      summary: 卖结果不卖人时；专家薪酬计入成本，口径不同。
    - id: human-data.players.legacy-small
      title: 老牌与小厂：Labelbox、Toloka、Appen
      summary: 多数没有读到一手来源，全部低可信度。
    - id: human-data.players.prime-intellect
      title: Prime Intellect
      summary: 开放的环境中心与训练。
    - id: human-data.players.mechanize
      title: Mechanize
      summary: 少量高保真编程环境；据报道与 Google 的交易。
    - id: human-data.players.deeptune
      title: Deeptune
      summary: 模拟企业软件的训练环境；2026 年被 Mercor 收购。
    - id: human-data.players.mercor
      title: Mercor
      summary: 专家市场起家，现在卖环境、评测和企业方案。
      children:
      - id: human-data.players.mercor.business
        title: 卖什么、卖给谁、怎么算钱
        summary: 专家市场、环境、基准、企业平台；客户与集中度。
      - id: human-data.players.mercor.money
        title: 收入、利润和估值倍数
        summary: 每个数字带来源与口径；毛收入与净收入。
        requires: [human-data.players.mercor.business]
      - id: human-data.players.mercor.funding
        title: 融资轮次
        summary: A 到 D 轮的金额、估值、领投与不确定项。
        requires: [human-data.players.mercor.money]
      - id: human-data.players.mercor.history
        title: 来历与转向
        summary: 从招聘撮合到专家数据再到环境和企业评测，及其原因。
        requires: [human-data.players.mercor.business]
      - id: human-data.players.mercor.leaders
        title: 创始人与管理层
        summary: 联合 CEO、董事长、总裁；工程负责人公开信息里没有。
      - id: human-data.players.mercor.products
        title: 产品：Studio、APEX 评测、AI 面试官、企业平台
        summary: 公开的基准、数据集与开源仓库；招聘页推断的组织。
        requires: [human-data.players.mercor.business]
      - id: human-data.players.mercor.engineering
        title: 公开的四篇工程文章
        summary: 调度器、合同服务重写、SRE agent 的离线评测、整产品任务；各篇自己报告的数字。
        requires: [human-data.players.mercor.products]
      - id: human-data.players.mercor.security-2026
        title: 2026 年 3 月的供应链事故
        summary: 依赖包被投毒、数据泄露、客户暂停、公司后来的说法。
      - id: human-data.players.mercor.dec-2026
        title: 2026 年 12 月的事件
        summary: Google 暂停、第二次入侵、中国争议、国会来信；已确认与匿名消息分开。
        requires: [human-data.players.mercor.security-2026]
      - id: human-data.players.mercor.litigation
        title: 诉讼清单
        summary: Scale 的商业秘密案、数据泄露集体诉讼、合同工认定案。
        requires: [human-data.players.mercor.security-2026]
      - id: human-data.players.mercor.workforce
        title: 人：规模、裁员与外界报道
        summary: 官方说法与匿名报道分开写。
```

## Open facts (the research lacks these; do not guess)

1. **Five live items to re-check on the day the cards are written (all postdate 2026-12-17):** whether Google, Meta and Anthropic resumed work; what the late-November 2026 hack took; whether Anthropic's pause is confirmed beyond TNW's summary; whether Forbes has reported anything newer than 2026-12-16; whether any response to the 2026-12-14 congressional letter is public.
2. Mercor's engineering leadership names; equity terms; tender-offer size and price; the Series D lead; the breach's affected count; the net revenue; whether Hiremath still holds the CTO title; whether the Scale settlement had terms; the arbitration ruling in White v. Mercor.
3. The SWE-bench Verified arithmetic: how a 68.3% filter on 1,699 samples leaves exactly 500 (1,699 x 0.317 = about 539); read the OpenAI 2024 post.
4. The Scale contractor-removal breakdown (48 + 70 + 11 + 21 = 150 of 490): the remaining 340 are unexplained in the research; read the BI article before quoting any part of it.
5. How Mercor pays contractors, which sandbox technology it runs internally, and what its Studio does beyond the posting text: none is public in anything the research read.
6. The Meta stake in Scale: $14B (`industry.md`) or $14.3B (`company.md`); the writer reads the primary report before quoting a digit.
7. The Deeptune Series A month: 2026-03 (`company.md`) or 2026-04 (`industry.md`); the writer writes "about three months before the acquisition announcement" and no month.
8. The Contracts post figures (10,000x, 75x, under 0.4%, 100 ms) were re-read by a verifier from a text mirror, not the live page; the Marathon post only up to its first ~9,000 characters; the card says so.
9. Which of "30,000 weekly active" and "30,000 managed" is right: the first is from a low-confidence source, the second from CNBC and Business Insider; the research's $67 per contractor per day mixes dates (IN16 point 3).
10. Whether APEX-Agents' training-effect figure (4.7% to 26.6%) is from about 1,800, about 2,000 or 1,928 training tasks, and which 480-task number moved from 16.11% to 27.29% (ZenML); read the Mercor post and the Sequoia talk before carding.
11. The date of the Mercor Series A for Deeptune and of "Series D-1" in the Forge snippet are unverified and are not carded.
12. Anthropic's reward-hacking study (hack rate near 0 until about step 65, about 0.9 by step 100): the research marks it high but the checker found no sibling file carrying it; the writer reads the Anthropic post before writing the digits (IN10).
13. Whether Mercor validates its AI interview against later project quality, and its false-reject and fairness checks: not public (IN16 point 6).
14. The research gives no reason why tasks near 70% pass rate may be dropped (IN14); the card labels the reason as reasoning.
15. Cross-unit dependency: IN09, IN12, IN14, IN07 point 5 and IN13 lean on cards that `x-know` (X27a) and `x-fleet-tasks` (X8a, X8b, X9a, X9b, X11a, X11b) are to write. Those cards do not exist yet; the points marked "owned" are holes until they are written. If a sibling card is dropped, the writer of this unit takes the point.

## Check log

Checker pass, 2026-12-18. No web, no git, no Anki; only this file was written.

1. Completeness: read `catalog/raw/industry.md` sections 0-7 and `catalog/raw/company.md` sections 4-8 against the leaf list. Dropped and now added: section 2.1 (axes that differentiate vendors) as new leaf IN52 with a new node `human-data.players.compare`; the Surge revenue conflict (Reuters, Dealroom estimate) as IN32 point 6; the breach first-disclosure date conflict as a line on IN48. Considered and left out on purpose: culture, pay, equity and visa (private-match units; IN51 point 7 says so).
2. Coverage, `taught` claims opened and checked: `aii-bench-saturation` (taught, confirmed), `ail-evals-benchmarks-contamination-and-gaming` (Feb-2026 retirement taught; "OpenAI recommends Pro" stale, confirmed), `aiq-contamination` (canary taught, confirmed), `aie-sandbox-iso-kvm-firecracker` and `aie-sandbox-iso-compare` (isolation taught; the claim "vendors do not disclose" narrowed, IN20 point 3), `aii-lab-revenue-read` (run rate taught only, confirmed; gross vs net absent), `aii-margin-by-layer` (opened in full: about chip, cloud and lab gross margin and capex, so gross vs net revenue is absent, confirmed), `aiq-rl-in-pipeline` (rollout only named: IN09 point 2 downgraded to mentioned), `ail-models-sft-vs-rl-reward-hacking` (coding cases taught, confirmed; Anthropic figures not owned by any sibling: IN10 reclassified thin), `msd-data-collection-labeling-quality-kappa` (kappa and gold questions taught; IN13 point 2 use (a) upgraded to taught), `aiq-swe-bench`, `aie-agent-evals-outcome-passk`, `aie-eval-task-anatomy`, `aiq-reward-hacking`, `aie-pretrain-post-train-pipeline`, `aie-synthetic-data-pipeline`, `aie-trials-at-scale`, `aie-sandbox-cred-brokering`, `aie-sandbox-cred-short-lived`, `aid-supply-chain`: confirmed as cited. IN11 point 3 narrowed (one clause absent).
3. Coverage, absent and mentioned points searched in cards and skeletons (English and Chinese: Mercor, Surge, Scale AI, Handshake, micro1, LiteLLM, Snorkel, RL environment, take rate, gross and net revenue, misclassification, 零工, Deeptune, 数据标注, human data, Rubrics-as-Rewards, APEX, GDPval, Terminal-Bench, SWE-smith, Archipelago, supply chain). New finds: `ail-evals-leaderboards-what-each-measures` teaches the SWE-bench Pro 731 / 858 / 276 split (IN12 point 4); `msd-data-collection-labeling-weak-active` covers Snorkel's origin idea (IN38); `aie-trials-at-scale` point 3 and `aie-sandbox-cred-short-lived` partly teach IN20 point 6 and IN22 point 7. Everything else stays absent.
4. Homes: all 58 node ids in the YAML block match the ids named in the leaf headings (script check, none missing); every new node's parent exists in the block; `industries` has three top nodes (order 1-3), so `human-data` at order 4 is free; the existing neighbours `freight.players.flexport` and `security.ai` exist. `agentic-system-design:agents.task-synthesis-pipeline` is a NEW node proposed by `x-fleet-tasks` X10a, not an existing one.
5. Facts: this is a public unit, no facts about the candidate. Company facts keep their dates and confidence tags. The writer's own corrections stand ($67 per contractor, the 150-of-490 breakdown, the 68.3% filter). No leaf puts company talk outside the industries branch; the leaves that point to sibling cards name those cards by id only.
6. Writer's least-sure items: IN12 confirmed; IN10 corrected (not owned by X9: Anthropic figures, tripwires, reward tampering now written here); IN04 gross vs net confirmed absent; IN20 isolation confirmed taught, disclosure line narrowed; IN09 and IN14: X27a covers the rollout definition but not the 64-or-128 line, X8b covers pass-rate reading but not the numeric targets, so IN14 now writes one small card.
7. Follow-ups added: IN02 point 6, IN03 point 8, IN04 point 8, IN10 point 5, IN12 point 8, IN14 follow-ups, IN16 point 6, IN19 point 6, IN20 point 7, IN22 points 7-8.
8. Counts: leaves 52; extra points to write about 12 over the original ~165; cards to write about 51 (IN10, IN14 and IN52 add one each; IN09 stays 0, IN28 stays 0).
