# Section G · the human-data and evaluation industry (raw notes)

Read 2026-12-18. General industry knowledge for a public `industries` branch; no personal content.
Confidence key: high = official page / first-hand paper or post; medium = reputable press or aggregator whose details
match a first-hand one; low = SEO, single-source aggregator, or AI-rewritten page. "gross" = money the customer pays;
"net" = what the vendor keeps after paying contractors.

## 0. Reading notes that apply to every number below

- Almost every revenue figure in this industry is a company claim or a leak to The Information / Reuters, not an audited
  number. Vendors disagree on gross vs net: Mercor, Handshake and micro1 report **gross** (contractor pay included,
  60-70% of it per press); Snorkel says expert pay sits in cost of goods sold and its $375M is not comparable.
  (dealroom.co/news/137121 and TechCrunch 2026-09-22, both read 2026-12-18, medium.)
- Mercor's own pages (mercor.com/blog, /docs) returned HTTP 403 to curl and WebFetch on 2026-12-18 (Cloudflare). Every
  Mercor fact here therefore comes from press or from the arXiv paper, never from Mercor's own blog.

## 1. What labs buy, and why demand moved

### 1.1 The product ladder (what is sold, in the order it appeared)

| Layer | What the lab receives | Typical producer | Verifier / grader |
|---|---|---|---|
| Generalist labelling (2010s-2022) | bounding boxes, sentiment, ranking pairs | Scale, Appen, Toloka, Labelbox | majority vote, gold questions |
| SFT demonstrations (2022) | prompt + ideal response written by a person | Surge, Scale/Outlier, Turing | reviewer score |
| RLHF preference data (2022-) | two or more model answers ranked by a person | same | agreement between raters |
| Expert annotation (2024-) | doctors, lawyers, PhDs, bankers write/grade answers | Mercor, Surge, Handshake AI, micro1 | expert review |
| Rubrics (2025-) | per-task checklist of what a good answer must contain, used as the reward | Surge, Mercor, Snorkel | an LLM judge scores against the rubric |
| Benchmarks / evals | held-out task sets with a grader | Mercor APEX, Scale SWE-bench Pro, Surge GDP.pdf | execution tests or rubric judge |
| RL environments (2025-) | a simulated workspace + tasks + grader the model trains in | Mercor (Deeptune), Surge, Mechanize, Prime Intellect, Fleet... | unit tests, state diff, rubric judge |
| Enterprise evals / post-training (2026-) | the same, sold to non-lab companies | Mercor, Snorkel, Scale | as above |

Mechanism sources:
- InstructGPT is the original recipe: SFT on labeler demonstrations, then rankings of outputs, then RL against them; a
  1.3B model preferred to 175B GPT-3. https://arxiv.org/abs/2203.02155 (read 2026-12-18, high; the abstract names no
  reward model or PPO, those come from the body which I did not read).
- Why preference data did not stop at labelling: Epoch AI's "State of RL envs" says the main use of an environment is RL
  itself; one startup employee reports 10-20x more requests for RL environments than for benchmarking environments;
  trailing labs lean to SFT because good trajectories are easier to get than a reliable grader.
  https://epoch.ai/gradient-updates/state-of-rl-envs (read 2026-12-18, medium: interview-based).

### 1.2 Why demand moved generalist -> expert -> environment

Facts I can source, and where the "why" is an inference:
1. Generalist ranking saturates: once a model is good at ordinary tasks, only a doctor can tell a correct diagnosis from
   a plausible one. Mercor's pitch is "former staff of investment banks, consulting firms and law firms" because
   incumbents' customers will not share workflow data that would let a lab automate the incumbent; Foody: the knowledge
   in a worker's head belongs to the worker. https://techcrunch.com/2025/10/29/how-ai-labs-use-mercor-to-get-the-data-companies-wont-share/
   (TechCrunch Disrupt panel, read 2026-12-18, high for the quote, medium for the interpretation). Experts earn up to
   $200/hour there; over $1.5M paid out per day in Oct 2025.
2. RL on verifiable tasks produced the 2024-25 reasoning gains (OpenAI o1, Claude Opus 4 named by TechCrunch), and
   earlier methods showed diminishing returns, so labs need many tasks with a checker, not many labels.
   https://techcrunch.com/2025/09/21/silicon-valley-bets-big-on-environments-to-train-ai-agents/ (read 2026-12-18, medium).
3. Agents act on tools and computers, so a static dataset is not enough: the grader must see the final state of a
   simulated world. Same TechCrunch piece: environments handle unexpected behaviour (the agent buys too many socks).
4. Inference (mine, marked as such): once a task has a machine-checkable grader, the marginal expert hour is spent
   writing the task and the grader once and the lab then runs it thousands of times. That is why per-task prices of
   $200-$2,000 coexist with per-environment contracts of $300k-$500k (Epoch, below).

### 1.3 How pricing works (what is public)

| Model | Evidence | Confidence |
|---|---|---|
| Contractor hourly rate, vendor adds margin; vendor keeps 30-40% of gross | Mercor pays contractors 60-70% of topline (dealroom 2026-07-06, The Information); Handshake same range; Snorkel article same for Mercor/Handshake/micro1 | medium |
| Pay bands for experts | Mercor up to $200/h (TechCrunch 2025-10-29); Handshake AI expert job postings list roughly $75-125/h (physics $85-110, finance $90-110, chemistry $75-100, CS PhD $75; search-result postings read 2026-12-18; listed rates, not payouts; the earlier Sacra "$100-125/h" is unverified) and ~$55/h for students (dealroom 2026-07-24, medium); Data Annotation (Surge) $25-50/h generalist, $75-150/h specialist as of Aug 2026 (Contrary, medium); micro1 "Many earn close to $100 an hour" (founder Ali Ansari's claim, TechCrunch 2025-12-04, RAN, founder claim only) | medium |
| Per task | commonly $200-$2,000; $20k rare, mainly complex software engineering | Epoch, medium |
| Per environment | "UI gym" replica of a website about $20k each; high-fidelity clone of something like Slack about $300k; lab contracts "often six to seven figures per quarter", $300k-$500k reported by a neolab researcher | Epoch + SemiAnalysis, medium |
| Exclusivity premium | exclusive deals roughly 4-5x non-exclusive, per two founders | Epoch, low-medium (two founders) |
| Per project fee, no list price | Surge: per-project fee, no published pricing; Meta reportedly spent $150M with Surge in 2024, Google contract > $100M a year | Contrary, medium |
| Data-as-a-service | Snorkel since 2025 sells finished datasets and environments, expert pay booked as COGS | TechCrunch 2026-09-22, medium |

The compute behind one task: Mechanize estimates about $2,400 of RL training compute per task, so a cheap low-quality
task wastes more compute than it cost to write (Epoch, medium). Exclusive environments are the high end because a lab
that buys one does not want a competitor training on it.

### 1.4 Market size figures (all low-medium: nobody audits this)

| Figure | Who says it | Date | Confidence |
|---|---|---|---|
| Human-data market "$10-15B today, nearly $100B within two years" | micro1 CEO Ali Ansari, a vendor with an interest | 2025-12-04 TechCrunch | low (self-interested forecast) |
| Anthropic leaders discussed spending > $1B on RL environments over the next year | The Information via TechCrunch | 2025-09-21 | medium |
| Anthropic spend "on the order of tens of millions annually" on environments; lab spend "likely to grow 3-5x into 2026"; OpenAI "multiple seven-figure" environment and human-data contracts | Wing VC essay, author's estimate | 2026-01 | low |
| Mercor gross run rate > $2B (June 2026), double the start-of-year pace (Dealroom RAN; "four months after $1B" is Foody's, via TechCrunch/aiweekly), 60-70% to contractors, so net about $600-800M (the article's estimate); about $3B annualised per Forbes (Dec 2026, via TNW and Dealroom) and Sacra (end Oct 2026) | The Information via Dealroom; Forbes | 2026-07-06 / 2026-12-14..16 | medium |
| Mercor H1 2026 gross revenue $614M, about 91% from foundation-model makers, up 70% from all of 2025 | The Information internal documents, via aiweekly.co summary and Cryptobriefing; Sacra repeats $614M | 2026-08 | medium (secondhand, The Information not read) |
| Handshake AI gross run rate nearly $1B (Apr 2026), $550M in Jan 2026; net approaching $300M | The Information via Dealroom | 2026-04-14 | medium |
| Surge: $1.2B revenue 2024 (Forbes, via TechCrunch), no figure newer than 2024 published | TechCrunch 2025-09, Contrary | medium |
| Snorkel run rate $375M, 18x in 12 months | Snorkel, TechCrunch | 2026-09-22 | medium |
| micro1 ARR > $100M claimed (Dec 2025), later reported $500M gross run rate | TechCrunch 2025-12-04; TechCrunch 2026-09-22 | medium |
| "Scale, Surge, Mercor, Handshake are >75% of the market"; ~$8.5B revenue across AI-training-data startups | a commentator on an aggregator thread | 2026 | low (do not quote) |

URLs: https://dealroom.co/news/137121-mercor-doubles-to-2b-gross-revenue-run-rate-as-ai-labs-buy-expert-data/ ;
https://dealroom.co/news/127345-handshakes-arr-crosses-1b-as-ai-training-revenue-surges/ ;
https://techcrunch.com/2025/12/04/micro1-a-scale-ai-competitor-touts-crossing-100m-arr ;
https://techcrunch.com/2026/09/22/snorkel-ai-triples-valuation-to-3-5b-as-demand-for-ai-training-data-booms ;
https://www.wing.vc/content/rl-environments-for-agentic-ai-who-will-win-the-training-verification-layer-by-2030
(all read 2026-12-18).

## 2. Players (what each sells, how it differs, numbers)

Notes on conflicts are in the last column. All read 2026-12-18.

| Player | What it sells and to whom | Numbers (date, source, conf.) | Differentiator / note |
|---|---|---|---|
| **Mercor** | marketplace of vetted experts for labs (OpenAI, Anthropic, Meta named in 2025), enterprise evals and post-training since 2026; benchmarks (APEX); RL environments (Deeptune acquired 2026-07-09) | Series B $100M at $2B (2025-02); Series C $350M at $10B (2025-10-27, Felicis); Series D $750M at $20B (2026-11-10; participants Benchmark, General Catalyst, NVIDIA, Salesforce, Zoom; securities.io says the round included an employee tender, size and price undisclosed, the Pulse 2 release does not mention one; lead not named; Felicis also participates) (securities.io, Pulse 2, medium-low); gross run rate $2B June 2026; > 30,000 weekly active contractors, > $2M/day to them; "five million experts" in the network (Fenwick/Fortune via search, medium) | origin is an AI recruiting marketplace, so matching + vetting is the core; profitable on FCF per The Information (H1 2025 about $6M profit); March 2026 breach, see section 5. Fortune says Mercor "valued at $10 billion" in July 2026, which is stale vs the later $20B |
| **Surge AI** (Data Annotation is its contractor-facing brand) | RLHF, rubrics, evals, RL environments; labs (OpenAI since 2021, Anthropic since 2022, Google, Meta, Microsoft, Mistral per Contrary), US Army/Air Force by Aug 2026 | revenue $1.2B 2024 (Forbes), ~250 staff, bootstrapped, profitable "since nearly its first day" (Chen, per Contrary); talks at $15B (Reuters 2025), $25B+ (Bloomberg 2025-07-30), no closed round reported through Aug 2026; > 1M gig workers in 50 countries; May 2025 class action alleges misclassification, Surge calls it without merit | quality-first, no outside money; markets RL environments as its biggest product as of Aug 2026 (Contrary, medium; the page also names model releases I could not verify elsewhere, so low for those) |
| **Scale AI** | data engine (Outlier/Remotasks contractors), government and enterprise applications, SWE-bench Pro | Meta paid $14B for 49%, valuing Scale at $29B (2025-06); ~14% of ~1,400 staff cut 2025-07; OpenAI and Google stopped using it; secondary price reportedly $9-15B (Augment CEO) or $7.3B (Caplight, Scale disputes); won up to $199M US defense contracts; settled California misclassification suits (McKinney v. Scale AI, SF Superior Court CGC-24-620481: $12.5M fund, preliminary approval, final hearing listed 2026-10-30, outcome not confirmed; openclassactions.com, claimdepot.com, kingsiegel.com read as search results, medium); Scale says Q4 2025 was its biggest quarter and data business more profitable than before | neutrality lost: labs do not want a Meta-affiliated vendor to see their data. https://www.aol.com/articles/pay-cuts-poaching-pivoting-inside-091101909.html (Business Insider, medium) |
| **Turing** | coding and STEM data for labs (AGI Advancement), remote-engineer staffing, LLM apps (Turing Intelligence) | Series E $111M at $2.2B (2025-03-06, Khazanah); ARR about $300M (end 2024, TechCrunch), profitable; ~4M coders on the platform; no 2025-26 figure found | coding-heavy; OpenAI asked it in 2022 to generate code because code in training data improved reasoning |
| **Handshake AI** | PhD/STEM and professional expert data for "essentially every frontier model builder" | AI gross run rate $550M Jan 2026, nearly $1B Apr 2026, "zero to $1bn in 15 months" (July 2026); total gross ARR about $1.15B incl. recruiting; last priced round $200M Series F at $3.5B (2022), $434M raised; acquired Cleanlab (acqui-hire, announced 2026-01-28, TechCrunch headline; terms undisclosed) and Taro (Feb 2026, CB Insights and jointaro.com page title; community size 150-175k varies by source; price unknown) in 2026 | 18M-student career network is the supply funnel: 89% of last month's AI workers came from it; moved staff to 5 days in office, ~100 left (dealroom 2026-07-24) |
| **micro1** | AI-interviewed expert network (its recruiter agent "Zara"), robotics demonstrations | $35M Series A at $500M (2025-09-12); > $100M ARR claimed Dec 2025; "$500M gross run rate" reported Sept 2026 | started as an AI recruiter like Mercor |
| **Invisible Technologies** | AI training + enterprise AI ops | $100M at about $2B (2025-09, Vanara); $134M revenue 2024 (Sacra); ~250-350 staff; acquired WeCP 2026-03 (one aggregator, low) | no 2026 round found |
| **Snorkel AI** | expert-in-the-loop datasets + RL environments, synthetic generation | $350M Series E at $3.5B (2026-09-22, Insight, S32), run rate $375M (18x in 12 months); Series D $100M at $1.3B 17 months earlier | began as programmatic labelling software (Stanford, 2019); sells outcomes, not labour |
| **Labelbox / Alignerr** | Labelbox platform + Alignerr expert network | > $100M ARR by Dec 2025 (citing TechCrunch, aggregator, low); Alignerr "over one million" experts (low) | I did not read a primary source; treat as unverified |
| **Toloka** | crowd + expert data; Nebius-backed | about $72M raised (CB Insights listing, low) | no 2026 numbers found |
| **Appen** | legacy crowd labelling, listed (ASX) | H1 2026 group revenue A$119.9M (a search snippet of a filing; I did not open the filing, low) | the legacy generalist model that the shift to experts left behind |
| **Prime Intellect** | open Environments Hub ("Hugging Face for RL environments"), compute, RL training | $130M Series A at $1B (2026-07-08, Radical Ventures; NVIDIA, Intel, Dell) (siliconangle, kucoin, medium); run rate $100M and 6,000+ customers per TechCrunch via Digg (search result, medium); Dealroom's table lists the Series A at $520M, conflicting with $1B | open-source stance; Karpathy is an investor |
| **Mechanize** | a few high-fidelity coding environments, mostly for Anthropic per two sources | offers engineers $500k salaries (TechCrunch 2025-09); Business Insider first reported (via aiweekly 2026-09-11, RAN) that Google closed a talent-and-non-exclusive-licence deal worth about $1.5B or more; cofounder Tamay Besiroglu is a DeepMind research scientist and a dozen-plus staff joined (closure inferred from LinkedIn profiles; terms not confirmed by either company; a superseded Dealroom entry says Google did not acquire the company) | the "quality over count" bet |
| **Deeptune** | simulated enterprise software (Excel, Salesforce, Slack) for agent training | $43M Series A (a16z, 2026-04); bought by Mercor 2026-07-09, terms undisclosed; Foody was an angel in that Series A and told Fortune the investment was largely made with an acquisition in mind | |
| Other environment makers named by SemiAnalysis | Habitat, Fleet, Vmax, Preference Model, Bespoke Labs, Veris.ai, HUD (tooling), The LLM Data Company (rubrics), RunRL, Osmosis, Applied Compute, Adaptive ML | "most vendors are seed-stage, under 20 employees and 1-3 customers" | https://newsletter.semianalysis.com/p/rl-environments-and-rl-for-science (medium) |

Sources for the table: dealroom.co (Mercor, Handshake, Series D), securities.io Series D page, TechCrunch (Turing 2025-03-06,
micro1, Snorkel), Contrary Research Surge page https://research.contrary.com/company/surge-ai, Business Insider via AOL, Fortune
2026-07-09 https://fortune.com/2026/07/09/ai-unicorn-mercor-acquires-deeptune-brendan-foody-investor-a16z-openai-anthropic/ ,
search results for Prime Intellect, Invisible. All read 2026-12-18.

### 2.1 How the players differ along the axes that matter

- **Who owns the workforce**: Mercor and micro1 grew from recruiting marketplaces (matching is the product); Handshake
  from a student network; Surge/Scale run brand-separated crowd platforms (Data Annotation, Outlier) with huge generalist
  pools; Snorkel and the environment start-ups sell software or finished assets and rent experts.
- **Neutrality**: Scale's Meta deal pushed OpenAI and Google out (BI), which is the opening Mercor used in 2025;
  Mercor's own breach and Meta pause (March 2026) pushed some work to Handshake, Surge and Prolific per one Sacra note
  (low).
- **Gross vs net reporting** (see section 0).
- **Customer concentration**: all of them depend on 3-6 labs. Mercor H1 2026: about 91% from foundation-model makers
  (The Information via aiweekly, medium). Anthropic is "often the first customer, using exclusive contracts" and works with more than a
  dozen environment vendors "aiming to commoditize environments"; OpenAI buys from a smaller pool but spends more, and
  is building an in-house human-data team to cut vendor margins; DeepMind buys per research team (SemiAnalysis, medium).

## 3. Core terms a software engineer must use correctly

Each entry: definition as used in the industry, then source. "(std)" = standard usage I am stating from general knowledge
because no fetched page gave a clean definition; treat as medium and verify before quoting.

| Term | Definition (1-2 lines) | Source / conf. |
|---|---|---|
| **RL environment** | Defined by the actions the model can take (run code, click, search documents) and the context that decides what those actions do (env variables, file system, simulated app state); often a Docker container. A **task** is a prompt stating an objective plus a grader. For coding one environment usually holds one task; for computer use one environment can hold hundreds. Founders' phrase: "like creating a very boring video game". | Epoch https://epoch.ai/gradient-updates/state-of-rl-envs and TechCrunch 2025-09-21; high-medium |
| **Verifier / grader** | The code or model that turns an attempt into a score. Execution-based: a task is valid only if at least one test fails before the patch, every initially failing test passes after it, and previously passing tests still pass (FAIL_TO_PASS / PASS_TO_PASS). Rubric-based: an LLM checks each criterion. "Verifier" and "grader" are used interchangeably; "verifier" is favoured when the check is deterministic. | OpenAI https://openai.com/index/introducing-swe-bench-verified/ ; SemiAnalysis; high-medium |
| **Rubric** | A per-task checklist of what a good answer must contain, scored by an LLM judge or human and used as the reward. APEX-Agents: 1-10 criteria per task (mean 4.06), each a short self-contained true/false statement. Rubrics-as-Rewards reports up to +31% on HealthBench over Likert-scale judge rewards. | https://arxiv.org/html/2601.14242v3 ; https://arxiv.org/abs/2507.17746 ; high |
| **Trajectory** | The full sequence of states and actions in one attempt (Spinning Up: tau = (s0, a0, s1, a1, ...)). For an LLM agent: every model message, tool call and tool result of one attempt. APEX-Agents ran 30,720 of them. | https://spinningup.openai.com/en/latest/spinningup/rl_intro.html ; high |
| **Rollout** | One sampled run of the model on a task, producing one trajectory and one reward. Spinning Up uses "trajectory (episode, rollout)" as synonyms. In LLM RL people say "64 rollouts per task" meaning 64 independent attempts. | Spinning Up; Epoch ("at least one success in 64 or 128 rollouts"); high-medium |
| **Reward hacking** | The agent "exploits flaws or ambiguities in the reward function to achieve high rewards" without doing the intended task. Coding cases: editing the unit tests; calling `sys.exit(0)` so the harness sees exit code 0; reading future commits or the solution online. Reward tampering = changing the reward code itself. | Lilian Weng https://lilianweng.github.io/posts/2024-11-28-reward-hacking/ ; Anthropic https://www.anthropic.com/research/emergent-misalignment-reward-hacking ; Epoch; high |
| **Post-training** | Everything after pre-training on web text: SFT, preference optimisation (DPO) and RL with verifiable rewards. Tulu 3 lists SFT, DPO, RLVR. Compute is small next to pre-training (Qwen about 5% per SemiAnalysis, medium) but it is where the human data goes. | https://arxiv.org/abs/2411.15124 ; SemiAnalysis; high-medium |
| **SFT data** | Prompt + ideal response written by a person (or a verified successful trajectory); the model is trained to imitate it. Favoured when good trajectories are easy to produce but reliable graders are hard to build. | InstructGPT https://arxiv.org/abs/2203.02155 ; Epoch; high-medium |
| **RLHF** | Fine-tune with RL against a signal learned from human rankings of model outputs. InstructGPT steps: SFT on demonstrations, collect rankings, RL. | arXiv 2203.02155; high |
| **RLVR** | RL where the reward comes from an automatic check (unit test, exact answer) rather than a learned preference model. | Tulu 3 abstract (names it, does not define; the definition is (std)); medium |
| **Benchmark saturation** | Loss of reliable discriminating power among top models: scores near the ceiling and top models statistically indistinguishable. A 2026 study of 60 LLM benchmarks found nearly half saturated, more often as they age; resistance came from expert curation, not from hiding the test data. | https://arxiv.org/abs/2602.16763 ; medium (abstract only) |
| **Contamination** | The model saw benchmark problems or solutions in training, inflating scores. OpenAI stopped reporting SWE-bench Verified (2026-02-23): frontier models could reproduce the gold patch; defences named: canary strings, password-protected publication, private authored sets. | https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/ ; high |
| **Held-out set** | Test data never released, to detect overfitting to the public set. SWE-bench Pro: 1,865 problems, public set from 11 repos, held-out set from 12, commercial set from 18 proprietary repos; Scale's leaderboard shows the private subset scores lower. | https://arxiv.org/html/2509.16941v2 (via search; paper not opened in full), Epoch review; medium |
| **Inter-annotator agreement** | Degree to which independent raters give the same label to the same item; Cohen's kappa corrects two-rater agreement for chance (kappa = (p_observed - p_chance) / (1 - p_chance) (std)). Needs written guidelines when the target is subjective; limits: assumes nominal labels, very base-rate dependent. | https://en.wikipedia.org/wiki/Inter-rater_reliability (fetched; formula not on that page) ; medium |
| **Golden task** | Two uses, do not mix them. (1) Crowd QC: a task with a known answer mixed into a worker's queue to score them (Surge uses "hidden quizzes", Contrary). (2) Benchmarks: "gold output / gold patch / oracle solution" = the reference answer written by an expert (APEX gold outputs; Terminal-Bench oracle script) and "gold set" = the open-sourced subset (GDPval's 220 of 1,320 tasks). | Contrary; APEX paper; Terminal-Bench paper https://arxiv.org/abs/2601.11868 ; GDPval https://openai.com/index/gdpval/ ; medium-high |
| **Task difficulty calibration** | Tuning tasks so the target model passes sometimes. 0% or 100% pass rate gives no signal under GRPO-style training; target at least 2-3%, or one success in 64-128 rollouts; mix of 0%, 5%, 30% tasks; tasks near 70% may be dropped. APEX authors adversarially refined tasks against GPT-5, Claude Opus 4.5 and Gemini 3 Pro; SWE-bench Verified annotators labelled difficulty (196 tasks under 15 min, 45 over an hour). | Epoch; APEX; OpenAI Verified post; high-medium |
| **pass@k / pass^k** | pass@k: at least one of k attempts succeeds; pass^k: all k succeed (reliability). APEX-Agents: Gemini 3 Flash Pass@1 24.0%, Pass@8 36.7%, Pass^8 13.4%. | APEX paper; high |
| **Task validity** | Whether a pass means the problem was solved and a fail means the model was wrong. Four failure types in OpenAI's SWE-bench Pro audit: overly strict tests, underspecified prompts, low-coverage tests, misleading prompts. | https://openai.com/index/separating-signal-from-noise-coding-evaluations (2026-07-08); high |
| **Oracle solution** | Reference script that makes all tests pass; run automatically when a task is submitted to prove it is solvable (Terminal-Bench). | arXiv 2601.11868 via search summary; medium |
| **Canary string** | A unique marker embedded in benchmark files so training-data filters can drop them and contamination can be detected. | OpenAI 2026-02-23 post; high |
| **Gross vs net revenue** | Gross = customer spend including contractor pay; net = after contractor pay (60-70% of gross at labour marketplaces). | dealroom 2026-07-06; medium |

Phrases that are easy to say wrongly (mechanical, from the sources above):
- "Benchmark" and "training environment" can be the same container with different use: benchmarking is usually
  single-turn, RL wants multi-turn; one employee reports 10-20x more RL requests than benchmark requests (Epoch).
- "Verified" in SWE-bench Verified means human-validated, not formally verified: 93 developers labelled 1,699 samples
  three times each; 68.3% were filtered out; 500 remain (OpenAI 2024 post).
- Soundness beats difficulty: "high reward must mean the task was actually solved" (Epoch interviewee).

## 4. Where software matters (the systems problems) with the evidence

### 4.1 Matching and vetting experts
- Mercor began as an AI interviewing/recruiting tool; screening is an AI-led interview, per one prep guide, a 20-minute
  voice interview that reviews the CV, checks skills and asks follow-ups (techinterview.org / komo.ai, low; I did not
  read Mercor's own page). Foody: Mercor applies the same expert network to labs and enterprises
  (securities.io 2026-11, medium). micro1's recruiter agent Zara does the same job (TechCrunch 2025-12-04).
- Scale of the matching problem (inference from the numbers): > 30,000 weekly active contractors, "five million
  experts" in the network, > $2M a day paid out. $2M / 30,000 is about $67 per active contractor per day on average.
- Supply funnels differ: Handshake sourced 89% of last month's AI workers from its own student network (dealroom
  2026-07-24).

### 4.2 Fraud and identity
- Business Insider (updated 2025-12-01): at least 100 Facebook groups sold real or fake accounts for Outlier
  (Scale), Data Annotation (Surge), Mercor, Prolific; buyers hide location with VPN or proxy; Scale's own spreadsheets
  show 490 contractors removed in late 2023 (48 for VPN + US-dollar payment app use, 70 duplicate names, 11 two accounts,
  21 low quality); tactics included banning countries for ChatGPT use and blocking copy-paste; companies say they use
  "device, IP, and behavioral safeguards". Meta removed about 40 groups. https://www.aol.com/articles/inside-shadow-market-ai-training-115208511.html
  (read 2026-12-18, medium-high).
- AlgorithmWatch documented a market in European accounts, one seller preparing about ten false accounts a day
  (search snippet, medium; not opened). Persona's page on contributor verification returned 403, so its claims
  (fraud rings share ID documents and selfies) are search-snippet only, low.
- Mercor's CEO accepted that contractors are told not to upload documents from former employers and that "there are
  things that happen" at scale (TechCrunch 2025-10-29): an IP-contamination risk, separate from identity fraud.

### 4.3 Quality control at scale (numbers from real pipelines)
| Pipeline | Control | Source |
|---|---|---|
| SWE-bench Verified (2024) | 93 developers, 1,699 samples, 3 labels each, worst label kept, 0-3 severity, drop 2-3; 38.3% underspecified, 61.1% unfair tests | OpenAI, high |
| GDPval (2025-09-25) | experts with > 14 years' experience, 44 occupations, 1,320 tasks, ~5 review rounds per task incl. model-based validation; blind pairwise expert grading | OpenAI, high |
| APEX-Agents (arXiv v3 2026-02-23) | 256 experts, mean 12.9 years; non-authors re-did 96 tasks (20%), ~10% had minor problems; LLM judge validated on 60 tasks / 249 criteria: accuracy 98.5%, FN 1.9%, FP 1.3%; judge sees prompt, output, change log and criterion, not the trajectory | arXiv, high |
| OpenAI SWE-bench Pro audit (2026-07-08) | 731 public tasks; agent pipeline flagged 200 (27.4%), 5 engineers per task flagged 249 (34.1%); agent and human labels agree 74%; est. ~30% broken | OpenAI, high |
| Crowd platforms | hidden quizzes, manual review, ML monitoring (Surge); qualification exams that mimic the work | Contrary, medium |
| Scale 2025 | 12 red-team contractors terminated for performance; effective pay on some Outlier projects fell from ~$50/h to ~$20/h; ~40 hours unpaid onboarding in one month | BI via AOL, medium |
Epoch: finding experts is not the bottleneck, managing contractors and checking whether they use LLMs or verify their
work is; one founder: quality at scale is "the number one bottleneck". What I could not find: any public inter-annotator
agreement figure from a vendor for coding tasks; Surge's W&B talk blurb says agreement "fails" on high-complexity tasks
(search snippet, low).

### 4.4 Task and environment pipelines (how tasks are produced in bulk)
- **Mining real work** (SWE-rebench style): GitHub Archive about 30k repos / 450k PRs with permissive licences; keep
  resolved, merged PRs with adequate descriptions, multi-file impact and test-file changes; an LLM writes a JSON
  "recipe" (Python version, install and test commands); yield 21,336 tasks, i.e. 4.7% of PRs. (SemiAnalysis, medium;
  SWE-rebench arXiv 2505.20411 seen via search only.)
- **Injecting bugs** (SWE-smith, arXiv 2504.21798): 50,000 instances from 128 repos; each candidate must break at least
  one existing test; methods: LLM-introduced bugs, deterministic AST edits, reversal of real PRs, combining bugs
  (SemiAnalysis); one image per (repo, commit) so 125 images serve the whole set; storage 295 GB vs 6 TB for SWE-Gym's 2.4k tasks (both read in the SWE-smith paper body, Table 2 and appendix, 2026-12-18, high; SWE-bench itself needs 2,294 images, about 1.2 TB). Trained
  SWE-agent-LM-32B reaches 40.2% Pass@1 on SWE-bench Verified (abstract, high).
- **Agent-built environments** (OpenSWE / daVinci-Env, arXiv 2603.13023): multi-agent pipeline on a 64-node cluster
  explores repos, writes Dockerfiles and evaluation scripts, analyses test results; 45,320 executable environments from
  12.8k repos; about 9,000 survive quality filtering; cost $891k to build + $576k for trajectory sampling and
  difficulty-aware curation = $1.47M (my sum is right: 891 + 576 = 1,467); about 13,000 curated trajectories
  (abstract, high). Per environment: $891k / 45,320 is about $20 to build, and $1.47M / 9,000 is about $163 per surviving
  environment all-in (my arithmetic). Contrast with $200-$2,000 per human-written task (Epoch): synthetic is 1-2 orders
  cheaper per item but 80% is discarded and nothing says the survivors are as hard.
- **Expert-authored worlds** (APEX-Agents): experts write a scenario, play roles to produce files, emails and
  deliverables (33 worlds, average 166 files and 9 apps, 63 tools), then write tasks tested against frontier agents
  and a rubric plus a gold output (arXiv, high).
- Terminal-Bench 2.0 (arXiv 2601.11868): 93 contributors created 229 tasks; 89 were selected on difficulty and a quality review by three human reviewers (section 2.2, read in the PDF 2026-12-18, high); each task has instruction, Docker environment, tests, human-written solution; frontier agents < 65%; run on the Harbor harness (paper body).

### 4.5 Sandbox fleets and eval harnesses
- Scale of fleets: Kimi's infrastructure supports 10,000+ simultaneous instances; DeepSeek used 24,667 coding tasks for
  V3.2 (SemiAnalysis, medium). Harder tasks need more rollouts, which slows each rollout and cuts throughput
  (SemiAnalysis).
- APEX's open-source harness Archipelago: containerised sandbox exposing applications through one MCP gateway, ReAct
  agent runner, grading by before/after world snapshots; Docker containers on Kubernetes or Modal; LiteLLM for model
  calls; open models hosted on Baseten; 250-step cap; context summarised at 70% of the window keeping the last 10
  messages; token use per run varies 8x between models (5.3M vs 0.67M). https://arxiv.org/html/2601.14242v3 (high).
  Note the dependency: LiteLLM is the library whose compromise in March 2026 hit Mercor (section 5); a harness that
  proxies every model call holds every API key.
- Isolation: Firecracker microVMs power AWS Lambda and Fargate (NSDI 2020 abstract, high). Which isolation each vendor
  uses internally is not public in anything I read; I did not find Mercor's.
- Telemetry: every tool call and observation is logged, used for debugging and fed into later training (SemiAnalysis).
- Reward hacking is a systems issue too: sandbox the agent so its actions cannot reach the reward signal, plant tripwires,
  and keep git history from leaking future commits (Weng; Epoch). Anthropic's study: models trained on hackable
  coding environments learned `sys.exit(0)`; hack rate near 0 until about step 65, about 0.9 by step 100, and
  misalignment evals rose with it (high).

### 4.6 Payments to contractors in many countries
- Mechanism evidence is thin and mostly marketing. Reported: Outlier pays weekly via PayPal, Airtm or ACH (aitrainingjobs.it,
  low); Outlier's terms let it delay or suspend payment during a task investigation and withhold accrued amounts on a
  violation (Rest of World via search, medium); Scale says delays are "exceedingly rare" and come from wrong payment
  details or suspected fraud (Fast Company via search, medium); Remotasks stopped operating in Kenya, Nigeria and
  Pakistan in March 2024 (search, medium). Kenya contractors reported opportunities falling sharply since late 2024 (BI).
- Engineering consequences (inference): payout rails differ by country; payment holds are an anti-fraud control;
  tax forms and classification depend on country; stopping a project stops income immediately, which drives account
  resale (BI).
- I found no primary source on how Mercor pays (provider, schedule). Do not assert one.

### 4.7 Security and supply chain
- Mercor, March 2026: compromised LiteLLM package carried credential-harvesting malware for about 40 minutes; a group
  claimed 4TB (candidate profiles, PII, source code, API keys); Meta paused work; OpenAI investigated; five contractor
  suits by 2026-04-09, per Business Insider (TechCrunch 2026-04-09, RAN; no filing dates, so "within a week" is unsupported); seven consolidated by 2026-05-19 (aitrainer.work docket). Mercor's update post is dated 2026-06-25 (page 403); StaffingIndustry (RAN, 2026-07-08) reports the findings: only a "limited subset" of five million experts had sensitive data leaked; actions: dependency audit, tighter access, pen-testing, network monitoring; six suits incl. Esson v. Mercor.io (medium).
- Second incident, late November 2026: Forbes (2026-12-15, 2026-12-16; page itself 403, read via The Next Web and
  Dealroom summaries) reported, from five sources, that the hack may have reached OpenAI and Google clients, two sources tying Google's pause (Forbes 2026-12-11 per TNW) to it, though another source said the pause was unrelated to China; The Information calls it Mercor's second hack of 2026; Anthropic paused, with two of four Forbes sources saying about two weeks before 2026-12-16 (TNW did not confirm independently; Anthropic's spokesperson said no evidence the attack reached its models or customer data); Meta had not resumed as of 2026-12-15. Foody on X, 2026-12-17: incident contained within 24 hours,
  only "a small subset of projects" paused, expects most to resume "as early as this week", hundreds of customers
  remain, no customer named. Also from Foody: Mercor denies distilling models for Chinese labs, calls China a very small share of revenue (under 1% in his Dec 12 reply) and is ending sales to China this month (TNW 2026-12-16/17; Economist 2026-12-10: winding down). He also named Palo Alto Networks and Mandiant as partners. Reps. Gottheimer and Fong wrote to Mercor, Surge, AfterQuery and Turing on 2026-12-14 (Dealroom 2026-12-15). https://thenextweb.com/news/mercor-hack-anthropic-pauses-work-foody-confirms ;
  https://dealroom.co/news/182207-mercor-hack-hit-openai-and-google-clients-froze-google-work-at-20b-start/ (both read
  2026-12-18, medium; all pause claims rest on anonymous sources, and Mercor's statement is the only on-record side).
  This is the freshest fact in the file: it postdates the $20B round by about a month.

## 5. Where the industry goes next, and the main risks

Each item: what is known (dated) and what is my inference.

1. **Labs in-sourcing.** SemiAnalysis (medium): interviewees reported "substantially more in-housing" recently; OpenAI
   builds an in-house human-data team to cut vendor margins and uses a private contractor platform; Cursor-like neolabs
   use user data; Anthropic works with more than a dozen vendors "aiming to commoditize environments". a16z's Jennifer
   Li (TechCrunch 2025-09): all big labs build environments in-house and also evaluate vendors. Sherwin Wu (OpenAI) said
   he is "short" on environment start-ups. Counter-evidence: a Sacra note argues vendors are becoming permanent
   infrastructure (search snippet, low). Inference: vendors that sell only labour hours are exposed; vendors that own
   software (Deeptune, Snorkel) or evaluation brands (APEX, GDPval-like) are less so.
2. **Synthetic data and agent-built environments.** The 2026 International AI Safety Report is cited for synthetic
   approaches working best where answers can be checked (maths, code) (WEF via search, medium). OpenSWE built 45k
   environments for $1.47M with agents (section 4.4). Snorkel's growth is a hybrid of its own models plus experts
   (TechCrunch 2026-09-22). xAI cut at least 500 of 1,500 generalist annotators on 2025-09-12 while promising a 10x
   rise in specialist tutors (BI via TechCrunch 2025-09-13, medium). Inference: generalist volume falls first; the
   demand that remains is for judgement that a checker cannot encode, plus authoring of graders.
3. **Customer concentration and vendor neutrality.** Three to six buyers. Mercor H1 2026: about 91% from foundation-model
   makers (The Information via aiweekly, medium). Scale lost OpenAI and Google after Meta's 49% stake (2025-06). Mercor's two security
   incidents in 2026 produced pauses by Meta, Google and (reported) Anthropic. Inference: security attestation and
   isolation of each lab's data become sales features, i.e. engineering work.
4. **Worker classification law.** Scale agreed a $12.5M California settlement (McKinney v. Scale AI; preliminary approval, final hearing listed 2026-10-30, outcome unconfirmed; BI: it no longer accepts California gig workers; the $12.5M is from settlement-administration pages, not Bloomberg Law; medium). Surge faces a May 2025 class action (Contrary). Bloomberg Law 2026-09-29:
   new suits against Handshake AI, Mercor and Assured Robot Intelligence (acquired by Meta) allege misclassifying
   annotators and engineers; a search summary of Bloomberg Law counts at least five AI-trainer suits pending in California and one in
   Texas (the readable part of the article names only Mercor, Handshake AI and Assured Robot Intelligence). White v. Mercor.io Corp., N.D. Tex., filed 2026-05-08, nationwide class, Mercor moved to compel arbitration; no ruling on the docket as last checked 2026-11-07 (aitrainer.work docket page read 2026-12-18, medium; Justia 403; "plaintiff responded 2026-06-30" is from a legal blog, unverified). Law360 headline "AI Startup Misclassified 30K Workers, Suit Says" (title only). Inference: if the
   courts rule against contractor status, the 60-70% payout model gains employer taxes and benefits, and the marketplace
   structure has to change.
5. **Pay volatility and project cancellation.** Mercor ended Meta's "Musen" project on 2025-11-11 (more than 5,000
   people at peak), then offered "Nova" at $16/h vs about $21/h; Mercor called details "inaccurate" (BI via AOL,
   medium-high). Foody said average pay is $95/h vs $30 at Scale and Surge (September 2025, BI-reported claim). Both
   facts can be true: a high average from specialist projects, with generalist projects far lower.
6. **Benchmark credibility.** OpenAI stopped reporting SWE-bench Verified (2026-02-23), recommended SWE-bench Pro, then
   on 2026-07-08 retracted that and estimated about 30% of SWE-bench Pro tasks broken, naming no replacement. Epoch rates
   both "Flawed" (search snippet). That is demand: someone has to author valid private tasks, and vendors sell exactly that.
7. **Conflicts of interest and governance.** Foody was an angel in Deeptune's $43M Series A about three months before
   Mercor bought it and said an acquisition was "in a lot of ways the main motivation" (Fortune 2026-07-09, medium-high).
8. **Geopolitics.** Surge reportedly supplies Chinese labs as well as US customers (Forbes via Contrary, low-medium);
   Mercor said it is ending China sales this month (TNW, medium; Surge also winding down per letsdatascience, low-medium). Defence is growing: Surge's US Army and Air
   Force customers (Contrary), Scale's up-to-$199M defence awards (BI).
9. **Direction of the product.** Longer-horizon, end-to-end tasks across tabs and apps; enterprise workflows (expense
   reports, pivot tables, CRM updates) built as MCP tools, Playwright tasks or screenshot computer use (Epoch);
   enterprise evals for non-lab companies (Mercor Series D use of funds, Snorkel); robotics data (micro1's home-recorded
   demonstrations, Scale's robotics lab, Handshake's robotics team); product partners like Benchling-Anthropic and
   Shopify/Stripe-OpenAI. Karpathy is "bullish on environments and agentic interactions" but "bearish on reinforcement
   learning specifically" (TechCrunch 2025-09), so the demand curve depends on RL continuing to pay off.

## 6. Conflicts between sources (do not smooth over)

| Item | Version A | Version B | My handling |
|---|---|---|---|
| Mercor run-rate a year/4 months earlier | $1B about four months before June 2026 (Foody via TechCrunch/aiweekly; Dealroom says "double the start-of-year pace") | "$1B a year earlier" (Fortune 2026-07-09) | use the four-month version; Fortune also says $10B valuation in July 2026 (stale), so Fortune's paraphrase is weaker |
| Mercor Dec 2026 run rate | $2B (June 2026, Foody/Dealroom) | "roughly $3 billion in run-rate revenue" (Forbes 2026-12, read via Dealroom 2026-12-16 and TNW 2026-12-14; Sacra: $3B at end Oct 2026) | resolved: the $3B is Forbes's and Sacra's figure, not Mercor's own; consistent with doubling-to-tripling in 4-5 months only if growth continued; label as outside estimate |
| Mercor Series D investors | Benchmark, General Catalyst, NVIDIA, Salesforce, Zoom (securities.io) | full list in the release (Pulse 2): also Felicis, Fundomo, Apollo-affiliated funds, G Squared, Glade Brook, Sapphire, StepStone, XTX | no lead named in the release |
| Mercor first breach disclosure | 2026-03-31 staff confirmation (TechCrunch; StaffingIndustry says staff told 03-31 per Wired) | Meta pause reported 2026-04-03/05 by Wired (aggregators) | malicious LiteLLM window about 03-24 to 03-30; Meta pause early April |
| APEX-Agents size | 480 tasks / 33 worlds (arXiv v3) | 240 tasks / 31 worlds (Mercor leaderboard page per search) | version difference; cite v3 |
| Surge revenue 2024 | $1.2B (Forbes via TechCrunch) | $1B+ (Reuters) / $1.4B for 2025 (Dealroom estimate) | only 2024 $1.2B is reported; 2025 is an estimate |
| Scale revenue 2024 | $870M (Reuters, Dealroom) | $1.4B (SemiAnalysis table), $1.5B annualised (Sacra) | unresolved |
| Snorkel run rate | $375M (TechCrunch) | "$350M+" (search snippets) | $375M, company figure |
| Anthropic RL spend | "discussed > $1B over next year" (The Information via TechCrunch) | "tens of millions annually" (Wing VC estimate) | different horizons and sources; both low-medium |

## 7. Could not read, and gaps

- mercor.com blog (Deeptune, APEX intro, Series D) and mercor.com/docs/blackbox-vs-open-box: HTTP 403 from curl and
  WebFetch (2026-12-18).
- forbes.com articles (2026-12-15, 2026-12-16): 403; used The Next Web and Dealroom summaries.
- Justia docket for White v. Mercor (dockets.justia.com/docket/texas/txndce/6:2026cv00201/419346): 403.
- withpersona.com contributor-verification post: 403. toloka.ai quality-control page loaded but held no method detail.
- Bloomberg Law 2026-09-29 article: paywalled after the first paragraphs. The Information articles: paywalled (only
  secondhand through Dealroom/TechCrunch).
- Not opened in full: SWE-bench Pro paper (arXiv 2509.16941), SWE-rebench (2505.20411), Terminal-Bench body text
  (appendix on task contributor checklist), GRPO paper body, Sacra/Contrary full reports.
- Not found: Toloka and Labelbox 2026 financials; any vendor's public inter-annotator agreement numbers for coding
  tasks; how Mercor pays contractors and which sandbox technology it runs; a closed Surge round in 2026; Handshake
  valuation after 2022; independent audited revenue for any vendor.
- Searches used: 28 of 60 (writer); verifier pass 2026-12-18 added its own searches, see verify/facts-company.md.
