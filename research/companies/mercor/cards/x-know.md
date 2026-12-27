# Unit `x-know`: knowledge and judgement the Vercel bank does not hold (X27-X36, X39-X43)
Nodes the writer will own: existing `ai-interview:t06.rl-llm-pipeline`, `ai-eng:t03.retrieval-evaluation-recall-k-precision-mrr-ndcg`, `ai-eng:t04.agent-state-memory-session-state-external-store`, `ai-eng:t02.langchain-llamaindex-api`, `low-level-design:rounds.ai-assisted`, `code-core:round.formats`, `low-level-design:rounds.progressive-oa`, `low-level-design:rounds.refactoring`, `ai-eng:t05.benchmark-integrity-contamination-saturation-gam` (only the one spoken card of X43a), `llm-inference:serving.batching` (one line); NEW `ml-system-design:classic.expert-matching`, NEW `agentic-system-design:agents.ai-interview-scoring`, NEW `agentic-system-design:agents.worker-quality-fraud`, NEW `agentic-system-design:agents.human-task-platform`, NEW `agentic-system-design:agents.enterprise-deployment-scoping`, NEW `code-core:algorithms.sorting-and-noisy-comparison`, NEW `ai-eng:t11.take-home-pipelines`, NEW `low-level-design:problems.backend-drills.token-batcher` (YAML at the end). Nothing is needed for X34 and X32; they are judged covered (reasons in the leaves).
Leaves: 23. Points: 202 (after the check; the first draft had 171). Points to write (absent or mentioned): 98. Points already taught: 102. Two points are private and belong to `hm-ai` (X36a point 8, X30b point 6). Counts by script over the Coverage lines; `mixed` lines count as mentioned.

How I read the material. Every card cited below was opened and read (exceptions are stated in the line that cites them: `aie-public-benchmark-contamination`, `aie-public-benchmark-read-leaderboard`, `aie-online-evals-signals`, `aie-eval-cost-per-success`) (question and answer; the points I mark `taught` I checked against the card text, not against its title). Card ids are `<domain>:<file name without .md>`; `vercel-deck:` is `vault/interviews/companies/vercel/deck/cards`; `leetcode:` is `vault/interviews/core/leetcode`, whose tree cards are stubs (`body:` points to `problems/<slug>.md`, which I read). Facts the card must carry come from the research file named in each leaf (tags in `agent_questions.md` section 1 and 9); the writer reads the primary source before writing a number or a quotation. Many of the families here are `DERIVED` (nobody reported them as asked), so weights follow section 7 of the research and the cost of a weak answer, not frequency. The vault is strong where the Vercel work and the `ai-dev` and `low-level-design` rounds work reached (AI-assisted coding rounds, memory, frameworks, judges, kappa, batching, KV cache); it is weak on probability and sorting theory, on marketplace and workforce systems (matching fairness, interview scoring, worker fraud, task assignment), on enterprise discovery, and on the assembled spoken answers.

Rules for all leaves: a card is general knowledge. A Mercor, Cerebras, Google or OpenAI post is a named example with its numbers ("the post reports ..."), never "Mercor asks". Mercor's own marketplace and product facts (the AI interviewer, the hireability score) go to the `industries` branch (unit `industry`), not into a general card; the design cards here describe the problem in general. Sibling units cover related ground and are not repeated: `x-fleet-tasks` writes the benchmark-integrity cards (X8, X9, X11), the sandbox fleet (X6) and the task review pipeline (X12); `x-sched` writes the scheduler, the credit-ledger drill and the crawler and profiler drills (D20-D22); `x-backend` writes the idempotency, lease and API cards.

Order of the unit (each leaf needs only terms taught earlier or by a cited card): X27a, X43a, X34a, X36a, X35a, X30a, X30b, X28a, X28b, X29c, X29b, X29a, X31a, X31b, X32a, X32b, X33a, X33b, X33c, X41a, X40a, X39a, X42a.

---

## X27a · W3 · thin · home `ai-interview:t06.rl-llm-pipeline`

**Interviewer question:** "What happens to a task you build after it is delivered?" "What is a rollout?" "Why do labs need containers for this?" (X27, DERIVED; a researcher or the HM may ask "do you know what our data is for".)
**What is screened:** whether a backend engineer can use the words rollout, trajectory, verifier, reward and RLVR correctly and say why task quality is the product. Not an ML-research question: the loop, not the optimiser.
**A strong answer contains (all points):**
1. The loop in agentic RL (`gke-rl`): an LLM policy generates actions (for example code or shell commands) on accelerators; the actions run inside isolated CPU sandboxes; the environment returns observations and finally a reward.
2. A rollout is one full attempt at one task, from the initial state to the reward; each task is run for several rollouts (4, 8, 16 in the post), and the rewards of the group are compared.
3. A synchronous training step waits for its slowest rollout, so long-tail rollouts and slow sandbox starts hold up every accelerator (the fleet problem is X6a in `x-fleet-tasks`).
4. A trajectory is the record of one rollout: outputs, tool calls, reasoning and intermediate results (Anthropic's definition, `anth-evals`).
5. The verifier is the program that turns the end state into a reward (tests pass, answer matches).
6. RLVR (reinforcement learning with verifiable rewards) takes the reward from such a checker, in contrast to RLHF, whose reward comes from a learned preference model.
7. Reward hacking is reaching a high reward without doing the task; the loophole is in the verifier.
8. A flawed task (a test that rejects a correct answer or accepts a wrong one) becomes noisy training signal at scale; the reward is only as good as the verifier, which is why task QC is the product of a data vendor (the research row says so; mark the last clause as the post's framing, not a measured fact).
9. Why containers: generated code is untrusted, every rollout must start from the same clean state, and thousands run in parallel.
10. Boundary of the answer: say what GRPO does in one sentence (sample a group of answers per prompt, normalise the rewards inside the group, no critic) and stop.
11. (Follow-up: "what is the reward, exactly?") Outcome reward versus process reward: an outcome reward grades the end state (a test suite gives it for free, so it is cheap and can be automatic); a process reward grades each step (better at saying where the attempt went wrong, but step labels are costly). Verifiable coding tasks use outcome rewards.
12. (Follow-up: "how is an RL environment different from an eval?") The same task package (instruction, container, verifier) serves both; in an eval the score is only reported, in RL the reward is fed back to change the policy, so a verifier loophole is learned and a flawed task is amplified, not just mis-scored.
**Coverage:**
1. mentioned: `ai-interview:aiq-rl-in-pipeline` (generate, score, update; "RL 一步里最贵的是生成（rollout）"); the sandbox execution and the multi-step environment are absent
2. mentioned: `ai-interview:aiq-rl-in-pipeline` (rollout named, with throughput set by generation speed and long tail), `ai-interview:aiq-grpo-how` (G answers per prompt, G = 64 in DeepSeekMath and 16 in R1); the agentic multi-step attempt is absent
3. mentioned: `ai-interview:aiq-rl-in-pipeline` ("吞吐受推理速度和长尾长度限制")
4. taught: `ai-eng:aie-agent-evals-outcome-passk` ("transcript（也叫 trajectory、trace）：完整记录：输出、tool calls、中间结果"), `ai-literacy:ail-agents-reliability-trajectories`
5. taught: `ai-interview:aiq-verifier-design`
6. taught: `ai-interview:aiq-rlvr-vs-rlhf` (table of reward source, noise, hackability)
7. taught: `ai-literacy:ail-models-sft-vs-rl-reward-hacking`, `ai-interview:aiq-rlvr-vs-rlhf`
8. mentioned: `ai-interview:aiq-verifier-design` ("假阴性也有害 ... 污染训练"), `ai-interview:aiq-rlvr-vs-rlhf` ("RLVR 的质量上限是 verifier 的质量"); the vendor consequence is absent
9. mentioned: `ai-interview:aiq-verifier-design` ("沙箱里跑单元测试；要隔离网络和文件")
10. taught: `ai-interview:aiq-grpo-how`
11. taught: `ai-interview:aiq-prm-vs-orm` (ORM scores the whole solution from the final answer, PRM scores each step; cost of each; which one reasoning-model RL uses)
12. absent
**Write these (points no card teaches):** 12 goes into the first card below as its closing two lines. 1, 2, 3, 9 as one card "一个任务交付之后发生什么：rollout 循环" (the loop, a rollout, a group of rollouts per task, the synchronous step waiting for the slowest, why sandboxes; facts from `gke-rl`, the Google Cloud post of 2026-09-29: policy on accelerators, execution in CPU sandboxes, 4, 8 or 16 rollouts per task; say the numbers are the publisher's own); 8 as the closing section of a second short card "为什么任务质量就是产品" (a bad task is a noisy reward at scale; three consequences: audit tasks, test the verifier with known-good and known-bad answers, retire flawed tasks; the sources are `tb2` and `oai-verified`, written in `x-fleet-tasks` X8b and X9b, so link them and do not repeat the audit numbers).
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-rl-in-pipeline`, `ai-interview:aiq-rlvr-vs-rlhf`, `ai-interview:aiq-verifier-design`, `ai-interview:aiq-grpo-how`, `ai-interview:aiq-prm-vs-orm`, `ai-eng:aie-agent-evals-outcome-passk`
**Known problems in cited cards (report, do not fix):** none wrong. `aiq-rl-in-pipeline` and `aiq-grpo-how` explain RL for a single reply (a prompt and an answer), not an episode with tools and an environment; the writer must not assume a reader makes that jump.
**Requires:** none · **Evidence:** `agent_questions.md` X27 (`gke-rl`, `anth-evals`)

---

## X43a · W3 · thin (mechanisms taught; the named benchmarks and the dated audits wait for sibling cards) · home `ai-eng:t05.benchmark-integrity-contamination-saturation-gam` (one spoken card)

**Interviewer question:** "Name three coding-agent benchmarks and say what each measures." "Why did OpenAI stop reporting SWE-bench Verified?" "How would you tell whether a published score can be trusted?" "What is the difference between SWE-bench-style and Terminal-Bench-style tasks?" (X43, DERIVED; also an HM "do you know our field" probe.)
**What is screened:** benchmark literacy of a manager's team that builds benchmarks.
**A strong answer contains (all points):**
1. SWE-bench Verified: real GitHub issues from popular Python repositories graded by running the tests (fail-to-pass and pass-to-pass); scores went from about 40% to over 80% in a year (`anth-evals`).
2. OpenAI stopped reporting it on 2026-02-23: at least 59.4% of 138 audited hard problems had flawed tests, plus contamination (`oai-verified`); SWE-Bench Pro had about 30% of tasks estimated broken on 2026-07-08 and the recommendation was retracted (`oai-pro`). (Written in `x-fleet-tasks` X9b and X11a; do not rewrite.)
3. Terminal-Bench: end-to-end terminal tasks in containers, tests check the final container state, about three reviewer-hours of human audit per task (`tb2`). (Anatomy is in `x-fleet-tasks` X8a.)
4. The shapes differ: a function-level task, a repo-bug task, a terminal task, a whole-product task (`x-fleet-tasks` X8a ends with that table).
5. Training-task sets (the other kind of dataset): SWE-smith 50k instances for $1,360 and 295 GB (`swesmith`), SWE-rebench 21,336 tasks from 3,468 repositories with a four-stage pipeline, SWE-Gym 2,438 instances. (Written in `x-fleet-tasks` X10a.)
6. Reading a score: same task set, same scorer, same settings; contamination, task validity, harness and scaffold differences; confidence interval from a finite task count; pass@k versus pass^k (75% per trial over three trials is about 42% for all three, `anth-evals`).
7. Why a benchmark is retired or replaced: contamination (the model saw the test), saturation (scores near the ceiling no longer separate models), and a mismatch between what the board measures and your task; so a public leaderboard only filters candidates and your own held-out set decides.
**Coverage:**
1. taught: `ai-interview:aiq-swe-bench` (issue plus snapshot, FAIL_TO_PASS and PASS_TO_PASS, the 500-task Verified subset); the 40% to 80% in a year figure is absent (minor)
2. mentioned: the mechanism (contamination, flawed tasks) is taught by `ai-eng:aie-benchmark-integrity` and named in `ai-literacy:ail-evals-benchmarks-contamination-and-gaming` (named in `x-fleet-tasks` X11a; the card is stale on the Pro recommendation); the dated OpenAI audit facts (2026-02-23, 59.4% of 138; 2026-07-08, about 30%) are in no card until `x-fleet-tasks` X9b and X11a are written
3. mentioned: `ai-literacy:ail-evals-leaderboards-what-each-measures` ("Terminal-Bench: 在命令行里完成任务 ... 版本一换分数不能比"); the test design and the audit cost are absent until `x-fleet-tasks` X8a is written
4. mentioned: `ai-interview:aiq-swe-bench`, `ai-literacy:ail-evals-leaderboards-what-each-measures`; the four-shape table is `x-fleet-tasks` X8a
5. mentioned: none in the vault; written by `x-fleet-tasks` X10a
6. taught: `ai-literacy:ail-evals-benchmarks-what-a-score-is` (questions, scorer and settings, confidence interval with the Scale example), `ai-industry:aii-bench-claim-checklist` (read in `x-fleet-tasks` X11a), `ai-eng:aie-agent-evals-outcome-passk` (pass@k versus pass^k, 0.75 cubed is about 42%), `ai-eng:aie-eval-sample-size-ci` (standard error, 82% versus 84% on 200 items is noise, samples needed per gap)
7. taught: `ai-eng:aie-benchmark-integrity` (contamination, saturation with the Hugging Face leaderboard replacement, mismatch, arbitrary aggregation; public boards only filter), `ai-eng:aie-public-benchmark-contamination` and `ai-eng:aie-public-benchmark-read-leaderboard` (cited by id, not opened in this check)
**Write these:** one card only, the spoken answer: "说出三个编码 agent benchmark、各量什么、分数怎么读" (a table of SWE-bench Verified, SWE-Bench Pro, Terminal-Bench, SWE-Marathon-Ext-style whole-product tasks: what is graded, how, known weakness with the dated audit; ends with the five-question checklist). It links the cards of `x-fleet-tasks` and adds no new number except point 1's "about 40% to over 80% in a year" (`anth-evals`, read the page). Points 2 to 5 are written in the sibling unit; if that unit's cards are not written first, this card is blocked.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-benchmark-integrity` (the home node's existing card; the first draft of this unit missed it), `ai-eng:aie-eval-sample-size-ci`, `ai-interview:aiq-swe-bench`, `ai-literacy:ail-evals-benchmarks-what-a-score-is`, `ai-literacy:ail-evals-leaderboards-what-each-measures`, `ai-industry:aii-bench-claim-checklist`
**Known problems in cited cards (report, do not fix):** `ai-interview:aiq-swe-bench` never says that Verified was retired or its tests audited (also reported in `x-fleet-tasks` X8a). `ai-literacy:ail-evals-benchmarks-what-a-score-is` uses SWE-Bench Pro as its worked example with a 61.5% top score; after the 2026-07-08 audit that example needs a dated note (stale-risk, same family as the three cards reported in X9b).
**Requires:** X27a · **Evidence:** `agent_questions.md` X43 (`anth-evals`, `oai-verified`, `oai-pro`, `tb2`, `swesmith`); facts checked by the research verifier on 2026-12-18

---

## X34a · W2 · covered · home none (judged not worth carding)

**Interviewer question:** "RAG vs fine-tuning, context limits, state, prompt injection" (PracHub Mercor bank titles, `prac-m-guide`, "Machine Learning", technical screen; premium text not read) and the field guide's theory list (X34, REP, low-medium).
**What is screened:** standard LLM-application knowledge; the posting does not require fine-tuning or transformer internals (`field-guide` says they are not asked by default).
**A strong answer contains (all points):**
1. When to choose RAG over fine-tuning for knowledge (facts change, citations, per-user permission, deletion), and when to fine-tune (format and style).
2. The evidence that fine-tuning is a weak way to add new facts.
3. A context window is shared by input and output; the arithmetic of what is left.
4. RAG fails at seven known points; find the failing stage before changing anything.
5. Prompt injection: layered defence, with measured violation and false-refusal rates.
6. Where state lives outside the window (three memories).
7. Exact versus semantic caching, with the false-hit risk.
**Coverage:**
1. taught: `ai-interview:aiq-rag-over-ft` (table of daily change, citation, permission, deletion, stable JSON)
2. taught: `ai-eng:aie-rag-vs-finetune-evidence` (Ovadia et al. table: base plus RAG highest)
3. taught: `ai-eng:aie-context-what-fills-window` (8,000 minus 500 minus 5,000 minus 2,000 leaves 500)
4. taught: `ai-eng:aie-rag-failure-seven-points` (Barnett et al., seven points with entry checks), `ai-eng:aie-rag-pipeline-triage` (retrieval or generation first)
5. taught: `ai-eng:aie-injection-defence-layers` (model, prompt, system layers; violation rate and false refusal rate)
6. taught: `ai-eng:aie-memory-three-kinds`
7. taught: `ai-eng:aie-cache-exact-vs-semantic`
**Write these:** none. Reason: the Vercel bank leaves F3 to F6, R1 to R5, C1 to C3, G1 and G2 teach all of it; the cards above were opened and say what the research says they say. Temperature, top-p, KV cache and quantisation are covered by `llm-inference` cards (see X33a) and not asked by default.
**Existing cards to read first:** the cards listed in Coverage
**Known problems in cited cards (report, do not fix):** none found.
**Requires:** none · **Evidence:** `agent_questions.md` X34

---

## X36a · W2 · thin · home `ai-eng:t02.langchain-llamaindex-api`

**Interviewer question:** "Build versus buy for the orchestration layer?" "When did a framework get in your way?" (X36, DERIVED from `field-guide`: "Over-indexing on tool names ... 'I'd use LangChain'" and "Putting control flow in prompts instead of the orchestrator" are listed common mistakes.)
**What is screened:** judgement, not tool names; whether control flow lives in code.
**A strong answer contains (all points):**
1. Start with direct calls to the model API; a framework is a choice made after the simple version works (Anthropic: many patterns are a few lines).
2. What a framework buys: graph state, persistence, streaming and tracing integrations; a durable-state need (Temporal-style) is its own reason.
3. What it costs: hidden prompts, abstraction that hides the real request, upgrade churn.
4. A hand-rolled agent loop is about 50 lines (Vercel leaf T3); the loop is not the hard part, state, retries and observability are.
5. Decide by team size, durable-state need and observability needs.
6. Put control flow in code (the orchestrator), not in prompts: the code decides the path in a workflow, the model decides it only in an agent.
7. Name the pattern before the tool: say "chain retrieval and generation, then check" before "LangChain".
8. "When did a framework get in your way?" needs a real story (private; written by `hm-ai`, not here).
9. (Follow-up: "how do you keep the choice reversible?") Keep the model client, the tool functions and the state store behind your own small interfaces, so the framework sits at the edge and swapping it touches one place; count the exit cost before adopting.
**Coverage:**
1. taught: `ai-eng:aie-framework-vs-raw-api` (start with the raw API, read what the framework does underneath, minimise abstraction in production), `ai-eng:aie-orchestration-pipeline` ("先不用")
2. mentioned: `ai-eng:aie-orchestration-pipeline` (judge an orchestrator on integration, branching, parallelism, error handling); durable state as a reason is taught by `ai-eng:aie-durable-execution-basics` (workflow, activity, event history, replay after a crash, with Temporal as the example) and `bagu:bagu-multi-agent-workflow-1-patterns-recovery` (Temporal with the OpenAI Agents SDK; the bagu deck is local only: read it, do not copy it into a public card); graph state, streaming and tracing integrations as reasons are absent
3. taught: `ai-eng:aie-framework-vs-raw-api` (abstraction hides the prompt and the raw reply; wrong assumptions about the layer below); upgrade churn is absent
4. mentioned: `ai-eng:aie-agent-loop-basics` (the loop and its stop condition); the "about 50 lines" claim and the point that state and retries are the hard part are absent
5. mentioned: `ai-eng:aie-framework-vs-raw-api` (three self-check questions: full prompt, who retries, how many places change when the model or store changes)
6. taught: `ai-eng:aie-ladder-single-call-workflow-agent` ("workflow 里代码决定控制流，agent 里模型决定"), `ai-interview:aiq-workflow-vs-agent` (谁决定下一步)
7. absent
8. NO EVIDENCE here (belongs to unit `hm-ai`; an honest answer if there is no story is "I have not hit it; this is what I would watch for", points 3 and 5)
9. mentioned: `sr-craft:src-build-vs-buy` (exit cost), `ai-eng:aie-framework-vs-raw-api` (how many places change when the model or store changes); the thin-interface advice is not stated
**Write these:** 2 (only graph state, streaming and tracing; durable state is taught), 4, 7, 9 as one spoken-answer card "编排层：自建还是用框架" (facts: what each of the three named frameworks provides must be read from its own docs before writing: LangGraph, the OpenAI Agents SDK and the Vercel AI SDK are named in the research without feature lists, so list the open fact below). Point 7 is two lines on the same card.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-framework-vs-raw-api`, `ai-eng:aie-orchestration-pipeline`, `ai-eng:aie-ladder-single-call-workflow-agent`, `ai-interview:aiq-workflow-vs-agent`, `sr-craft:src-build-vs-buy` (general build-versus-buy: core differentiator versus commodity, total cost, exit cost; teaches the frame for point 5)
**Known problems in cited cards (report, do not fix):** none.
**Requires:** none · **Evidence:** `agent_questions.md` X36, `field-guide`

---

## X35a · W2 · thin · home `ai-eng:t04.agent-state-memory-session-state-external-store`

**Interviewer question:** "Design ChatGPT's cross-conversation memory feature." "Build a memory extraction and personality transformation system: extract structured long-term memory from chat history as JSON" (a take-home). "How do you do memory management and context management with LLMs?" (X35, REP via `field-guide`, low-medium).
**What is screened:** memory as a system (types, write policy, retrieval, privacy, evaluation), not "put it in a vector database".
**A strong answer contains (all points):**
1. Types: working context, episodic log, semantic facts, procedural skills.
2. What to store: extracted facts with source and time, not raw chat.
3. Write policy: when to write, dedupe, contradiction handling, user edit and delete.
4. Retrieval: by recency, relevance and importance, a few entries, not everything.
5. Privacy and tenant scoping enforced in code, not by the model.
6. Staleness: timestamps, newer and explicit wins.
7. Evaluation: does recall improve task success; the harm of a wrong memory (a bad memory is repeated every session).
8. A spoken design for "memory across conversations": extraction step at the end of a conversation, store, retrieve at the start, user-visible memory list, delete, per-tenant isolation, evaluation.
9. The extraction-to-JSON variant: a schema, each fact with source message and time, validation and a retry on invalid output, an eval set of conversations with expected facts.
10. (Follow-up: "what if a bad memory is injected?") Anything an agent reads can end up in long-term memory (a poisoned web page, a hostile document), so write only user-stated or verified facts, show the source, and let the user delete.
**Coverage:**
1. mentioned: `ai-interview:aiq-memory-tiers` (ephemeral, working, short-term, long-term; semantic versus episodic); procedural memory is absent
2. taught: `ai-interview:aiq-memory-policy` ("用户明确说的偏好、被确认的事实 ...；不存闲聊、原始工具输出")
3. taught: `ai-interview:aiq-memory-policy` (extraction step at task end, one entry per memory, conflicting facts update or invalidate the old entry), `ai-eng:aie-memory-compaction-loss` (contradictions: keep newer or let a model decide)
4. mentioned: `ai-interview:aiq-memory-policy` ("用当前任务的 query 检索少量条目，按相关度和新近度排序": relevance and recency only); importance as the third signal is absent in every card searched (`重要度`, `importance`), so this point is marked mentioned, not taught; add one line to the spoken card
5. taught: `ai-interview:aiq-memory-tiers` (按用户隔离、可查看、可删除), `ai-interview:aiq-memory-policy` (检索时强制带用户 id 过滤，不能交给模型)
6. taught: `ai-interview:aiq-memory-policy` (过时记忆: 带时间、优先较新的)
7. mentioned: `ai-interview:aiq-memory-policy` ("记忆命中率"; failures 错误固化 and 过时记忆 say a wrong memory keeps being used); the comparison of task success with and without memory is absent
8. absent
9. absent
10. mentioned: `ai-interview:aiq-memory-tiers` ("被注入的恶意内容写进长期记忆会持续影响以后的会话"), `ai-interview:aiq-memory-policy` (错误固化: store only user-stated or verified facts)
**Write these:** 1 (one paragraph added to a card; procedural memory is what skills and context files are: link `ai-dev:aid-skills`; checked again: no card in `ai-eng`, `ai-interview`, `ai-literacy` or `ai-dev` names procedural memory), 4 (the importance signal, one line), 7, 8 (one spoken-answer card with the five-box diagram and the time order of write and read), 9 (one short card: schema, provenance fields, validation retry; facts are general engineering, no source needed beyond `field-guide`'s prompt text, read `04-ai-system-design.md` and `06-home-assignments.md` before quoting).
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-memory-tiers`, `ai-interview:aiq-memory-policy`, `ai-eng:aie-memory-three-kinds`, `ai-eng:aie-memory-compaction-loss`
**Known problems in cited cards (report, do not fix):** none; the research row says cross-session memory is the gap in Vercel C7, and the cards above fill most of it.
**Requires:** none · **Evidence:** `agent_questions.md` X35

---

## X30a · W4 · thin · home `low-level-design:rounds.ai-assisted`

**Interviewer question:** the Mercor super day included "what they called vibe coding" (`prac-m-super`, May 2026, no task text); the posting asks for "fluency with modern AI dev tools (e.g. Claude Code, Cursor, Copilot)". Cerebras publishes a rubric for its own AI-allowed round (`cerebras-hire`, 2026-07-09, high). (X30.)
**What is screened:** judgement under AI, not typing speed: "Allowing AI does not lower the hiring bar."
**A strong answer contains (all points):**
1. Problem framing before delegation: goal, non-goals, done criteria, two or three clarifying questions said aloud.
2. Context and constraints given to the tool at each step (goal, files and interfaces, sample data including a dirty row, constraints, how to verify).
3. Work broken into verifiable steps; look at the data first.
4. Inspect generated code instead of trusting it: run it early, read errors, inspect data, read the diff in a fixed order.
5. Catch the named failure classes: changed interfaces, ignored constraints, happy-path-only handling, unnecessary complexity (plus invented APIs, swallowed errors, edited tests).
6. Judge whether the tests are meaningful: break the implementation and see a test go red.
7. Ownership: explain every line you keep; "They use AI to increase their leverage, not to outsource their judgment"; at the end say what you did not delegate and why.
8. After a working version, a production discussion: reliability, security, observability, scale, maintainability.
9. Seniors are expected to show stronger framing and clearer trade-offs; the bar is the same with or without AI.
10. Tactics: write the tests and the interface yourself and let the tool fill the body; review diffs in small steps; say aloud what you reject and why.
11. Ways to fail: pasting the whole task and reading nothing; no tests; letting the tool restructure the code; silence.
12. (Follow-up: "the tool keeps going the wrong way, what do you do?") Interrupt at once, rewind to the last good state, and after two failed corrections restart with a better prompt instead of a third correction; say aloud which of the three you chose and why.
13. (Follow-up: "is AI allowed here, and which tool?") Ask at the start what the round allows (tools, internet, which files) and state your plan for using it; another company's published rule is "No AI assistance unless we indicate otherwise" and "Be transparent about your AI use" (`hm_hr_questions.md` section on AI-use policy, Anthropic page updated 2025-07-10), so never assume.
**Coverage:**
1. taught: `low-level-design:rounds-ai-assisted-frame-before-delegating` (goal, ambiguity, non-goals, done criterion, with the flaky-test example)
2. taught: `low-level-design:rounds-ai-assisted-context-and-steps` (five kinds of context), `ai-dev:aid-prompt-specific` (scope, constraints, references, done criterion)
3. taught: `low-level-design:rounds-ai-assisted-context-and-steps` (five-step table, probe the data first)
4. taught: `low-level-design:rounds-ai-assisted-verify-polished-mistake` ("跑起来：先运行再读"), `ai-dev:aid-small-diff-order` (reading order of a 400-line diff)
5. taught: `low-level-design:rounds-ai-assisted-verify-polished-mistake` (interface silently changed, ignored constraint, happy path only, tests that restate the implementation, extra complexity, invented API), `ai-dev:aid-defects-catalog`
6. taught: `low-level-design:rounds-ai-assisted-tests-and-ownership` (break the implementation, a test must go red), `low-level-design:rounds-ai-assisted-verify-polished-mistake`
7. taught: `low-level-design:rounds-ai-assisted-tests-and-ownership` (the 30-second closing statement; what stays with you), `ai-dev:aid-comprehension-explain` (cannot explain it, do not merge)
8. taught: `low-level-design:rounds-ai-assisted-production-followups` (improve, production, load, security and privacy, observability, hand-over)
9. mentioned: `low-level-design:rounds-ai-assisted-frame-before-delegating` ("稀缺的是判断"), `ai-dev:aid-hiring` ("评估重点转向定义、验证、判断"); the senior expectation and the sentence "the bar does not drop" are absent
10. mentioned for the first clause, taught for the rest: `ai-dev:aid-tdd-red-green` (test first, must be seen failing), `low-level-design:rounds-ai-assisted-tests-and-ownership` (test the core rule, break the implementation), `low-level-design:rounds-ai-assisted-verify-polished-mistake` ("说出来：这里我不同意工具的结果，原因是……"); "write the interface and the tests yourself and let the tool fill the body" is stated by none of them (the tdd card has the agent write the failing test)
11. taught: `low-level-design:rounds-ai-assisted-frame-before-delegating` (paste the whole requirement and read the result backwards), `low-level-design:rounds-ai-assisted-rehearsal-plan` (silence over a minute); "letting the tool restructure the code" is mentioned only through `ai-dev:aid-characterization` ("别让 agent 一边重构一边顺便修 bug")
12. taught: `ai-dev:aid-steer-two-strikes` (interrupt, rewind, restart; the third correction is worse than a restart because two failed attempts stay in the context)
13. absent
**Write these:** 9, 10's first clause and 13 as one short card "AI 辅助编码轮：高级岗看什么，标准不降" (13 is two lines: ask what the round allows; the Anthropic and Perplexity wording is in `hm_hr_questions.md`, read it) with the Cerebras rubric as a named example (read the post; quote the five sentences the research quotes: the scored signals, the "changed interfaces, ignored constraints, happy-path-only handling, or unnecessary complexity" list, the leverage sentence, "Allowing AI does not lower the hiring bar", seniors stronger framing). Point 11's last clause: one line on the card for point 5 of `rounds-ai-assisted-verify-polished-mistake` is not needed; add it to the new card instead.
**Existing cards to read first (do not duplicate):** the six `low-level-design:rounds-ai-assisted-*` cards (re-opened in the check: they are generic, not Cerebras-specific, so the Cerebras-only judgement of the first draft is fair), `ai-dev:aid-steer-two-strikes`, `ai-dev:aid-hiring`, `ai-dev:aid-defects-catalog`, `ai-dev:aid-tdd-red-green`, `ai-dev:aid-check-highest-leverage`
**Known problems in cited cards (report, do not fix):** none wrong. `ai-dev:aid-hiring` says "本叶只讲趋势；无单一外部来源" and names no company; the Cerebras post is the first dated primary source, so cite it as an example, not as a trend.
**Requires:** none · **Evidence:** `agent_questions.md` X30 (`cerebras-hire`, `prac-m-super`)

---

## X30b · W3 · covered (general part) · home `ai-dev:t07.adoption` (existing; nothing to add)

**Interviewer question:** "How do you use AI day to day?" (Mercor recruiter screen, `prac-m-bg`, May 2026.)
**What is screened:** a concrete workflow, honest limits, evidence of verification. The personal answer (which tools Chi uses, a failure story) is written by `hm-ai`; this leaf is the general knowledge it stands on.
**A strong answer contains (all points):**
1. A workflow told as steps, not as tool names (spec or plan first, small steps, check, review).
2. Where it is used first and where not (tests, docs, small refactors, migrations; not payments core or irreversible operations without checks).
3. How output is verified: a runnable check, red then green, small diffs, a reviewer session with fresh context.
4. Context hygiene and cost: clear between tasks, subagents for long output, a smaller model for simple work.
5. Team norms: context file in the repo, review rules for AI-heavy PRs, disclosure, responsibility stays with the author.
6. A failure the candidate hit and what changed afterwards. (Private, `hm-ai`.)
**Coverage:**
1. taught: `ai-dev:aid-spec-first-basics` (spec with acceptance criteria and out-of-scope, written before the agent works; the spec is the check), `ai-dev:aid-tdd-red-green` and `ai-dev:aid-small-diff-order` (check and review steps); `ai-dev:aid-hiring` only says what the interviewer wants ("能讲清自己用 AI 的流程 ... 而不是工具名字") and is not the teaching card
2. taught: `ai-dev:aid-adoption-path` (four stages, "别做：第一周就让 agent 动支付核心或生产部署")
3. taught: `ai-dev:aid-check-highest-leverage`, `ai-dev:aid-tdd-red-green`, `ai-dev:aid-verify-bottleneck` (DORA 2025 and Stack Overflow 2025 evidence)
4. taught: `ai-dev:aid-context-clear-habits` (`/clear` between tasks, `/compact` with a focus), `ai-dev:aid-subagents-cost` (own window, tokens, small model for simple work)
5. taught: `ai-dev:aid-team-norms` (context file, review rules, disclosure, permissions)
6. NO EVIDENCE in this unit (the story is in `hm-ai`)
**Write these:** none. Status is covered for the general knowledge; the spoken version is `hm-ai`'s.
**Existing cards to read first:** `ai-dev:aid-hiring`, `ai-dev:aid-adoption-path`, `ai-dev:aid-team-norms`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X30a · **Evidence:** `agent_questions.md` X30, section 3 (`prac-m-bg`)

---

## X28a · W3 · thin · home NEW `ml-system-design:classic.expert-matching` (parent `ml-system-design:classic`, title 「设计人才市场的项目与专家匹配：召回、排序、评测与公平」)

**Interviewer question:** "Design a Project-to-Contractor Matching System" (PracHub Mercor bank title, technical screen, medium, premium text not read). Glassdoor reviewers mention "design a candidate ranking system" (search summary, low). (X28.)
**What is screened:** separation of retrieval and ranking, evaluation first, and the hiring-specific concerns (fairness, cold start, fraud).
**Requirements and scale (the research gives no numbers; the writer states assumptions and labels them):** assume a pool of about 500,000 expert profiles, 20,000 open projects, a few hundred match requests a second at peak, a response budget of a few hundred milliseconds. Scale estimate to compute in the card: one 768-dimensional float vector per profile is 500,000 x 768 x 4 bytes, about 1.5 GB; retrieval within tens of milliseconds, the reranker on the top 100 only, so rerank cost = 100 x per-pair cost.
**A strong answer contains (all points):**
1. Requirements: inputs (project spec, expert profile, availability, price, work authorisation), output a ranked list with an explanation; hard constraints versus soft preferences.
2. Separate retrieval (recall) from ranking (precision): BM25 plus embeddings, hard constraints as pre-filters (availability, location, work authorisation).
3. Ranking: a learned or LLM reranker over the top-k only; features of fit, past performance, price.
4. Evaluation first: relevance labels from past successful placements; recall@k and NDCG; offline replay; then interleaving and an A/B test.
5. Cold start for new experts and new projects.
6. Fairness and bias audit for a hiring-type ranking.
7. Latency budget: retrieval tens of milliseconds, reranker on the top-k only.
8. Freshness: profiles and availability change; index updates.
9. An explanation of why this match.
10. A feedback loop from accepts and rejects, and its selection bias.
11. Abuse and fraud: fake profiles.
12. (Follow-up: "how do you know the labels are right?") Past placements are labels with selection bias (only shown experts could be hired), and an accepted match is not a good match; use outcome signals such as completed work and rating, and mix a small randomised slice to estimate what was never shown.
13. (Follow-up: "two-sided market") A match must work for both sides: an expert who is best for ten projects is a bottleneck; add capacity and fairness of exposure for experts as a constraint, not only fit.
**Coverage:**
1. mentioned: `ml-system-design:msd-framework-frame-as-ml-four-parts` (input, output, label, objective for a recommendation); hard versus soft constraints in a marketplace are absent
2. taught: `ml-system-design:msd-classic-two-stage-why-funnel` (funnel, hand arithmetic), `ai-eng:aie-hybrid-search-why` (BM25 versus vectors), `ai-eng:aie-metadata-filter-multitenant` (pre-filter versus post-filter: post-filtering can leave nothing)
3. taught: `ml-system-design:msd-classic-two-stage-ranking` (features, multi-objective score, re-rank rules), `ai-eng:aie-reranking-two-stage` (cross-encoder on a small candidate set)
4. taught: `ml-system-design:msd-evaluation-offline-metrics-ndcg` (NDCG by hand), `ai-eng:aie-retrieval-eval-metrics` (precision, recall, MRR, NDCG over a labelled set), `ml-system-design:msd-evaluation-online-ab-alternatives` (interleaving for ranking models); labels from past placements are the writer's mapping
5. taught: `ml-system-design:msd-classic-video-recommendation-cold-start` (content features, author prior, exploration pool, Bayesian smoothing); the transfer to experts and projects is the writer's
6. mentioned: `ai-interview:aiq-bias-fairness` (counterfactual swap of name and gender, per-group metrics with a maximum gap), `ai-literacy:ail-safety-governance-eu-ai-act` (recruitment is a high-risk use; its obligations are dated 2027-12-02 after the 2026 omnibus); a selection-rate comparison across groups and proxy features are absent
7. taught: `ml-system-design:msd-classic-two-stage-why-funnel` (10 ms retrieval, 30 ms ranking, 100 ms total)
8. taught: `ml-system-design:msd-classic-two-stage-retrieval` (full rebuild daily, incremental inserts in near real time)
9. absent
10. taught: `ml-system-design:msd-mlops-feedback-retraining-loop-bias` (selection bias, exploration, inverse propensity weighting)
11. mentioned: `ml-system-design:msd-classic-video-recommendation-cold-start` (a pool gamed through small accounts; early metrics only from trusted accounts)
12. taught: `ml-system-design:msd-mlops-feedback-retraining-loop-bias` (selection bias, exploration, inverse propensity weighting); the placement-label caveat is the writer's mapping
13. absent
**Write these:** 1, 6, 9, 11, 13 and the assembly. Cards: (i) overview with the assumptions, the funnel and the diagram for experts and projects; (ii) deep dive "公平审计与解释": group selection rates and the ratio between groups, remove proxy features, counterfactual tests (link `aiq-bias-fairness`), human review of borderline cases, a reason string per match with the matched requirement; facts: the EU AI Act dates are in the cited card, the "four-fifths" rule of thumb is not in the research, so list it as an open fact; (iii) a spoken answer in the 45-minute order. 
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-classic-two-stage-why-funnel`, `ml-system-design:msd-classic-two-stage-retrieval`, `ml-system-design:msd-classic-two-stage-ranking`, `ml-system-design:msd-classic-video-recommendation-cold-start`, `ml-system-design:msd-evaluation-offline-metrics-ndcg`, `ml-system-design:msd-mlops-feedback-retraining-loop-bias`, `ai-eng:aie-metadata-filter-multitenant`
**Known problems in cited cards (report, do not fix):** none. The two-stage cards are written for a consumer feed; point 5 and point 8 need a sentence on "profiles change slowly, availability changes hourly".
**Requires:** none · **Evidence:** `agent_questions.md` X28 (`prac-m-onsite`, `prac-m-guide`); real system: Mercor is a labour marketplace (its own matching is not public; do not state how it works)

---

## X28b · W3 · thin · home `ai-eng:t03.retrieval-evaluation-recall-k-precision-mrr-ndcg`

**Interviewer question:** "You are given an existing baseline search engine and have to improve its recall and reranking." (Mercor virtual onsite, 75 minutes, auto-graded, Dec 2026, `prac-m-onsite`.) (X28.)
**What is screened:** an engineering method under a clock: measure, find where recall is lost, improve retrieval before reranking, report numbers.
**A strong answer contains (all points):**
1. Build the evaluation script first (queries, relevance labels, recall@k and NDCG@k), run the baseline, write the numbers down.
2. Find where recall is lost by reading failures and classifying them: query understanding, tokenisation, synonyms, missing or badly split documents.
3. Improve retrieval before reranking: a reranker cannot restore what recall dropped.
4. Add hybrid retrieval (keyword plus embeddings with rank fusion) and query rewriting or expansion where the failure classes say so.
5. Then rerank the top-k.
6. After every change, re-run the script and keep a one-line table of metric, latency and cost; do not tune only on the queries you are scored on (hold queries out); keep the script reproducible.
7. A time plan for 75 minutes: measurement in the first quarter, one change at a time, a last stretch for the report.
8. (Follow-up: "recall went up but NDCG went down, why?") More candidates reach the reranker and push good items down, or the labels reward the old ranking; report recall@k for the retrieval stage and NDCG@k for the final list separately, and look at per-query wins and losses, not only the mean.
9. (Follow-up: "what if you have no relevance labels?") Build a small labelled set by hand from logged queries, or use model-written judgments checked on a sample against your own; say how many queries make a difference visible (`ai-eng:aie-eval-sample-size-ci`).
**Coverage:**
1. taught: `ai-eng:aie-retrieval-eval-calc` (precision@5, recall@5, MRR by hand), `ai-eng:aie-retrieval-eval-metrics`
2. mentioned: `ai-eng:aie-rag-failure-seven-points` (missed top-ranked, not in context), `ai-eng:aie-rag-pipeline-triage` (look at what retrieval returned first); synonyms, tokenisation and query understanding as failure classes of a search engine are absent
3. taught: `ml-system-design:msd-classic-two-stage-why-funnel` ("召回漏掉的内容，后面再准的排序也救不回来")
4. taught: `ai-eng:aie-hybrid-search-why` (BM25 and vector are complementary; merge two rankings)
5. taught: `ai-eng:aie-reranking-two-stage`
6. absent
7. mentioned: `low-level-design:rounds-ai-assisted-rehearsal-plan` (a 45-minute split for the AI-assisted round); a plan for a 75-minute search task is absent
8. absent (`ai-eng:aie-retrieval-eval-metrics` gives the metrics, not the diagnosis of a split between stages)
9. taught in part: `ai-eng:aie-golden-set-build` (a golden set comes from real logged data, natural labels, then human or AI labelling, with several slices; opened), `ai-eng:aie-eval-sample-size-ci` (taught: how many queries make a difference visible); hand-labelling a small set under time pressure is the writer's line
**Write these:** 2 and 6 and 7 and 8 as one card "改进一个基线搜索引擎：75 分钟的做法" (failure-class table with a one-line fix for each; ablation table; hold-out queries; time plan). One more short card: the recall-failure classes of keyword search (tokenisation, stemming, synonyms, typos, field weighting), written as general search engineering; no source in the research, so the writer uses the Elasticsearch or Lucene analysis docs and lists the page.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-retrieval-eval-calc`, `ai-eng:aie-retrieval-eval-metrics`, `ai-eng:aie-hybrid-search-why`, `ai-eng:aie-reranking-two-stage`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X28a · **Evidence:** `agent_questions.md` X28 (`prac-m-onsite`; the page says the round was auto-graded; the baseline's technology is not stated)

---

## X29c · W2 · covered · home `code-core:algorithms.shortest-path` (existing; no card to write)

**Interviewer question:** "Currency Exchange Rate Between Two Currencies via Chained Conversions"; "Shortest Grid Path with Obstacle Eliminations" (PracHub Mercor bank titles, `prac-m-onsite`, `prac-m-guide`). (X29; drill D23 in `x-sched` DR-f.)
**What is screened:** the right graph model for each.
**A strong answer contains (all points):**
1. Chained conversion is a graph search where edge weights multiply: DFS or BFS with a visited set; same currency gives 1; an unknown currency is an error or a sentinel.
2. For a shortest-path algorithm take logarithms (sums instead of products); Dijkstra needs every weight non-negative, which holds only if every rate is at most 1; otherwise Bellman-Ford, and a cycle with product above 1 (arbitrage) makes "best path" unbounded, so restrict to simple paths.
3. Grid with at most k eliminations: BFS over states (row, column, eliminations left); the visited set is keyed by the state, or by the best remaining count per cell.
4. Early exit when k is at least m + n - 3 (a straight path crosses at most that many walls); cost O(mn min(k, m + n)).
**Coverage:**
1. taught: `code-core:cc-algorithms-shortest-path-product-weights` (product of rates, DFS over simple paths, `src == dst` is 1), `leetcode:lct-evaluate-division` (the weighted union-find alternative)
2. taught: `code-core:cc-algorithms-shortest-path-product-weights` (log, non-negative weights only if every rate is at most 1, simple paths stop free profit)
3. taught: `leetcode:lct-shortest-path-in-a-grid-with-obstacles-elimination` (body `problems/shortest-path-in-a-grid-with-obstacles-elimination.md`: state (row, column, remaining), `best[x][y]` is the largest remaining count seen)
4. taught: the same card (shortcut when k is large, time O(mn min(k, m + n)))
**Write these:** none.
**Existing cards to read first:** the three cards above, `code-core:cc-algorithms-shortest-path-bounded-hops` (the nearest "state is (node, hops)" neighbour)
**Known problems in cited cards (report, do not fix):** `research/companies/mercor/cards/x-sched.md` leaf DR-f says the grid-with-eliminations card is "absent (no card found by search for the problem or its state trick)". It exists: `leetcode:lct-shortest-path-in-a-grid-with-obstacles-elimination` (tree node `grid.2`), stub card with the body in `problems/`. That unit file needs a correction before its writer works.
**Requires:** none · **Evidence:** `agent_questions.md` X29, drill D23. Overlap: `x-sched` DR-f also carries drill D23 for the same two problems; this leaf only records coverage (taught), so the writer of D23 reads this leaf's card list. Checked in this pass: the grid card body states the state `(row, column, remaining)`, the `k >= m + n - 3` shortcut and `O(mn min(k, m+n))`, so points 3 and 4 are taught; the point-1 DFS and the point-2 log/arbitrage reasoning are taught by `cc-algorithms-shortest-path-product-weights`.

---

## X29b · W3 · thin · home NEW `code-core:algorithms.sorting-and-noisy-comparison` (parent `code-core:algorithms`, title 「排序理论、计数与带噪比较」)

**Interviewer question:** "Naive insertion sort is O(n²). How do you get something faster than n²?" "What's quicksort's worst case?" "How would you design a sort that's slower than n²?" "How many non-empty subsequences does an array have?" "How many permutations are there?" (Mercor May 2026 phone screen after a recruiter call, `prac-m-bg`, `prac-m-onsite`.) (X29.)
**What is screened:** whether basic theory can be said fast and exactly in a 30-minute discussion round ("not Leetcode, not system design, true algorithms").
**A strong answer contains (all points):**
1. Insertion sort is quadratic because the number of swaps equals the number of inversions: up to n(n-1)/2 for a reversed array, about n²/4 on average, and about n on a sorted one.
2. Faster than n²: merge sort (split, sort halves, merge; T(n) = 2T(n/2) + O(n) gives O(n log n)), heap sort, quicksort on average.
3. Quicksort's worst case is O(n²) when the pivot is always the smallest or largest (sorted input with a first-element pivot); fixes are a random pivot, the median of three, and falling back to heap sort when the recursion gets deep (introsort).
4. The lower bound: a comparison sort must tell n! orderings apart, a binary decision tree with n! leaves has height at least log2(n!), about n log2 n, so no comparison sort beats n log n; only non-comparison sorts (counting, radix) do.
5. "A sort slower than n²": shuffle until sorted (bogosort), expected about n! shuffles of O(n) each; the point is to count the steps.
6. Counting: n elements have 2^n - 1 non-empty subsequences (in or out, minus the empty one); n distinct elements have n! permutations; with repeated values divide by the factorial of each count; say whether subsequences are counted by position or by value.
7. How to say it: state the claim, give the recurrence or the count, check with n = 3.
8. (Follow-up: "which sort is stable and why does it matter?") Merge sort and insertion sort are stable, quicksort and heap sort are not; stability matters when sorting by a second key after the first.
9. (Follow-up: "can you beat n log n?") Yes for bounded keys: counting sort in O(n + k), radix sort in O(d(n + k)); they avoid comparisons, so the lower bound does not apply.
**Coverage:**
1. mentioned: `under-the-hood:uth-python-sort-1-runs` (short runs finished by binary insertion sort); the inversion count and the three cases are absent
2. mentioned: `under-the-hood:uth-python-sort-1-runs` ("好的通用排序是归并：切成小段各自排好，再两两合并，O(n log n)"); the recurrence is absent
3. taught: `under-the-hood:uth-cpp-sort-1-introsort` (pivot always smallest or largest gives O(n²); introsort falls back to heap sort; median of first, middle, last), `under-the-hood:uth-go-rust-modern-sorts-1-pdqsort` (quicksort variants and heap sort backstop); also `headlands:hl-cx-quicksort-worst` (Headlands, local only: do not copy)
4. absent
5. absent
6. mentioned: `under-the-hood:tlc-patterns-signals-1-n-to-complexity` (2^n and n! as the sizes where subset and permutation enumeration is feasible: n at most 15 to 20 and at most 10); the counting formulas are absent
7. absent
8. mentioned: `under-the-hood:uth-cpp-sort-2-stable-nth` (opened: defines a stable sort and says `stable_sort` is a merge sort; which sorts are unstable and why a second-key sort needs stability are not said), `python:craft-deterministic-tie-break-4-stable-is-not-deterministic`; which sorts are stable and why a second-key sort needs it is for the writer to check against those
9. absent (no card on counting or radix sort was found by `计数排序`, `radix`, `基数排序`)
**Write these:** 1, 2, 4, 5, 6, 7, 8, 9 as two cards: "排序的复杂度与下界" (inversions, the merge-sort recurrence with n = 8 drawn, the decision-tree bound, the one-line bogosort answer, stability, counting and radix sort as the way round the bound) and "数子序列与排列" (2^n - 1, n!, multiset, position versus value, check n = 3). No source needed (textbook facts); the writer checks the numbers by running a ten-line script.
**Existing cards to read first (do not duplicate):** `under-the-hood:uth-cpp-sort-1-introsort`, `under-the-hood:uth-python-sort-1-runs`, `under-the-hood:tlc-patterns-signals-1-n-to-complexity`
**Known problems in cited cards (report, do not fix):** `headlands:hl-cx-quicksort-worst` and `hl-cx-which-case` are Headlands (NDA) cards, local only; a public card must not copy them, `uth-cpp-sort-1-introsort` already covers point 3 in public.
**Requires:** none · **Evidence:** `agent_questions.md` X29 (`prac-m-bg`, `prac-m-onsite`)

---

## X29a · W2 · missing · home `code-core:algorithms.sorting-and-noisy-comparison` (NEW, see X29b)

**Interviewer question:** "Probability a Noisy Comparator Selects the True Top 100"; "Sort With a 90%-Accurate Paid Comparator: Algorithm, Accuracy and Cost"; "Reason About Coffee-Quality Comparison Probabilities" (PracHub Mercor bank titles, `prac-m-onsite`, `prac-m-guide`; the 30-minute round). (X29.)
**What is screened:** stating the model before computing; repeated queries and a cost-accuracy trade-off.
**A strong answer contains (all points):**
1. State the model first: each comparison is correct with probability p; is the error independent across repeated queries of the same pair (fresh noise), or fixed for a pair (a persistent bias that repeating cannot remove)?
2. One comparison is right with probability p. A majority of m independent repeated queries (m odd) is right with probability the sum over k above m/2 of C(m,k) p^k (1-p)^(m-k). For p = 0.9: m = 3 gives 0.972, m = 5 gives 0.99144 (computed: 10 x 0.729 x 0.01 + 5 x 0.6561 x 0.1 + 0.59049).
3. A Chernoff or Hoeffding bound: the error of the majority is at most exp(-2m(p - 1/2)²); to reach error delta, m is at least ln(1/delta) / (2(p - 1/2)²); for p = 0.9 and delta = 0.01 that is 15 (the bound is loose: the exact calculation needs only 5).
4. Cost and accuracy when each comparison is paid: a comparison sort needs about n log2 n comparisons; with m votes each, the cost is m n log2 n; to keep the whole sort right with probability 1 - delta, take a union bound over the comparisons (per-comparison error at most delta divided by the number of comparisons); repeat only near the decision boundary (stop when one side leads by enough votes), not for pairs that are far apart.
5. Selecting the true top 100 of n with a noisy comparator: items far from the boundary are rarely misclassified (under the model that the error does not depend on how close two items are, they are not even safe: say which model); concentrate repeated comparisons on items near rank 100.
6. Verify an answer with a ten-line Monte-Carlo simulation and say so.
7. Relevance: noisy comparisons resemble noisy human or model graders ranking outputs; the same tools (repeat, aggregate, calibrate) apply (connect to QC).
8. (Follow-up: "how do you turn many noisy pairwise results into one ranking?") Fit a rating model (Bradley-Terry or Elo) to the win counts; the number of pairs grows quadratically, so compare only a sample of pairs, chosen near each other in rank.
9. (Follow-up: "what if the comparator is biased, not just noisy?") A fixed bias for a pair (for example always prefers the first or the longer item) does not average out with repeats; randomise the order of the pair and compare the two orders.
**Coverage:**
1. absent
2. absent
3. absent
4. absent
5. absent
6. mentioned: `code-core:cc-transfer-quant-simulate-vs-closed-form` (when no closed form is obvious, simulate; standard error 1/sqrt(N); seed the generator; cross-check against a case computed by hand); the ten-line simulation of a noisy comparator is absent
7. mentioned: `ai-interview:aiq-rl-in-pipeline` (preference as P(A beats B) = sigmoid of score difference, the Bradley-Terry model), `ai-eng:aie-judge-biases-exam` (judge order swap and repeat to check consistency)
8. taught in part: `ai-eng:aie-comparative-eval-ranking` (matches, win rate, Elo, Bradley-Terry, TrueSkill, the quadratic growth of pairs with an example of 244,000 comparisons for 57 models, the transitivity assumption); the draft missed this card. Choosing which pairs to compare is absent.
9. taught: `ai-eng:aie-judge-biases-exam` (swap the order, repeat to check consistency), `ai-eng:aie-comparative-eval-ranking` (order sensitivity of Elo)
**Write these:** 1 to 6 as three cards: "带噪比较器：先说模型，再算多数表决" (point 1, 2 with the 0.972 and 0.99144 worked out, 3 with the 15 against 5 comparison); "付费比较器的排序：成本与准确率" (point 4 and 5, with a worked cost for n = 1,000 items: n log2 n is about 10,000 comparisons; at 5 votes each 50,000 paid comparisons); "怎么验证：十行蒙特卡洛" (code). Point 7 and 8: one line each on the second card, linking `aie-comparative-eval-ranking` instead of re-teaching Bradley-Terry; 9 one line on the first. No external source: textbook probability; the writer re-computes every number.
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-rl-in-pipeline`, `ai-eng:aie-judge-biases-exam`, `ai-eng:aie-comparative-eval-ranking`, `code-core:cc-transfer-quant-simulate-vs-closed-form`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X29b · **Evidence:** `agent_questions.md` X29 (titles only; the problem statements are premium text the research did not read, so the prompt wording is unknown)

---

## X31a · W2 · thin · home `code-core:round.formats` (existing node; take-home card)

**Interviewer question:** a 48-hour take-home followed by a 45 to 90 minute defence round (X31, from `field-guide` `06-home-assignments.md`, medium; the field guide cites a public repository per assignment, not opened by the research).
**What is screened:** judgement made visible; the defence "is often more important than the code itself" (`field-guide`).
**A strong answer contains (all points):**
1. Ask clarifying questions first; start with an eval harness before the main logic (the field guide's repeated top signal: "Red flag if candidate doesn't start with evals").
2. A README of design decisions and trade-offs: assumptions, what is out of scope, how to run.
3. Tests that would fail if the logic broke; configurability; cost and latency numbers.
4. Preparation for the defence: explain each choice, what you would change, what breaks at ten times the load.
5. What assignments are scored on: functional correctness, code quality and architecture, evaluation methodology, production readiness (caching, monitoring, cost, PII, rate limits), performance targets, testing, documentation; some give weighted rubrics.
6. Honest scope: a clean core beats a half-built extra; no dead code, no unjustified dependency.
7. Two named mistakes: over-indexing on tool names, and control flow in prompts instead of the orchestrator.
8. (Follow-up: "how long did you spend, and what did you leave out?") 48 hours is a ceiling, not a target; stop when the core, the eval script and the README are done, and list what you left out and why; an over-built submission reads as poor scoping.
**Coverage:**
1. absent (`cc-round-formats-take-home` covers README and tests only)
2. taught: `code-core:cc-round-formats-take-home` (README with assumptions, out of scope and how to run)
3. mentioned: `code-core:cc-round-formats-take-home` (tests that fail when the logic breaks, edge cases); configurability and cost and latency numbers are absent
4. absent
5. absent
6. taught: `code-core:cc-round-formats-take-home` (honest scope, no dead code, no dependency you cannot justify in a sentence)
7. mentioned: `ai-eng:aie-framework-vs-raw-api`, `ai-eng:aie-ladder-single-call-workflow-agent` (code decides control flow); see X36a
8. mentioned: `code-core:cc-round-formats-take-home` ("a clean, complete core beats a half-built extra feature"); the time-box advice is absent
**Write these:** 1, 3, 4, 5, 8 as one card "AI 工程 take-home 怎么交、怎么答辩" (eval first, README skeleton, the scoring list, the defence questions; facts from `field-guide` `06-home-assignments.md`: read it, quote only what it says, mark the confidence medium).
**Existing cards to read first (do not duplicate):** `code-core:cc-round-formats-take-home`, `code-core:cc-round-formats-hidden-vs-human`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** none · **Evidence:** `agent_questions.md` X31 (`field-guide`)

---

## X31b · W2 · thin · home NEW `ai-eng:t11.take-home-pipelines` (parent `ai-eng:t11`, title 「AI 工程 take-home 题型：路由与多级缓存、限速的供应商调用、去重与聚类、带审批的助手」)

**Interviewer question:** the six assignment specs the field guide lists (X31): a minimal workflow engine (graph nodes, state, branching and looping, at most 50 steps, infinite-cycle protection, tests mandatory); an LLM pipeline with routing, exact and semantic caches, provider health and failover, tracing, targets 100+ requests a second, p95 under 2 s, over 40% cache hit; a pipeline that normalises 1,000 messy products from 4 vendors with vendor-specific token-bucket rate limits and AI-powered duplicate detection (the source text is truncated); a refactor of a messy RAG application preserving every endpoint, no global mutable state, testable without running services; a question deduplication and clustering pipeline evaluated with ARI and NMI; an assistant with database queries, document search and bash commands where bash needs explicit user approval.
**What is screened:** the building blocks of each, and the numbers for the targets.
**A strong answer contains (all points):**
1. Workflow engine: static check of the graph for cycles when it is built, plus a runtime step cap (the 50 steps) for loops the graph allows; state is explicit; branching reads state; tests for a cycle, a diamond, and the cap.
2. LLM pipeline: router, then exact cache, then semantic cache, then provider call with health checks and failover, then trace; a semantic cache has a threshold and false hits; Little's law check of the target: 100 requests a second at p95 2 s needs on the order of 100 x 2 = 200 requests in flight at the limit; a 40% hit rate halves nothing but cuts provider calls by 40%.
3. Vendor normalisation: one schema, a mapping per vendor, a validation report of rows that failed; async calls with a token bucket per vendor and bounded concurrency; duplicates by exact key first, then candidates by blocking and embeddings, then a model verdict only on the uncertain pairs.
4. RAG refactor: pin current behaviour with characterisation tests first (the endpoints), then remove global state by injecting the model client and the store, tests with fakes and no network.
5. Dedup and clustering: exact dedup (normalise, hash), semantic dedup (embedding similarity above a threshold), clustering, labelling; ARI (adjusted Rand index: pair agreement with the truth, corrected for chance, 0 near random and 1 perfect) and NMI (normalised mutual information, 0 to 1) measure agreement between your clusters and the labelled ones.
6. Assistant with an approval gate: read-only database access, a tool for document search, a bash tool that returns "needs approval" and runs only after an explicit yes tied to the exact command; log every call.
7. For each: the evaluation harness that exists before the logic.
8. The self-made rollout-harness exercise (`harness-practice`: a Kubernetes Job per rollout, a verifier running `tests/test.sh`, reward 1 or 0 by exit code, a JSONL record, infra failure separated from agent failure) is not written here: it is `x-fleet-tasks` X7 and drill D11 in `x-sched` DR-d.
9. (Follow-up for the LLM pipeline: "what do you measure?") Hit rate per cache level, provider error rate and failover count, p50 and p95 per stage, cost per request; a cache hit that returns a wrong answer is counted from sampled audits, not from the hit rate.
**Coverage:**
1. mostly taught: the runtime step cap enforced in code is taught by `ai-eng:aie-agent-loop-stop-budget` (max steps, budget, done check, repeated-call detection) and `ai-interview:aiq-agentic-rag-stop`; the static cycle check at build time is taught by `python:craft-dependency-graph-cycle-detection-1-kahn-and-the-concrete-cycle` (Kahn's algorithm and the concrete cycle; also cited by `x-sched`); the one sentence that joins them (a graph that allows loops needs the cap, a graph that forbids them needs the check) is absent
2. mentioned: `ai-eng:aie-cache-exact-vs-semantic` (exact versus semantic, the threshold, false hits), `ai-eng:aie-gateway-fallback-design` (retry, then fallback model, circuit breaker, record which model answered), `ai-eng:aie-workflow-five-patterns` (routing), `ai-eng:aie-rate-limit-429-retry-fallback` (backoff with jitter, fallback path evaluated separately); the Little's-law throughput arithmetic and the provider health-check design are absent
3. mixed. Taught: the token bucket itself (`system-design:hi-sd-distributed-rate-limiter-4-algorithms`, `under-the-hood:uth-os-net-rate-limit-1-token`, `python:craft-composition-of-independent-axes-4-layers-of-rate-limiter` with a `TokenBucket` class and `try_acquire(now)`), a bucket per subject (`ml-system-design:msd-llm-platform-gateway-routing-hierarchical-quota`), exact dedup then candidate generation then merge (`ai-interview:aiq-deduplication`, `under-the-hood:uth-ai-dedup-1-minhash`, `uth-ai-dedup-2-lsh`, `uth-ai-dedup-3-union-find`). Absent: one bucket per vendor on the client side of an async fan-out with bounded concurrency, one unified schema with a validation report, and a model verdict only on the uncertain pairs
4. taught: `ai-dev:aid-characterization` (record current behaviour as tests, refactor in small steps); dependency injection for testability without services is mentioned only by `low-level-design:rounds-ai-assisted-tests-and-ownership` (a fake and tests)
5. mixed. Taught: exact hash dedup and near-duplicate dedup with connected components (`ai-interview:aiq-deduplication`, written for pretraining data). Absent: embedding-similarity (semantic) dedup with a threshold, clustering, and ARI and NMI (searched `Rand index`, `NMI`, `聚类`, `normalized mutual`: no card)
6. taught: `ai-eng:aie-hitl-approval-points` (read free, write inside the sandbox, outside the boundary ask, irreversible needs a person), `ai-eng:aie-hitl-plan-scoped-approval` (an approval is bound to the exact plan, expires, one decision), `ai-eng:aie-tool-side-effect-tiers`, `ai-eng:aie-hitl-wait-days-answer` (approval token, verify the approver, hash of the exact plan); only the returned "needs approval" result of a synchronous bash tool and logging every call are the writer's one line
7. mentioned: `ai-eng:aie-eval-three-layers` (L1 assertions on every change)
8. covered elsewhere (cross-reference)
9. absent
**Write these:** 2 (arithmetic and health check), 9, 3 (the absent parts only), 5 (semantic dedup, clustering, ARI and NMI only), 1's one joining sentence, as two cards: "多级缓存与供应商回退的 LLM 管线（含吞吐算账）" (with the step-cap sentence), "清洗、去重与聚类管线：精确、语义、模型三层；ARI 与 NMI" (links `aiq-deduplication`). The third card of the first draft (an assistant with an approval gate) is dropped: point 6 is taught; its one line goes into the first card. Facts: ARI and NMI definitions are textbook (scikit-learn docs `adjusted_rand_score`, `normalized_mutual_info_score`: the writer reads them); the throughput figures are the field guide's targets, labelled as the assignment's, not a benchmark.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-cache-exact-vs-semantic`, `ai-eng:aie-gateway-fallback-design`, `ai-eng:aie-rate-limit-429-retry-fallback`, `ai-eng:aie-agent-loop-stop-budget`, `ai-eng:aie-hitl-approval-points`, `ai-eng:aie-hitl-plan-scoped-approval`, `ai-eng:aie-hitl-wait-days-answer`, `ai-interview:aiq-deduplication`, `python:craft-dependency-graph-cycle-detection-1-kahn-and-the-concrete-cycle`, `ai-dev:aid-characterization`, `ai-eng:aie-batch-api-design` (partial failure and idempotent records in a batch)
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X31a, X36a · **Evidence:** `agent_questions.md` X31 (`field-guide`; the repositories behind the assignments were not opened, so the specs are summaries)

---

## X32a · W2 · covered · home `low-level-design:rounds.progressive-oa` (existing, empty node; cards live in `code-core` and `python`)

**Interviewer question:** "Credits management system: track credit state across issued and used credits with different expiration rules and usage requirements, with increasing complexity" (OpenAI, via `field-guide`, medium); "Build a key-value database starting with basic operations (SET/GET/DELETE)" (Anthropic, via `field-guide`, low-medium). (X32.)
**What is screened:** the progressive-levels discipline ("Code must be extensible since each level builds on prior code").
**A strong answer contains (all points):**
1. Separate the data model, the rules and the I/O from the first minute; read all levels first, the last decides the shape.
2. Lock each level before the next: re-run earlier samples after every part.
3. A rule flipped in a later level is one parameterised function, not two copies.
4. Time is an injected parameter, never read inside.
5. An append-only ledger of facts with the balance derived, so a correction replaces a fact.
6. Credit state: grant with expiry, consume oldest-expiring first, refunds, negative-balance policy (owned by `x-sched` DR-e, drill D21; not repeated here).
7. Expiry is settled lazily on access, not by a sweeper thread.
8. A key-value store grows to TTL and transactions: expiry recomputed on each access from an absolute expiry time, so a rollback cannot resurrect an expired key.
**Coverage:**
1. taught: `code-core:cc-round-formats-multipart-unlock` (read every part before choosing the data structure; the last part decides the shape), `code-core:cc-round-reading-later-part-flips-a-rule`
2. taught: `code-core:cc-round-time-lock-before-next` (verify and lock a part before moving on), `code-core:cc-round-formats-multipart-unlock` (re-run every earlier sample)
3. taught: `code-core:cc-round-reading-later-part-flips-a-rule` (one `simulate()` with a mode)
4. taught: `python:craft-injected-clock-three-forms-1-why-inject`
5. taught: `python:craft-append-only-log-derived-state-1-facts-not-totals`
6. covered by `x-sched` DR-e (the refund and negative-balance rules are absent in the vault; written there)
7. taught: `python:craft-lazy-expiry-settle-on-access-1-settle-on-read`
8. taught: `low-level-design:problems-kv-store-expiry-recomputed-not-cached`, `low-level-design:amz-in-memory-db-how-it-is-asked` (an in-memory database grows level by level)
**Write these:** none here. Reason: all points are taught by cards of other domains that the node does not hold; the only absent clause (6) is carded in `x-sched`.
**Existing cards to read first:** the cards above
**Known problems in cited cards (report, do not fix):** the node `low-level-design:rounds.progressive-oa` has no cards at all (it was checked: no card carries `node: rounds.progressive-oa`); the study order does not point the learner at the `code-core` cards. Reporting for Chi: a pointer, not a duplicate.
**Requires:** none · **Evidence:** `agent_questions.md` X32

---

## X32b · W2 · covered · home `low-level-design:rounds.refactoring` (existing, empty node)

**Interviewer question:** "Refactor 100-120 lines of convoluted, deeply nested code" (OpenAI, via `field-guide` citing an Exponent post, medium). (X32.)
**What is screened:** behaviour-preserving cleanup done in small, named steps.
**A strong answer contains (all points):**
1. Pin the current behaviour with characterisation tests first, including known bugs, and change nothing else while refactoring.
2. Flatten nesting with guard clauses (reject the abnormal cases early; the main path stays unindented).
3. Name the conditions: small predicates, `all` and `any` instead of a loop that overwrites a variable.
4. Do not add a pattern for a fixed three-step sequence; straight code reads best.
5. Small commits, each step named, tests green between steps.
**Coverage:**
1. taught: `ai-dev:aid-characterization`
2. taught: `low-level-design:quality-guard-clauses`
3. taught: `low-level-design:refactoring-cond-named-predicates`
4. taught: `low-level-design:refactoring-abs-straight-line`
5. mentioned: `ai-dev:aid-characterization` ("一次一小步，每步重跑"); the node's own summary says "小步提交，每一步说出改动名称和理由" but no card holds it
**Write these:** 5 only if Chi wants a round card; judged not worth one (one line already in `aid-characterization`).
**Existing cards to read first:** the cards above
**Known problems in cited cards (report, do not fix):** the node `low-level-design:rounds.refactoring` has no cards; the refactoring cards sit under other nodes.
**Requires:** none · **Evidence:** `agent_questions.md` X32

---

## X33a · W2 · covered · home `llm-inference:serving.batching` and `ml-system-design:llm-platform.inference-service` (existing; no card to write)

**Interviewer question:** "Design an inference API for serving large language models. Variable-length requests, GPU memory management across concurrent requests, request queuing with priority" (Anthropic infrastructure onsite, `prac-a-infra`, medium); "KV Cache fundamentals" (Anthropic phone screen, a prep-site post, low). Mercor posting: "Familiarity with AI infrastructure providers like Modal, Fireworks, Baseten, Temporal". (X33; low weight for an applied-AI backend role.)
**What is screened:** explanation depth for a backend engineer, not research depth.
**A strong answer contains (all points):**
1. Continuous batching (admit new requests into the running batch at each decode step) versus static batching.
2. The KV cache grows with sequence length and dominates GPU memory.
3. Admission control is by memory budget, not by request count.
4. The cache is allocated in fixed-size blocks on demand (paged).
5. Prefill and decode are different phases: prefill is compute-bound and sets time to first token; decode is memory-bound and sets time per token.
6. Priority queues and preemption (recompute or swap out) when the cache is full.
7. Streaming tokens.
8. Autoscaling lag and warm capacity.
9. Per-tenant fairness.
10. (Posting line: "Modal, Fireworks, Baseten, Temporal") What kind of provider each is: serverless GPU functions and hosted inference with autoscaling and scale to zero (the research names them and says provider internals were not researched); what a backend engineer should say is the trade-off of renting inference (cold start, per-second billing, rate limits, no control of the scheduler) against running your own replicas.
11. (Follow-up: "where does time to first token go?") Queue wait, prefill (grows with prompt length), then network; a long shared prefix is cut by prefix caching.
**Coverage:**
1. taught: `llm-inference:li-serving-batching-static-dynamic-continuous` (static 45% utilisation against near 100%, with the timeline)
2. taught: `llm-inference:li-phases-memory-budget-budget-walk` (80 GB split: weights 16, KV cache about 52), `llm-inference:li-phases-kv-cache-preemption` (the cache grows with output length)
3. taught: `ml-system-design:msd-llm-platform-inference-service-admission` (`--max-num-seqs`, `--max-num-batched-tokens`, cache blocks free, `vllm:kv_cache_usage_perc`)
4. taught: `under-the-hood:uth-ai-paged-kv-1-blocks` (PagedAttention by name: fixed-size KV blocks, a block table per request, the operating-system paging analogy; OPT-13B about 800 KB per token), `under-the-hood:uth-ai-paged-kv-3-cow` (copy on write for shared prefixes), `llm-inference:li-phases-kv-cache-preemption` ("把缓存切成固定大小的块（比如每块 16 个 token），按需分配"); the draft's claim that the name was absent was wrong
5. taught: `llm-inference:li-phases-prefill-decode-spoken-prefill-decode` (compute-bound versus bandwidth-bound; TTFT and TPOT; chunked prefill)
6. taught: `ml-system-design:msd-llm-platform-inference-service-admission` (`--scheduling-policy priority`, early reject of low priority), `llm-inference:li-phases-kv-cache-preemption` (recompute versus swap)
7. taught: `ml-system-design:msd-llm-platform-inference-service-streaming` (opened: SSE from client through gateway and router to the engine, no buffering, cancel propagating down so the engine frees the KV blocks, heartbeats against idle timeouts, why SSE and not WebSocket, 150,000 small chunks a second at 6,000 streams)
8. taught: `ml-system-design:msd-llm-platform-autoscaling-cold-start` (opened: provisioning 3-10 minutes, image pull, weights, load, warm-up; warm spare nodes, pre-pulled images, local NVMe, sleep mode, warm replicas), `ml-system-design:msd-llm-platform-autoscaling-headroom-scaledown` (opened: headroom from the largest rise in a cold-start window, slow drained scale-down, scale to zero only for rare models), `ml-system-design:msd-llm-platform-inference-service-admission` ("新副本要几分钟才就绪，所以准入必须独立于扩容生效")
9. taught: `ml-system-design:msd-llm-platform-inference-service-admission` (a token bucket per tenant at the gateway, 429 when over)
10. absent (`Fireworks`, `Baseten`, `serverless GPU`, `无服务器 GPU` found in no card)
11. taught: `llm-inference:li-phases-prefill-decode-spoken-prefill-decode` (TTFT and TPOT), `ml-system-design:msd-llm-platform-inference-service-streaming` (first token in 0.5 s)
**Write these:** point 10 only, as one short comparison card "租用推理平台还是自己跑副本" (no card exists; the writer reads each provider's own documentation first, see open facts); weight 1, so it may be skipped. Everything else is taught: the draft's one-line PagedAttention addition is not needed (`uth-ai-paged-kv-1-blocks`).
**Existing cards to read first:** the cards above, `under-the-hood:uth-ai-paged-kv-1-blocks`, `ml-system-design:msd-llm-platform-autoscaling-cold-start`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** none · **Evidence:** `agent_questions.md` X33 (`prac-a-infra`); `agent_questions.md` section 6 says the provider internals were not researched

---

## X33b · W2 · missing · home NEW `low-level-design:problems.backend-drills.token-batcher` (parent `low-level-design:problems.backend-drills`, created by unit `x-sched`; title 「写一个按 token 预算的连续批处理调度器」)

**Interviewer question:** "Implement an efficient token batching mechanism for handling LLM inference requests", with "queue management, request scheduling, concurrency handling" (Anthropic phone screen, prep-site post, low). (X33; a drill, so it carries a spec.)
**What is screened:** a small scheduler with a memory budget, tested without a model.
**Drill spec (D24, a number this unit gives; section 5 of the research stops at D23, and `x-sched` numbers its own drills, so check for a clash):** `Batcher(max_batch, max_tokens, clock)` with `submit(req)` (prompt length, max new tokens, priority), `step()` (admit queued requests while the sum of reserved tokens stays within budget, produce one token for each running request, remove finished ones) and `stats()`. Tests: a request longer than the budget is rejected at submit; a finished request frees its slot before the next step; FIFO inside a priority; a high-priority request is admitted before an older low-priority one; no starvation (an old low-priority request eventually runs); a fake model that returns tokens deterministically; no sleep. Trap: reserving only the prompt length and forgetting that the output grows.
**A strong answer contains (all points):**
1. Reserve memory by prompt plus maximum new tokens (or grow and preempt).
2. One step is one decode step for the whole batch; admit and finish at step boundaries.
3. Priority queue keyed by (priority, arrival), with ageing so low priority cannot starve.
4. Chunked prefill: a long prompt is cut so a step never exceeds the per-step token budget.
5. Reject early when a request cannot ever fit.
6. Test with a fake model and an injected clock.
7. (Follow-up: "what changes with a real GPU?") Per-step cost depends on batch size and total context length; a finished request leaves a hole that the next admitted request fills; when the budget is exceeded, preempt by recompute or swap.
**Coverage:**
1. mentioned: `ml-system-design:msd-llm-platform-inference-service-admission` (the admission parameters), `llm-inference:li-phases-kv-cache-preemption`
2. taught: `llm-inference:li-serving-batching-static-dynamic-continuous` (iteration-level scheduling)
3. mentioned: `ml-system-design:msd-llm-platform-inference-service-admission` (priority policy); ageing is absent in the cards searched (`老化`, `aging`, `starvation`); `x-sched` X2 fairness may write it, read that unit before writing
4. mentioned: `llm-inference:li-phases-prefill-decode-spoken-prefill-decode` (chunked prefill named); the per-step budget in a scheduler is absent
5. mentioned: `ml-system-design:msd-llm-platform-inference-service-admission` (cap input length)
6. taught: `python:craft-injected-clock-three-forms-1-why-inject`
7. taught: `llm-inference:li-phases-kv-cache-preemption` (what a real GPU adds, see the new point 7 above)
**Write these:** the drill spec and a reference solution of about 60 lines with its tests, as one drill card plus one "traps" card (1, 3, 4). No source needed; compute the toy numbers by running the code.
**Existing cards to read first (do not duplicate):** `llm-inference:li-serving-batching-static-dynamic-continuous`, `ml-system-design:msd-llm-platform-inference-service-admission`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X33a · **Evidence:** `agent_questions.md` X33

---

## X33c · W1 · thin · home none (one line on an existing card)

**Interviewer question:** "Design a distributed job queue for 100k+ GPU training jobs with preemption and checkpointing" (xAI, via `field-guide` citing a Reddit post, low-medium). (X33.)
**What is screened:** low weight: priorities, preemption, checkpoint cost.
**A strong answer contains (all points):**
1. Priority classes and quotas; fair admission across teams (the shape of `x-fleet-tasks` X5a).
2. Preemption: stop a low-priority job, requeue it, resume from its last checkpoint.
3. Checkpoint frequency trades the cost of writing against the work lost on a failure; a checkpoint holds weights, optimiser state, scheduler state, random state, step and data position.
4. Gang scheduling: a job needs all its GPUs at once, so allocate all or none.
5. Node failure handling and retries.
**Coverage:**
1. covered by `x-fleet-tasks` X5a (not re-opened here)
2. mentioned: `ai-interview:aiq-checkpoint-resume` (resume needs the full state)
3. taught: `ai-interview:aiq-checkpoint-resume` (what a complete checkpoint holds, why each piece, how often)
4. taught: `k8s:k8s-gang-scheduling-notes` (a job of 8 pods that needs all at once: all or none, `minCount`, why default pod-by-pod placement deadlocks two jobs; the draft marked this absent)
5. mentioned: `ai-interview:aiq-checkpoint-resume` (resume from the last checkpoint after a failure); node-failure detection and retry limits are absent
**Write these:** 5 only if Chi wants; weight 1, so judged not worth carding: the research marks this family "lower fit" and a single low-confidence source.
**Existing cards to read first:** `ai-interview:aiq-checkpoint-resume`, `k8s:k8s-gang-scheduling-notes`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** none · **Evidence:** `agent_questions.md` X33

---

## X41a · W2 · thin · home NEW `agentic-system-design:agents.human-task-platform` (parent `ml-system-design:agents`, title 「设计一个让人来打标签、打分的任务平台：任务、分配、答案与 schema 版本」)

**Interviewer question:** "Design a system that accepts tasks for people to tag or rate." Follow-ups: "How would a changed labeling taxonomy affect in-flight tasks?" "How would you prevent one worker's answer from influencing another independent judgment?" (PracHub, Snorkel, Software Engineer, onsite, posted 2026-11-15, medium; paraphrase.) (X41; the same shape as `x-fleet-tasks` X12.)
**What is screened:** separate records, leases and idempotent submission, versioned schemas, independence of judgments, aggregation.
**Requirements and scale (assumptions, labelled):** 10,000 concurrent workers (a prompt in the research's neighbours is "labeling task-distribution system for 10K concurrent human labelers", low), 3 independent judgments per task, an average judgment of about 30 seconds: 10,000 workers produce about 20 judgments a second, so about 7 completed tasks a second at 3 judgments each. The writer shows this arithmetic.
**A strong answer contains (all points):**
1. Separate records: task, assignment (reservation), annotation (the answer), schema version; one task needs several annotations, and each assignment has its own lifecycle.
2. Leases for reservations, idempotent submissions, recovery of work a worker abandoned.
3. Quality checks, disagreement handling, and auditable aggregation (who said what, when, under which schema).
4. A changed taxonomy: every annotation names the schema version it was made under; in-flight tasks either finish under the old version or are re-queued under the new one by a stated policy; map old labels to new where a mapping exists; never mix versions silently in one aggregate.
5. Independence: a worker never sees others' answers before submitting; blind assignment and randomised order; reviewers see answers only after the independent round; no identifiers that let workers coordinate.
6. Add (synthesis): gold tasks, reviewer agreement and per-worker trust (`X40a`).
7. Back-pressure and prioritisation: tasks per customer, deadlines.
8. Routing by qualification: a task names the skill it needs and the trust level of the worker who may take it; hard tasks go to qualified workers, and a worker's trust changes what they are offered.
9. (Follow-up: "three judgments disagree, what is the label?") A stated rule: majority if the margin is clear, otherwise a senior reviewer decides, and the disagreement itself is kept as data (it signals an ambiguous task or an unclear guideline).
**Coverage:**
1. absent
2. taught: `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing` (claim with `FOR UPDATE SKIP LOCKED`, lease and attempt columns, late workers stopped by attempt), `python:craft-idempotency-key-stores-result-1-claim-run-store` (claim, run, store the result; repeated submissions return the same result)
3. mentioned: `ml-system-design:msd-data-collection-labeling-quality-kappa` (guidelines, gold questions, three labelers with majority vote, arbitration of disagreements, kappa), `ai-interview:aiq-structured-human-eval` (independent double labelling, disagreements to a senior)
4. absent
5. absent
6. mentioned: `ml-system-design:msd-data-collection-labeling-quality-kappa` (gold questions mixed in)
7. absent
8. mentioned: `ai-interview:aiq-structured-human-eval` ("医疗问答用临床医生，不用众包": qualified raters per domain); routing by trust level is absent
9. taught: `ml-system-design:msd-data-collection-labeling-quality-kappa` (three labelers, majority vote, expert arbitration of large disagreements), `ai-interview:aiq-structured-human-eval` (disagreements go to a senior)
**Write these:** 1, 4, 5, 7, 8 and the assembly: cards (i) overview with the assumptions, the data model diagram (four records) and the state machine of an assignment; (ii) deep dive on schema versioning of in-flight tasks and on independence; (iii) spoken answer. The data model and the policy for point 4 are design reasoning; label them (the source page lists the record types and the leases but not the policy). Link `x-fleet-tasks` X12a for the review pipeline and share its "append-only events" table instead of defining a second one.
**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing`, `python:craft-idempotency-key-stores-result-1-claim-run-store`, `ml-system-design:msd-data-collection-labeling-quality-kappa`, `ai-interview:aiq-structured-human-eval`
**Known problems in cited cards (report, do not fix):** the two quality cards label model outputs; the transfer to a human-task platform is the writer's job (same remark as `x-fleet-tasks` X12b).
**Requires:** X40a (fraud signals) is optional; the leaf stands alone · **Evidence:** `agent_questions.md` X41 (PracHub Snorkel page, read by the verifier 2026-12-18; the page itself does not cover fraud or calibration)

---

## X40a · W2 · thin · home NEW `agentic-system-design:agents.worker-quality-fraud` (parent `ml-system-design:agents`, title 「设计一个抓作弊的系统：专家众包工人与 AI 评分」)

**Interviewer question:** "Design a check that catches contractors gaming an AI-graded task." (`techinterview.org` Mercor guide, low). Neighbours (low): "labeling task-distribution system for 10K concurrent human labelers with fraud detection". (X40.)
**What is screened:** layered signals, no single threshold, and awareness that the AI grader can itself be attacked.
**A strong answer contains (all points):**
1. Seeded gold or honeypot tasks with known answers.
2. Redundancy: the same item to several workers; agreement beyond chance; collusion shows as agreement beyond what ability explains.
3. Time per task against the median; pattern features (identical answers, paste events, model-style text); say detectors are unreliable and are inputs, not verdicts.
4. One person with several accounts: links by device, payment and network.
5. Attacks on the AI grader: answers written to please the judge, instructions hidden in answers; counter with rotating graders and prompts, hidden checks, and judge-versus-human audits (the worker is the agent, the grader is the verifier: the same loophole as reward hacking).
6. A trust score per worker and task type that decays.
7. Graduated actions (more review, then less routing, then removal) because a false positive costs a real expert; an appeal path and an audit log.
8. Never ban on one detector score.
9. (Follow-up: "how do you know the system works?") Plant known cheaters (red team) and known honest work, measure how many are caught and how many honest workers are flagged at the action threshold; sample flagged cases for human review; report precision at each action level because a false positive costs a real expert.
**Coverage:**
1. taught: `ml-system-design:msd-data-collection-labeling-quality-kappa` ("黄金题：混入一批已知答案的题，标注员答错率高就重新培训或剔除")
2. mentioned: `ml-system-design:msd-data-collection-labeling-quality-kappa` (kappa removes chance agreement; two labelers agreeing is not proof of correctness); collusion is absent
3. mentioned: `payments:pay-risk-compliance-fraud-velocity` (counts in a sliding window per entity); time-per-task against the median and text features are absent
4. taught: `payments:pay-risk-compliance-fraud-device-ml` (many accounts on one device, many cards on one device, device fingerprint limits)
5. mentioned: `ai-literacy:ail-models-sft-vs-rl-reward-hacking` (hidden tests, variant tests, read the trajectories), `ai-eng:aie-judge-biases-exam` (judge biases a worker can exploit: verbosity, position), `ai-eng:aie-injection-defence-layers` (instructions hidden in input, layered defence); the grader-attack framing is absent
6. absent
7. mentioned: `payments:pay-risk-compliance-fraud-tradeoffs` (thresholds from the ratio of costs, shadow mode before enforcing); graduated actions and appeals are absent
8. mentioned: `payments:pay-risk-compliance-fraud-device-ml` (a score is adversarial, drifts and needs an explanation)
9. mentioned: `payments:pay-risk-compliance-fraud-tradeoffs` (threshold from the cost ratio, shadow mode before enforcing); red-team and planted-cheater evaluation is absent
**Write these:** 2, 3, 5, 6, 7, 9 as three cards: overview with the signal table (signal, what it catches, how it is gamed); deep dive "AI 评分器本身会被攻击" (points 5, with the link to reward hacking in `x-fleet-tasks` X9a); deep dive "分级处置与申诉" (6, 7, 8). Facts are design reasoning from the research row (mark `synthesis`; the only source is a low-confidence guide); no number is sourced.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-data-collection-labeling-quality-kappa`, `payments:pay-risk-compliance-fraud-device-ml`, `payments:pay-risk-compliance-fraud-velocity`, `payments:pay-risk-compliance-fraud-tradeoffs`, `ai-literacy:ail-models-sft-vs-rl-reward-hacking`
**Known problems in cited cards (report, do not fix):** the payments fraud cards are about card transactions; the transfer to workers is the writer's job and must say so.
**Requires:** none · **Evidence:** `agent_questions.md` X40 (`techinterview.org` Mercor guide, low; mechanisms are standard)

---

## X39a · W2 · thin · home NEW `agentic-system-design:agents.ai-interview-scoring` (parent `ml-system-design:agents`, title 「设计一条自动面试与评分流水线：简历、AI 面试官、可信分数」)

**Interviewer question:** "Design the pipeline that takes a resume, runs an automated interview, and returns a hireability score." "How do you check a candidate's expertise without putting a human in the loop on every application?" "How do you build one interviewer that scores fairly across contract law and CUDA kernels?" (`techinterview.org` Mercor guide, updated 2026-08-02, low: no author or sources named.) (X39.)
**What is screened:** calibrated, versioned, auditable scoring; fairness; cheating; human review.
**Requirements and scale (assumptions, labelled):** the writer states interviews a day, turns per interview and tokens per turn, then computes cost = interviews x turns x tokens x price for the interviewer and judges x transcript tokens for scoring; the research gives no Mercor volume.
**A strong answer contains (all points):**
1. A rubric per domain written by experts, not by the interviewer model.
2. An interviewer agent with structured follow-ups and a fixed time and cost budget.
3. Scoring by several independent judge runs against the rubric; the rubric and judge version stored on every score.
4. Calibration of the scorer against expert-labelled gold interviews per domain, with an agreement metric (Cohen's kappa or rank correlation) tracked per domain and over time.
5. A bias and fairness audit: compare score distributions across language, accent, school and region; remove proxies.
6. Cheating defences (off-screen help, overlay tools; another company's loop treats them as ending a candidacy: `hm_hr_questions.md` S15).
7. Human review of borderline and high-stakes decisions and a path to appeal.
8. Retention and privacy of transcripts.
9. A feedback loop from later placement outcomes.
10. What happens when the model is down (queue, fallback).
11. Fair across domains: per-domain rubrics and calibration, not one prompt.
12. (Follow-up: "two candidates, same answers, different scores?") Consistency of the system: a pinned question bank and prompt version, scorer temperature 0 with several runs, awareness that batch effects make even temperature 0 non-deterministic, and a rule for re-scoring when the model or rubric changes (old scores keep their version).
13. (Follow-up: "the cost of the pipeline") Cost per candidate = interviewer turns x tokens x price plus judges x transcript tokens; decide whether to screen cheaply first (resume check, short automated round) before the long interview.
**Coverage:**
1. taught: `ai-eng:aie-evaluation-guideline-rubric` (rubric with examples, people validate it, revise)
2. mentioned: `ai-eng:aie-ladder-single-call-workflow-agent` (a stop condition such as a maximum number of iterations); a time and cost budget for an interviewing agent is absent
3. taught: `ai-eng:aie-judge-reliable-practice` (judge model, prompt and version recorded with every score), `ai-eng:aie-judge-biases-exam` (swap order, repeat runs to check consistency)
4. taught: `ai-eng:aie-judge-reliable-practice` (periodic agreement with humans), `ai-interview:aiq-structured-human-eval` (Cohen's kappa, Krippendorff's alpha), `ml-system-design:msd-data-collection-labeling-quality-kappa` (kappa by hand); per-domain tracking is the writer's
5. mentioned: `ai-interview:aiq-bias-fairness` (counterfactual swap, per-group metrics with a maximum gap), `ai-literacy:ail-safety-governance-eu-ai-act` (recruitment is high-risk, dated 2027-12-02)
6. absent
7. mentioned: `ai-interview:aiq-structured-human-eval` (disagreements to a senior), `ml-system-design:msd-agents-support-escalation` (hand-off with a summary); appeal is absent
8. mentioned: `ai-literacy:ail-agents-reliability-trajectories` ("轨迹里有用户数据：默认只记元数据，内容要脱敏或限制谁能看")
9. mentioned: `ml-system-design:msd-mlops-feedback-retraining-loop-bias` (outcomes only exist for those who were chosen: the selection problem)
10. mentioned: `ai-eng:aie-gateway-fallback-design` (retry, fallback model, circuit breaker, record which model answered); an interview that stops half way (resume the same session from stored turns, `ai-eng:aie-durable-execution-basics`) is not stated for this case
11. taught: `ai-eng:aie-evaluation-guideline-rubric` (criteria per use case), `ai-interview:aiq-structured-human-eval` ("医疗问答用临床医生，不用众包": qualified raters per domain)
12. mentioned: `llm-inference:li-numerics-nondeterminism-spoken-nondeterminism` (opened: temperature 0 is still non-deterministic because of batch-size-dependent kernels; one public run gave 80 different outputs in 1,000), `ai-eng:aie-judge-reliable-practice` (version recorded with every score)
13. absent (the arithmetic is shown in the assumptions block; `ai-eng:aie-eval-cost-per-success` exists but was not opened)
**Write these:** 2, 6, 7 (appeal), 8, 10, 12 (one paragraph), 13 (in the overview) and the assembly: cards (i) overview with the assumptions and the pipeline diagram (resume parse, interview agent, transcript store, judges, calibration, review queue); (ii) deep dive "校准与公平：每个领域一份标准答案集、一致性指标、分组差距"; (iii) deep dive "作弊与人工复核". Point 6: facts only from the research (S15 of `hm_hr_questions.md`); the writer lists no detector as reliable. The Mercor product facts belong to the `industries` branch.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-judge-reliable-practice`, `ai-eng:aie-judge-biases-exam`, `ai-eng:aie-evaluation-guideline-rubric`, `ai-interview:aiq-structured-human-eval`, `ai-interview:aiq-bias-fairness`
**Known problems in cited cards (report, do not fix):** `aie-judge-reliable-practice` is about a judge owned by another team; point 3 uses it for the rubric-and-judge-version rule only.
**Requires:** X40a, X28a (fairness audit) · **Evidence:** `agent_questions.md` X39 (low; the problem exists at Mercor, the question is not reported)

---

## X42a · W1 · thin · home NEW `agentic-system-design:agents.enterprise-deployment-scoping` (parent `ml-system-design:agents`, title 「企业部署场景：先做客户发现，再给方案与第一周计划」)

**Interviewer question:** an Anthropic technical use-case screen, "you make a model plan and execute against a long-running task using the Model Context Protocol", scored on reliability, context-window management and "how you'd make an output consistent in production"; solution design: "exposing an API that lets users sample from large models, designing batch optimization for that API, or handling security and compliance for a regulated customer like a government contractor"; an OpenAI take-home: "Build a semantic search system over Amazon product data that ChatGPT can query, then walk through your design ... how specific should the search behavior be for different customer intents ... How would you change the system if the customer's needs shifted?" (X42, Aced aggregator, medium; the Code Data backend role is less likely to get it.)
**What is screened:** driving the scoping yourself, naming failure modes before asked, explicit trade-offs.
**A strong answer contains (all points):**
1. Discovery questions before architecture: the customer's data, constraints and success metric.
2. Name the failure modes before the interviewer asks.
3. Make trade-offs explicit.
4. Data handling and tenant isolation; for a regulated customer, where data lives and who can see it.
5. For an API: batching and queueing.
6. An evaluation plan before launch.
7. What you would cut in week one.
8. A long-running task: plan, durable state, context management, consistent output.
9. How specific should behaviour be for different customer intents, and what changes if needs shift.
10. (Follow-up: "how do you know it is working for this customer?") Agree the success metric and a small pilot with a go or no-go rule before building; instrument usage and failures from day one; review sampled outputs with the customer weekly.
**Coverage:**
1. mentioned: `ml-system-design:msd-framework-steps-clarify` (four question types: business goal, scale, constraints, data on hand; with the whiteboard numbers)
2. absent
3. absent
4. mentioned: `ai-eng:aie-metadata-filter-multitenant` (permissions enforced at retrieval, test with another tenant's question); regulated-customer data residency is absent
5. taught: `ai-eng:aie-batch-api-design` (shard, idempotent ids, partial failure, cost and time estimate, online fallback), `ml-system-design:msd-llm-platform-inference-service-admission` (queue, early reject, priority)
6. taught: `ai-eng:aie-eval-three-layers`, `ai-eng:aie-evaluation-guideline-rubric` (a score mapped to a business outcome)
7. absent
8. mentioned: `ai-eng:aie-hitl-wait-days-answer` (durable wait and resume), `ai-eng:aie-context-what-fills-window`, `ai-eng:aie-memory-compaction-loss`
9. absent
10. mentioned: `ai-eng:aie-eval-three-layers`, `ai-eng:aie-online-evals-signals` (both found by search; the second not opened); a pilot with a go or no-go rule is absent
**Write these:** 1, 2, 3, 4 (regulated), 7, 9, 10 as one spoken-answer card "拿到一个含糊的客户需求：先问什么、第一周做什么、砍什么" (a discovery checklist, three named failure modes per scenario, the cut list, an example for each of the three prompts above). The scenarios are the aggregator's; the content is synthesis; mark it.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-framework-steps-clarify`, `ai-eng:aie-batch-api-design`, `ai-eng:aie-evaluation-guideline-rubric`
**Known problems in cited cards (report, do not fix):** none.
**Requires:** X36a, X35a (soft) · **Evidence:** `agent_questions.md` X42 (Aced guides, medium)

---

## Summary table

| leaf | weight | status | home | cards to write (estimate) |
|---|---|---|---|---|
| X27a | 3 | thin | `ai-interview:t06.rl-llm-pipeline` | 2 |
| X43a | 3 | thin (waits for sibling cards) | `ai-eng:t05.benchmark-integrity-contamination-saturation-gam` | 1 |
| X34a | 2 | covered | none | 0 |
| X36a | 2 | thin | `ai-eng:t02.langchain-llamaindex-api` | 1 |
| X35a | 2 | thin | `ai-eng:t04.agent-state-memory-session-state-external-store` | 3 |
| X30a | 4 | thin | `low-level-design:rounds.ai-assisted` | 1 |
| X30b | 3 | covered | `ai-dev:t07.adoption` | 0 |
| X28a | 3 | thin | NEW `ml-system-design:classic.expert-matching` | 3 |
| X28b | 3 | thin | `ai-eng:t03.retrieval-evaluation-recall-k-precision-mrr-ndcg` | 2 |
| X29c | 2 | covered | `code-core:algorithms.shortest-path` | 0 |
| X29b | 3 | thin | NEW `code-core:algorithms.sorting-and-noisy-comparison` | 2 |
| X29a | 2 | missing | NEW `code-core:algorithms.sorting-and-noisy-comparison` | 3 |
| X31a | 2 | thin | `code-core:round.formats` | 1 |
| X31b | 2 | thin | NEW `ai-eng:t11.take-home-pipelines` | 2 |
| X32a | 2 | covered | `low-level-design:rounds.progressive-oa` | 0 |
| X32b | 2 | covered | `low-level-design:rounds.refactoring` | 0 |
| X33a | 2 | covered (point 10 optional) | `llm-inference:serving.batching` | 0 (1 optional) |
| X33b | 2 | missing | NEW `low-level-design:problems.backend-drills.token-batcher` | 2 |
| X33c | 1 | thin | none | 0 |
| X41a | 2 | thin | NEW `agentic-system-design:agents.human-task-platform` | 3 |
| X40a | 2 | thin | NEW `agentic-system-design:agents.worker-quality-fraud` | 3 |
| X39a | 2 | thin | NEW `agentic-system-design:agents.ai-interview-scoring` | 3 |
| X42a | 1 | thin | NEW `agentic-system-design:agents.enterprise-deployment-scoping` | 1 |

Families judged: X27, X28 (two leaves), X29 (three), X30 (two), X31 (two), X32 (two), X33 (three), X34, X35, X36, X39, X40, X41, X42, X43. None is dropped; X34 is judged covered (the Vercel bank and the cards in X34a teach it, the posting needs none of it) and gets no card; X32 is covered by cards in other domains, X33a likewise; X33c is not worth a card (weight 1, one low-confidence source). X30b is the general half of a question whose personal half belongs to `hm-ai`.

## Proposed new nodes (ready to paste)

`skeleton/ml-system-design.yaml`, under `id: classic` children (after `classic.feed-and-people`):

```yaml
  - id: classic.expert-matching
    title: 设计人才市场的项目与专家匹配：召回、排序、评测与公平
    summary: 硬约束做预过滤、混合召回、只对前 k 个重排；用历史成功配对做离线评测再做交错与 A/B；新专家与新项目冷启动；分组差距审计与匹配理由；反馈回路的选择偏差与虚假资料。
    requires: [classic.two-stage]
```

`skeleton/ml-system-design.yaml`, under `id: agents` children (the parent's summary then adds: 评分与人工数据平台):

```yaml
  - id: agents.human-task-platform
    title: 设计一个让人来打标签、打分的任务平台：任务、分配、答案与 schema 版本
    summary: 任务、分配、答案、schema 版本四类记录；租约与幂等提交；分类体系变更时在途任务怎么办；独立判断不被他人答案影响；一致性与可审计的汇总。
  - id: agents.worker-quality-fraud
    title: 设计一个抓作弊的系统：专家众包工人与 AI 评分
    summary: 金标准任务、冗余与一致性、时间与模式特征、多账号关联；AI 评分器本身会被攻击；会衰减的信任分、分级处置、申诉与审计。
    requires: [agents.human-task-platform]
  - id: agents.ai-interview-scoring
    title: 设计一条自动面试与评分流水线：简历、AI 面试官、可信分数
    summary: 专家写的分领域评分标准、有时间与成本预算的面试 agent、多次独立评分加版本记录、每个领域对照金标准校准、分组公平审计、防作弊、人工复核与申诉、转录的保留。
    requires: [agents.worker-quality-fraud, classic.expert-matching]
  - id: agents.enterprise-deployment-scoping
    title: 企业部署场景：先做客户发现，再给方案与第一周计划
    summary: 问数据、约束、成功指标；先说出故障模式；受监管客户的数据与租户隔离；API 的批处理与排队；上线前的评测；第一周砍什么。
```

`skeleton/code-core.yaml`, under `id: algorithms` children:

```yaml
      - id: algorithms.sorting-and-noisy-comparison
        title: 排序理论、计数与带噪比较
        summary: 插入排序为什么是平方、归并的递推、快排最坏情况、比较排序的 n log n 下界、数子序列与排列；每次比较只有 p 的正确率时多数表决、成本与准确率、只在边界附近重复。
```

`skeleton/ai-eng.yaml`, under `id: t11` children:

```yaml
  - id: t11.take-home-pipelines
    title: AI 工程 take-home 题型：路由与多级缓存、限速的供应商调用、去重与聚类、带审批的助手
    summary: 路由加精确与语义两级缓存加供应商回退加追踪，并算吞吐；多供应商数据清洗与去重的三层做法；ARI 与 NMI；带审批门的 bash 助手；每个题先有评测脚本。
    core: false
    requires: [t11.orchestration-pipelines-queue-workflow-engine-as]
```

`skeleton/low-level-design.yaml`, under the `problems.backend-drills` node that unit `x-sched` creates:

```yaml
          - id: problems.backend-drills.token-batcher
            title: 写一个按 token 预算的连续批处理调度器
            summary: 按提示长度加最大新增长度预留；每步生成一个 token，完成即释放；优先级加老化防饿死；分块预填充受每步 token 预算限制；用假模型和注入时钟测试。
```

No other skeleton changes: every other home above is an existing node (`ai-interview:t06.rl-llm-pipeline`, `ai-eng:t02.langchain-llamaindex-api`, `ai-eng:t04.agent-state-memory-session-state-external-store`, `ai-eng:t03.retrieval-evaluation-recall-k-precision-mrr-ndcg`, `ai-eng:t05.benchmark-integrity-contamination-saturation-gam`, `low-level-design:rounds.ai-assisted`, `low-level-design:rounds.progressive-oa`, `low-level-design:rounds.refactoring`, `code-core:round.formats`, `code-core:algorithms.shortest-path`, `llm-inference:serving.batching`, `ai-dev:t07.adoption`; ids checked in the skeleton files on 2026-12-18; `t11.orchestration-pipelines-queue-workflow-engine-as` was seen in a truncated grep line and the writer confirms the exact id before pasting).

## Open facts (the research lacks these; do not guess)

1. No volume, latency or pool-size figure for Mercor's matching, interviewing or fraud systems is in the research; every number in X28a, X39a and X41a is an assumption the writer labels as one.
2. The prompts of the Mercor bank titles ("Design a Project-to-Contractor Matching System", the noisy-comparator problems, "Reason About Coffee-Quality Comparison Probabilities") are premium text the research did not read; the leaves answer the title and the research's summary of the answer, not the problem statement.
3. What LangGraph, the OpenAI Agents SDK, CrewAI and the AI SDK each provide (graph state, persistence, streaming, tracing) is not in the research; X36a point 2 needs their own documentation read first.
4. The "four-fifths" selection-rate rule of thumb for adverse impact in hiring is not in the research or the vault; the writer reads a primary source (US EEOC Uniform Guidelines) before stating it in the X28a fairness card.
5. The about-40%-to-over-80% SWE-bench Verified progression is from `anth-evals` via the research row; the OpenAI audit numbers are written by `x-fleet-tasks` (their open facts say the OpenAI pages were read through a fetch summary).
6. (Resolved in the check: PagedAttention is taught by `under-the-hood:uth-ai-paged-kv-1-blocks`; no line to add.)
7. The ARI and NMI definitions in X31b come from my general knowledge; the writer checks them against the scikit-learn documentation.
8. (Resolved in the check: both cards opened and teach X33a points 7 and 8.)
9. The Snorkel prompt (X41) is paraphrase; no source says how a taxonomy change should be handled, so point 4 of X41a is design reasoning.
10. Keyword-search failure classes (tokenisation, stemming, synonyms) in X28b are general search engineering with no source in the research; the writer reads the Elasticsearch or Lucene analysis documentation.
11. What Modal, Fireworks and Baseten each provide (X33a point 10): the research says provider internals were not researched; read each provider's documentation before writing the one optional card.
12. The drill number D24 (X33b) is this unit's own; the research table ends at D23 and `x-sched` numbers its own new drills, so the two files may both claim D24.
13. The anthropic and perplexity AI-use wording in X30a point 13 comes from `hm_hr_questions.md` (line 442, sources S9 and S15); the writer re-reads it before quoting.

## Writer's notes

Pass 1 (this file). Opened and read every card cited (question and answer, with the head of long answers); counted coverage from the Coverage lines (recount by script below). Searches: `grep -rli` over `vault/domains` and `vault/interviews` in English and Chinese for rollout, trajectory, RLVR, noisy comparator, Chernoff, Hoeffding, insertion sort, merge sort, 2^n, currency, obstacle elimination, semantic cache, ARI, NMI, interleaving, fairness, hiring, memory, LangGraph, LangChain, build versus buy, honeypot, gold questions, forward deployed, discovery, in-memory database, guard clause. Skeleton ids checked in `skeleton/*.yaml`.

Findings worth Chi's or a reviewer's eye:
- `x-sched.md` DR-f says the grid-with-eliminations card is absent; `leetcode:lct-shortest-path-in-a-grid-with-obstacles-elimination` exists (X29c).
- The nodes `low-level-design:rounds.progressive-oa`, `rounds.refactoring`, `rounds.extend-code` have no cards at all (X32a, X32b).
- `ai-interview:aiq-swe-bench` and `ai-literacy:ail-evals-benchmarks-what-a-score-is` carry stale benchmark guidance (X43a); the stale Pro recommendation in three other cards is reported in `x-fleet-tasks` X9b.
- Headlands cards (`hl-cx-quicksort-worst`, `hl-cx-which-case`) are NDA local only and must not be copied into public cards (X29b).

## Check log

Independent check, 2026-12-18.

Method: read `MAP_TASK.md`, the rows X27-X36 and X39-X43 of `agent_questions.md` in full (also sections 5, 6, 7), then re-opened the cards the writer named least sure and searched the vault with English and Chinese synonyms. All 137 backticked ids were tested for a card file or a skeleton node: every card id exists; every non-card id is a node (all checked in `skeleton/*.yaml`, except the NEW ones and `low-level-design:problems.backend-drills`, which `x-sched` creates).

Completeness (research rows against leaves):
- No family, prompt or section of X27-X36, X39-X43 was dropped. Dropped on purpose and owned elsewhere: X32's crawler, profiler and GPU-credit prompts (`x-sched` DR-e and DR-f, drills D20-D22), X37 (`x-fleet-tasks`), X44 (`x-backend`), the rollout-harness exercise of X31 (`x-fleet-tasks` X7, `x-sched` D11). Added as point 8 of X31b so the reader finds the pointer.
- Added follow-up points: X27a 11-12; X43a 7; X30a 12-13; X36a 9; X35a 10; X28a 12-13; X28b 8-9; X29b 8-9; X29a 8-9; X31a 8; X31b 8-9; X33a 10-11; X33b 7; X40a 9; X41a 8-9; X39a 12-13; X42a 10.

The five points the writer was least sure of:
- X30a (six `rounds-ai-assisted-*` cards): re-read in full. They are generic (a CI-flaky-test example), not Cerebras-specific, so marking points 1-8 taught is right. Point 10 downgraded: no card says "write the interface and tests yourself, let the tool fill the body" (the tdd card has the agent write the test); the clause is added to "Write these" with point 13.
- X33a points 7-8: both neighbouring cards opened; they teach streaming with cancel propagation and cold start with headroom and scale-down. Points 7 and 8 upgraded to taught. Point 4 also upgraded: `under-the-hood:uth-ai-paged-kv-1-blocks` teaches PagedAttention by name, so the writer's "name absent" line was wrong and the optional one-line addition is removed.
- X35a point 4: confirmed. `aiq-memory-policy` gives relevance and recency only; importance is absent in every card searched, so the point moves from taught to mentioned. Point 7 note sharpened (wrong memory persistence is named by the failure list; the with-and-without-memory comparison is absent). Procedural memory re-searched: absent.
- X29c point 3: confirmed taught; the grid card exists, its body has the state, the shortcut and the complexity. The contradiction with `x-sched` DR-f stands and is flagged in the leaf (the x-sched writer must fix its leaf).
- X31b points 1 and 3: better covered than stated. Point 1: the step cap is taught by `aie-agent-loop-stop-budget` and `aiq-agentic-rag-stop`, the build-time cycle check by `craft-dependency-graph-cycle-detection-1-kahn-and-the-concrete-cycle`; only the joining sentence is missing. Point 3: the token bucket is taught in four cards, exact and near-duplicate dedup in `aiq-deduplication` and the three `uth-ai-dedup` cards; still absent: client-side per-vendor bucket with bounded async concurrency, the unified-schema validation report, a model verdict only on uncertain pairs. Point 6 (approval gate) upgraded to taught by `aie-hitl-approval-points` and `aie-hitl-plan-scoped-approval`; the third card of the first draft is dropped (two cards, not three). Point 5: ARI, NMI, clustering still absent.

Other coverage changes:
- X43a: the home node's own card `ai-eng:aie-benchmark-integrity` (contamination, saturation, mismatch) was missing from the draft; `aie-eval-sample-size-ci` added for point 6; new point 7 taught. Status changed from "covered after sibling cards" to thin, because the named-benchmark table still needs the sibling facts.
- X27a: point 11 (outcome versus process reward) taught by `aiq-prm-vs-orm`; point 12 (environment versus eval) absent. Note `aiq-verifier-design`, `aiq-grpo-how` live in `ai-interview` t12, not t06; the new cards stay at `t06.rl-llm-pipeline`.
- X30b point 1: `aid-hiring` only states what the interviewer wants; replaced by `aid-spec-first-basics`, `aid-tdd-red-green`, `aid-small-diff-order` as the teaching cards.
- X29a: `ai-eng:aie-comparative-eval-ranking` (Bradley-Terry, Elo, quadratic growth of pairs) and `code-core:cc-transfer-quant-simulate-vs-closed-form` (simulate, standard error, cross-check) found; points 6, 8 and 9 adjusted.
- X29b: stability point added; `uth-cpp-sort-2-stable-nth` defines it; counting and radix sort absent.
- X33c point 4 (gang scheduling) upgraded to taught by `k8s:k8s-gang-scheduling-notes` (draft said absent).
- X36a: durable state as a reason for a framework is taught by `aie-durable-execution-basics`; point 2 narrowed to graph state, streaming and tracing. The bagu card cited is local only.
- X41a, X40a, X39a, X42a: no taught-to-mentioned downgrades needed after reading the cited cards; follow-up points added.
- Homes: all existing nodes exist with these exact ids; NEW parents (`classic`, `agents`, `t11`, `algorithms`) exist; the NEW ids follow each skeleton's style. `problems.backend-drills` is created by `x-sched`: the token-batcher node waits for it. The `t11.orchestration-pipelines-queue-workflow-engine-as` id was confirmed (line 563 of `skeleton/ai-eng.yaml`).
- Facts: this unit is public; no candidate facts present. Company talk: none outside the industries pointers (the Mercor sentences are named examples or pointers to the `industry` unit).
- Weights: kept. X30a at 4 matches rank 8 of the research; X27a and X43a at 3 are generous against ranks 18 and 23 but are cheap, and the research calls X43 a likely follow-up.
