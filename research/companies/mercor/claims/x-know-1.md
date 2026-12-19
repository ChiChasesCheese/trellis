# x-know part 1 claims (X27a, X43a, X34a, X36a, X35a, X30a, X30b, X28a)
card id | claim | basis
aiq-rl-task-delivery-loop | loop: policy on accelerators, actions in isolated CPU sandboxes, reward; 4, 8, 16 rollouts per task; synchronous step waits for slowest sandbox | Google Cloud blog 2026-09-29 (gke-rl), fetched 2026-12-18, "In a standard agentic RL loop..." and "TTFC and tail latency trap"
aiq-rl-task-delivery-loop | raw baseline TTFC average 44-85 s, worst 7.5 min (450 s); 450/85=5.3, 450/44=10.2 | same post, table "TTFC, average / Tail latency"; python3 -c
aiq-rl-task-delivery-loop | 4,578 R2E images x 4 rollouts = 18,312 simultaneous sandboxes | same post; python3 -c
aiq-rl-task-delivery-loop | environment vs eval point (reward fed back to policy vs only reported) | reasoning, no source
aiq-rl-task-delivery-loop | warming spends CPU time to save GPU idle time | same post, "Warming environments up front spends inexpensive CPU..."
aiq-rl-task-quality-product | GRPO-style group of 8, one hacker [1,0,...]: mean 0.125, pstdev 0.3307, advantage 2.65 and -0.38 | python3 -c (population std, as aiq-rl-in-pipeline does); illustration, not from a paper
aiq-rl-task-quality-product | "vendor product = task quality" is the post-framing; marked as industry reasoning on the card | agent_questions.md X27
aiq-rl-task-quality-product | 0% pass rate usually broken task; reference solution must pass, no-op must fail | Anthropic demystifying-evals (anth-evals) and TB2 CI, as already cited by x-fleet-tasks cards
aiq-rl-task-quality-product | 5% x 10,000 = 500 | python3 -c (illustrative)
aie-bi-three-benchmarks-spoken | Verified from ~40% to >80% in one year | Anthropic demystifying-evals page text line "LLMs have progressed from 40% to >80% on this eval in just one year". NOTE research row X43 and line 302 of agent_questions.md say 30%: the page says 40%
aie-bi-three-benchmarks-spoken | OpenAI 2026-02-23 stopped; >=59.4% of 138 audited; Pro ~30% on 2026-07-08, recommendation retracted; Terminal 3 reviewer-hours, 229 to 89 | agent_questions.md X43 (oai-verified, oai-pro, tb2) and existing cards aie-bi-verified-retired, aie-taskvalid-review, aie-taskvalid-pro-audit (written by x-fleet-tasks)
aie-bi-three-benchmarks-spoken | 500-task Verified, SE at 80% = 1.79 pts, 95% CI +-3.5 | python3 -c; 500 from aiq-swe-bench
aie-bi-three-benchmarks-spoken | 0.75^3 = 42% | python3 -c; anth-evals page
aie-fw-build-vs-buy-spoken | LangGraph: graph of shared state, nodes, edges, durable execution, streaming, HITL, persistence; does not prescribe prompts or agent architecture | docs.langchain.com/oss/python/langgraph/overview fetched 2026-12-18
aie-fw-build-vs-buy-spoken | OpenAI Agents SDK: few primitives (agents, handoffs, guardrails), built-in loop, sessions, tracing, HITL | openai.github.io/openai-agents-python fetched 2026-12-18
aie-fw-build-vs-buy-spoken | AI SDK: unified API for text, structured objects, tool calls, agents; UI hooks | ai-sdk.dev/docs/introduction fetched 2026-12-18
aie-fw-build-vs-buy-spoken | upgrade churn as a cost | general engineering judgement, no source (marked qualitative)
aie-fw-loop-and-seam | loop code runs; tests with fake model pass (answer and step-limit) | scratchpad loop.py, ran ok
aie-fw-loop-and-seam | "about 20 lines" for the loop | counted from the tested code (19 lines in the card); the research's "about 50 lines" is not repeated
aie-memory-four-kinds-scoring | score = recency + importance + relevance, decay 0.995 per game hour since last retrieval, importance 1-10 asked of the LLM at creation, relevance = cosine, min-max normalised, all weights 1 | Park et al. 2023 arXiv 2304.03442 section 4.1, read from the PDF 2026-12-18
aie-memory-four-kinds-scoring | 0.995^24=0.887, ^168=0.431, ^720=0.027 | python3 -c
aie-memory-four-kinds-scoring | four-type taxonomy incl. procedural = skill/context files | general; no card or source in vault names it before (checked by the unit file)
aie-memory-cross-conversation-design | design (extract at end, store per user, retrieve at start, visible/editable/deletable, with-vs-without eval, injection) | general engineering; consistent with existing aiq-memory-policy; no external source
aie-memory-extract-json | schema, provenance fields, validation retry code | scratchpad mem.py full code ran ok (assertions pass); no external source
rounds-ai-assisted-senior-bar | "Allowing AI does not lower the hiring bar."; "increase their leverage, not to outsource their judgment"; seniors: stronger problem framing, clearer tradeoffs, attention to long-term system behavior; candidates told in advance AI allowed and expected; production discussion list | Cerebras blog 2026-07-09 fetched 2026-12-18 (cerebras-hire)
rounds-ai-assisted-senior-bar | PROBLEM: the research quotes "changed interfaces, ignored constraints, happy-path-only handling, or unnecessary complexity" as a quotation; the post does not contain that string (it says generated code "changes an interface, ignores a constraint, handles only the happy path, or adds complexity that the problem does not need"); the card paraphrases | grep of fetched page returned 0 for "happy-path-only"
rounds-ai-assisted-senior-bar | Anthropic (page updated 2025-07-10): "No AI assistance unless we indicate otherwise", "Be transparent about your AI use"; Perplexity: AI overlay tools etc. can end a candidacy; OpenAI varies by interview | hm_hr_questions.md section 4.5 lines 436-440 (S9, S13, S15), second-hand, primary pages not re-fetched
rounds-ai-assisted-senior-bar | "write interface and tests yourself, let tool fill the body" | research X30 "Practical" tactic, not from Cerebras post; labelled on card as own recommendation
msd-classic-expert-matching-overview | assumptions 500k profiles, 20k projects, 300 req/s, <200 ms; 500000x768x4=1.536 GB; 300x100=30,000 pairs/s x 0.2 ms (assumed) = 6.0 s/s; 100 x 2% = 2; 10,000 x 768 = 7.68M | python3 -c; all marked as assumptions on the card
msd-classic-expert-matching-eval-market | labels, selection bias, interleaving, capacity, fake profiles, cold start | unit file X28 points 4, 5, 10-13; general engineering, no source
msd-classic-expert-matching-fairness-explain | four-fifths rule: selection rate below 4/5 (80%) of highest group is generally regarded as evidence of adverse impact; smaller differences may still count | 29 CFR 1607.4(D), law.cornell.edu fetched 2026-12-18
msd-classic-expert-matching-fairness-explain | 60/200=30%, 33/150=22%, ratio 0.733 | python3 -c (illustrative)
msd-classic-expert-matching-fairness-explain | EU AI Act: recruitment high-risk (Annex III), obligations 2027-12-02 after 2026 omnibus | existing card ail-safety-governance-eu-ai-act line 27; not re-checked at primary source
msd-classic-expert-matching-spoken | 45-minute time split | own structure, no source
X34a, X30b | no cards written: judged covered in unit file | unit file
DONE 13 cards
