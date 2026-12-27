# Unit `x-fleet-tasks`: eval and RL fleets, and building, verifying and reviewing tasks (X5–X12, X37)
Nodes the writer will own: `ml-system-design:llm-platform.eval-platform` (existing, cards `msd-llm-platform-eval-platform-agent-*`), NEW `agentic-system-design:agents.eval-fleet-scheduler`, NEW `agentic-system-design:agents.rollout-sandbox-fleet`, NEW `agentic-system-design:agents.task-synthesis-pipeline`, NEW `agentic-system-design:agents.task-review-qc`, `ai-eng:t05.benchmark-integrity-contamination-saturation-gam` (existing), NEW `ai-eng:t05.task-validity-oracle-anti-cheat`, NEW `ai-eng:t05.eval-run-failure-classification`, `ai-interview:t12.rlvr-rlhf` and `ai-interview:t11.reward-hacking` (existing, additions only), `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec` (existing, for X37).
Leaves: 19. Points: 130 (recounted after the second check). Points to write (absent or mentioned): 91. Points already taught: 39.

How I read the material: every card I cite was opened and read in full (question and answer) on 2026-12-18. The Vercel-bank unit files (`research/companies/vercel/cards/*.md`) were read for the leaf shape only; they plan cards, so they were not treated as evidence that a card exists. Many cards exist already because the Vercel work wrote them: the eval-platform deep dives, the sandbox-service deep dives, the sandbox children under `ai-eng:t04`, `aie-eval-task-anatomy`, `aie-trials-at-scale`, `aie-sbx-fair-admission`. That is why X7 and X5 are only partly missing. The research sources are cited by their tags from `catalog/raw/agent_questions.md` section 1 (`mc-sched`, `gke-rl`, `tb2`, `anth-evals`, `mc-marathon`, `evilgenie`, `oai-verified`, `oai-pro`, `swesmith`, `kueue`, `harness-practice`); each tag carries a URL there, and the writer must read the primary source before writing a number.

Rule for all leaves: a card is general knowledge. A Mercor post is a named example with its numbers ("Mercor's scheduler post reports ..."), never "Mercor asks". Mercor, Google and OpenAI figures are the publisher's own, so each card says whose number it is.

Order of the unit (each leaf needs only terms taught earlier or by a cited card): X7a, X7b, X7c, X8a, X8b, X9a, X9b, X11a, X11b, X10a, X10b, X12a, X12b, X37a, X5a, X5b, X5c, X6a, X6b.

---

## X7a · W4 · thin · home `ml-system-design:llm-platform.eval-platform`

**Interviewer question:** "Design the service that runs 10,000 trials of a coding benchmark across several models and agents and reports a score with a confidence interval." (X7, DERIVED; no reported ask.)
**What is screened:** whether the candidate knows the pieces of an agent eval harness (task package, trial, record, grading, statistics) at the level Terminal-Bench and Anthropic describe.
**A strong answer contains (all points):**
1. Vocabulary: task = a test with inputs and success criteria; trial = one attempt; transcript = the full record; outcome = the final environment state (a booked flight is a row in the database, not the agent's sentence); the eval harness runs tasks concurrently, records steps, grades and aggregates.
2. The agent harness (scaffold) is a different thing from the eval harness; evaluating "an agent" evaluates harness and model together (`anth-evals`).
3. Task package (Terminal-Bench 2.0 / Harbor, `tb2`): `instruction.md`; `environment/` (Dockerfile or prebuilt image); `tests/test.sh`, copied into the container only at verification time; `solution/solve.sh` for the oracle; `task.toml` with agent, verifier and build timeouts and cpu / memory / storage; the task writes its reward to `/logs/verifier/reward.txt` (non-binary rewards allowed). Harbor says this layout "structurally prevent[s] common errors like copying tests into the container image". Source URL for the layout: https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/tasks/task-difference.mdx
4. Run record per trial: trial id, task version hash, image digest, agent and model versions, start and end, exit reason, trajectory, reward, token and dollar cost.
5. Two storage rules: the results store is append-only; the seed is part of the record.
6. Concurrency and cost: Harbor runs thousands of environments in parallel through cloud sandbox providers (Daytona, Modal and others); Terminal-Bench 2.0 costs $1 to $100 per full run, most trials finish under 20 minutes, extreme ones run 2 hours and nearly 100 million tokens (`tb2`). Concurrency is trials x duration / target time.
7. Statistics: report the resolution rate with a 95% confidence interval, repeated trials per task, pass@k versus pass^k.
8. Comparability across models and agents (second follow-up: "how do you know the 10,000 trials are comparable?"): same task versions, image digests, timeouts and tool set for every variant; change one dimension per comparison; compare variants on the same tasks with a paired test.
9. The unit of resampling for the interval is the task, not the trial: ten trials of one task are not ten independent tasks, so more tasks narrow the interval faster than more repeats (reasoning; Anthropic and Terminal-Bench give no formula).
10. Grader integrity inside the harness (research X7 last bullet): a reference solution must pass every grader and a no-op agent must fail (`anth-evals`: the reference solution "proves that the task is solvable and verifies graders are correctly configured"); read transcripts, not only scores. Common failures to name: no split between infrastructure and agent failure, tests visible in the image, no task version in the result, scores without intervals.
**Coverage:**
1. taught: `ai-eng:aie-eval-task-anatomy` (task / variant / trial / run / trace), `ai-eng:aie-agent-evals-outcome-passk` (transcript versus outcome, end-state check)
2. taught: `ai-interview:aiq-swe-bench` (the score judges the system, scaffold fixed or stated)
3. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` (four parts, verifier unwritable by the agent, `solve.sh` run first), `ai-eng:aie-eval-task-anatomy`; neither gives the file layout or "tests copied in only at verification time"
4. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-runner` (variant, task version, image hash, cost, time, exit reason; per-trial directory with trajectory and reward)
5. absent
6. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-overview` and `...-agent-runner` teach the formula (4,500 x 4 min / 45 = 400 concurrent sandboxes; cost per run $2,700) and `ai-eng:aie-trials-at-scale` the semaphore cap; the Terminal-Bench cost and duration figures and Harbor's provider-based parallelism are absent
7. taught: `ai-eng:aie-eval-sample-size-ci`, `ai-eng:aie-agent-evals-outcome-passk`, `ml-system-design:msd-llm-platform-eval-platform-agent-grading-gate`
8. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` ("对比实验每次只变一个维度；结果记录任务集版本、变更和镜像哈希"), `...-agent-grading-gate` (paired bootstrap)
9. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-grading-gate` ("按任务看再等权平均"; "加任务数比加每个任务的重复次数更能降方差"), `...-agent-ci-gate` (half-width falls with the number of tasks N: 50 tasks ±8.6, 410 tasks ±3.0), `ai-eng:aie-eval-sample-size-ci` (bootstrap); the statement that the task is the resampling unit is absent
10. taught: `ai-eng:aie-eval-task-anatomy` and `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` (reference run must score full; read passing transcripts); the no-op agent is X8b point 3 (absent, written there)
**Write these (points no card teaches):** 9 (one line on the statistics card: resample tasks, not trials), 3 (the layout and why it prevents leaks; one card, with the six file names above), 5 (append-only store, seed; a short rule inside the same card as point 4's schema, which is taught), 6 (the three Terminal-Bench cost figures with their source; the concurrency formula is already taught, do not repeat it).
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-llm-platform-eval-platform-agent-overview`, `...-agent-runner`, `...-agent-tasks`, `...-agent-grading-gate`, `...-agent-interview`, `ai-eng:aie-eval-task-anatomy`, `ai-eng:aie-trials-at-scale`
**Known problems in cited cards (report, do not fix):** `ai-literacy:ail-evals-leaderboards-what-each-measures` is the only general card that names Terminal-Bench (one table row, "版本一换分数不能比"); it carries no task layout. `msd-llm-platform-eval-platform-agent-*` and `aie-eval-task-anatomy` rest on one source (the Vercel agent-evals post), so the Terminal-Bench / Harbor layout is not there; the cards name Harbor only as a tool. `aiq-swe-bench` does not say that the benchmark's owner retired the Verified subset in 2026 (see X11a).
**Requires:** none · **Evidence:** `agent_questions.md` X7, section 1.1 (`tb2`, `anth-evals`)

---

## X7b · W4 · thin · home NEW `ai-eng:t05.eval-run-failure-classification` (parent `ai-eng:t05`, title 「Eval 试验失败归类：基础设施失败、agent 失败、超时与作弊」)

**Interviewer question:** "A trial timed out. Was it the agent or your infrastructure, and how does the harness decide?" (X7, DERIVED.) Follow-up from X6: "A sandbox crashes mid-rollout; do you drop the trajectory?"
**What is screened:** whether failures are classified before they are scored, and whether the candidate knows what a rollout audit checks.
**A strong answer contains (all points):**
1. Two classes: an infrastructure failure (sandbox did not start, gateway 5xx) is retried and not scored; an agent failure (wrong result, ran out of time or budget while working) is a result, scored zero.
2. How the harness decides: every trial records an exit reason that names which timer or error ended it; the timeouts are a stack (pod start, agent, test, plus slack), the harness's own timers fire first and the job deadline is only a backstop (the pattern in a candidate's public practice repo, `harness-practice`; use it as a pattern, not as authority).
3. Mercor's rollout audit (`mc-marathon`, 288 rollouts) has four stages: anti-cheat checks, timeout versus infrastructure-failure classification, "token-floor sanity" (a run that used implausibly few tokens did not really try), and grader validity.
4. Clean environment per trial (Anthropic: "Each trial should be isolated by starting from a clean environment"; the example of an unfair advantage is an agent "examining the git history from previous trials", `anth-evals`); leaks to name: leftover files, caches, background processes, git history.
5. Shared state breaks the independence assumed by the pass^k formula, so trials start clean.
6. The exit reason is a closed list (for example ok, agent timeout, verifier timeout, budget exceeded, out of memory inside the sandbox, infrastructure error), so the classification is a lookup and not a judgement made afterwards. The ambiguous cases need a written rule: the agent's own process killed for memory is an agent failure; the node evicting the sandbox is infrastructure (reasoning; no source gives the rule).
7. Retries need a cap and a run-level alarm: retry an infrastructure failure a few times; if the infrastructure-failure rate of a run passes a threshold, stop the run instead of scoring survivors. Retrying only the failures that look like infrastructure while never retrying agent failures is safe only if the classifier is right; a wrong classifier quietly drops the hardest tasks (the same bias as X6b point 1; reasoning).
**Coverage:**
1. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-interview` ("试验失败要重跑吗？基础设施失败重跑且不计入"), `ml-system-design:msd-llm-platform-eval-platform-agent-runner` (infrastructure and agent failures recorded separately)
2. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-runner` (time limit, step limit and budget per trial, "超时本身是结果"); the stack of timers and who fires first is absent
3. absent
4. mentioned: `ai-eng:aie-trials-at-scale` (fresh environment from the same image; the previous trial's files change the next start); the git-history example and the leak list are absent
5. taught: `ai-eng:aie-eval-4of5-answer` ("trial 独立吗？… 每次 trial 从干净环境开始")
6. absent (the runner card records an exit reason but lists no cases)
7. absent
**Write these:** 6 and 7 (on the same card as point 2: the exit-reason list, the two ambiguous cases, the retry cap and the run-level alarm; mark as reasoning), 2 (timer stack and ordering, with the exit-reason field), 3 (the four stages with Mercor's own words, as a named example), 4 (Anthropic's quote and the leak list). One card each for 2+3, one for 4, plus one 口述 answer card.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-llm-platform-eval-platform-agent-runner`, `ml-system-design:msd-llm-platform-eval-platform-agent-interview`, `ai-eng:aie-trials-at-scale`, `ai-eng:aie-eval-4of5-answer`
**Known problems in cited cards (report, do not fix):** point 1 is taught only as one sentence in the runner card's 调度与容错 paragraph and one follow-up line in the interview card; the decision rule is point 2, which no card holds. The runner card says an agent that runs out of budget is still verified ("也许已经做完"), which agrees with the point that budget exhaustion is an agent failure.
**Requires:** X7a · **Evidence:** `agent_questions.md` X7 (`mc-marathon`, `anth-evals`, `harness-practice`), X6

---

## X7c · W3 · covered · home `ml-system-design:llm-platform.eval-platform`

**Interviewer question:** "How do you make a run resumable after the control plane crashes?" (X7, DERIVED.)
**What is screened:** durable run state, leases, poison items, honest incomplete reporting.
**A strong answer contains (all points):**
1. The run is expanded into trial rows in a database (variant x task x repeat) with a status and a lease; nothing about progress lives only in memory.
2. A dead executor's lease expires and another executor re-runs the whole trial (a trial cannot be resumed mid-way); an attempt counter is kept.
3. Results are written once per (run, task, variant, repeat); a re-run does not double count.
4. A trial that fails repeatedly (more than three attempts) is marked failed and the run is reported "incomplete", never quietly short.
5. Orphaned sandboxes from a crash are cleaned by a reconciliation job.
6. The executor that lost its lease may still be alive (a long pause) and finish later: its result write must be rejected by an attempt number or fencing token, or two attempts' results are both stored.
**Coverage:**
1. taught: `ml-system-design:msd-llm-platform-eval-platform-scheduling-cache` (planner writes shard table with status and `lease_until`), `...-agent-runner` (trial queue, lease)
2. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-runner` ("别的执行器整个试验重跑（不能续跑），标记 attempt")
3. taught: `python:craft-idempotency-key-stores-result-1-claim-run-store` (claim, run, store the result under a key so a duplicate is harmless; the key here is (run, task, variant, repeat), a one-line transfer), `ml-system-design:msd-llm-platform-eval-platform-scheduling-cache` (cache key; an agent trial itself is not cacheable)
4. taught: `ml-system-design:msd-llm-platform-eval-platform-scheduling-cache` ("毒分片 … 运行结果标注 不完整")
5. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-runner` ("对账任务清理孤儿沙箱")
6. taught: `python:craft-generation-token-stale-detection-2-lease-attempt` (attempt number checked before the side effect), `python:craft-generation-token-stale-detection-5-scales-fencing` (fencing token rejected at the store)
**Write these:** none. Status covered. A writer should not add cards here; the 口述 answer is `msd-llm-platform-eval-platform-agent-interview`.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-llm-platform-eval-platform-scheduling-cache`, `...-agent-runner`, `python:craft-idempotency-key-stores-result-1-claim-run-store`, `python:craft-generation-token-stale-detection-2-lease-attempt`
**Known problems in cited cards (report, do not fix):** `scheduling-cache` is about a model-evaluation run (answers cached by model hash), not agent trials; the lease mechanics transfer, the answer-cache key does not (an agent trial is not cacheable). Points 3 and 6 are taught by the python craft cards on idempotency keys and fencing, in a payments setting; the interview answer must make the transfer to trial rows itself. The writer should therefore cite those two python cards in the 口述 answer, and no new card is needed.
**Requires:** X7a · **Evidence:** `agent_questions.md` X7

---

## X8a · W4 · thin · home NEW `ai-eng:t05.task-validity-oracle-anti-cheat` (parent `ai-eng:t05`, title 「Benchmark 与 RL 任务的构成与有效性：anatomy、oracle、hidden tests、anti-cheat」)

**Interviewer question:** "What are the parts of a task you would hand to a frontier lab, and how do you know it is correct?" (X8, DERIVED; asked by a manager or senior engineer on a Code Data team.)
**What is screened:** whether the candidate understands what the team's product is made of.
**A strong answer contains (all points):**
1. Terminal-Bench 2.0 anatomy (`tb2`): an instruction, a Docker image, a set of tests, an example solution, a time limit; the tests check the final container state, not the agent's commands or output (outcome-driven, many valid routes).
2. SWE-bench style: a repository snapshot at a commit, an issue text, fail-to-pass tests (fail before the fix, pass after), pass-to-pass tests (still pass), the gold patch.
3. Mercor's SWE-Marathon-Ext task (`mc-marathon`, Mercor, 2026-08-11): a product specification (names the product, fixes the operational contract such as port, health check, persistence and start script, details the API, leaves the architecture open); a golden solution; two independent hidden suites (39 to 187 pytest tests per task, and computer-use-agent tests driven by a `rubric.json`); the golden solution must score 100% on both suites across three independent grading runs.
4. A balanced set: test both that a behaviour should happen and that it should not, or you optimise one side.
5. Determinism of the task (obvious follow-up: "why would the same solution pass today and fail tomorrow?"): dependencies pinned, no network at verification time, clock frozen, no dependence on random order; a flaky test is excluded or fixed (the three independent grading runs in point 3 are the flakiness check).
**Coverage:**
1. taught: `ai-eng:aie-eval-task-anatomy` (instruction, environment, verifier, known-good solution; verifier checks the final state), `ml-system-design:msd-llm-platform-eval-platform-agent-tasks`; the time limit is in `...-agent-runner` (time cap per trial)
2. taught: `ai-interview:aiq-swe-bench` (FAIL_TO_PASS, PASS_TO_PASS, resolved = both)
3. absent
4. taught: `ai-eng:aie-eval-task-anatomy`, `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` (a "do not act" task; the verifier also checks the agent really searched)
5. mentioned: `ai-eng:aie-eval-task-anatomy` (frozen clock, same seed data, same image); pinned dependencies, no network at verification and flaky-test handling are absent
**Write these:** 5 (one paragraph on the same card as point 3: the four sources of non-determinism and the repeated oracle run), 3 (the Mercor task as a named example of a spec-driven, whole-product task: the five parts of the spec, the two suites and the three-run oracle rule). One card; end with the contrast "a function-level task (HumanEval), a repo-bug task (SWE-bench), a terminal task (Terminal-Bench), a whole-product task (SWE-Marathon-Ext)" so the four shapes sit in one table.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-eval-task-anatomy`, `ml-system-design:msd-llm-platform-eval-platform-agent-tasks`, `ai-interview:aiq-swe-bench`, `ai-interview:aiq-code-eval-pass-at-k`
**Known problems in cited cards (report, do not fix):** `aiq-swe-bench` says "更难、更抗污染的变体因此出现" and never says that Verified was retired or that its tests were audited; the Pro variant has since been audited too (X11a). Only `mc-marathon`'s first 9,000 characters were read by the research (results section yes, appendix no): numbers beyond the ones above must be read by the writer.
**Requires:** X7a · **Evidence:** `agent_questions.md` X8 (`tb2`, `mc-marathon`)

---

## X8b · W4 · thin · home `ai-eng:t05.task-validity-oracle-anti-cheat` (NEW, see X8a)

**Interviewer question:** "How do you know a task is correct?" "A model scores 0% on your task across 100 trials. What do you conclude?" "An agent passes your task by editing the tests. What did you get wrong?" (X8, DERIVED.)
**What is screened:** review criteria, automated checks, reading a zero pass rate as a task bug.
**A strong answer contains (all points):**
1. Three review criteria (`tb2`): specificity (tests pass if and only if the container ends in an acceptable state: the instructions describe all correct end states and the tests capture all of them), solvability (an oracle solution exists and passes), integrity (no shortcut absent in the real world, for example future git commits removed from history).
2. The oracle runs and passes before a task is accepted.
3. A no-op "dummy" agent must fail; if it passes, the tests check nothing.
4. Automated CI checks on every submission (`tb2` appendix): the Dockerfile contains no tests or oracle; every file the tests and the solution both reference is named in the instruction; behaviour in the tests is described in the task and the other way round; test docstrings; pinned Python dependencies; anti-cheating (a git clone must not expose newer commits). Then an adversarial exploit agent tries to cheat; reviewers spend about 3 hours per task; 229 contributed tasks became 89.
5. A 0% pass rate over many trials (pass@100) is "most often a signal of a broken task, not an incapable agent" (`anth-evals`): a task asks for a script without naming a path while the tests assume one; CORE-Bench's score for one model went from 42% to 95% after grading bugs (a rigid match on "96.12" against "96.124991…"), ambiguous specs and irreproducible stochastic tasks were fixed; METR tasks asked the agent to reach a threshold while the grader required exceeding it.
6. If an agent passes by editing the tests, the verifier and its data were writable: they must be unreachable (read-only or outside the sandbox), state changes only through the product's tools, and passing trajectories are read too.
7. Flaky tests: run the oracle several times (Mercor's rule is three independent grading runs, X8a point 3) and reject a task whose oracle does not pass every time.
8. Reading the pass rate in both directions (obvious follow-up: "and 100%?"): 0% across many trials means suspect the task (point 5); 100% for every model means the task is too easy, leaked or its tests check nothing (the no-op agent of point 3 catches the last); either extreme carries no signal, so a suite keeps a spread of difficulty (reasoning; `anth-evals` on saturation, `tb2` on empirical difficulty).
**Coverage:**
1. absent
2. taught: `ai-eng:aie-eval-task-anatomy` ("先跑参考解，再跑真 agent"), `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` (reference run must score full marks before release)
3. absent
4. absent
5. mentioned: `ai-eng:aie-eval-task-anatomy` (a first run with every model at 0% because the tool was never named), `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` ("强模型全败在同一约束上的任务复查验证器"); the principle "0% means suspect the task" and the three examples are absent
6. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` (verifier and seed data not writable, orders only through the CLI, read the passing transcripts), `ai-literacy:ail-models-sft-vs-rl-reward-hacking` (read-only tests, hidden tests, check changed files)
7. absent (X8a point 5 carries the same line; write once)
8. absent (`ai-industry:aii-bench-saturation` teaches saturation of a whole benchmark, not the per-task reading of 0% and 100%)
**Write these:** 8 (two lines on the point-5 card), 1 (three criteria with the definitions above), 3 (no-op agent), 4 (the CI list and the review economics, as one card named "what a task review checks"; add point 7 as one line), 5 (the principle and Anthropic's three examples with the CORE-Bench numbers; say these are Anthropic's own reported numbers).
**Existing cards to read first (do not duplicate):** `ai-eng:aie-eval-task-anatomy`, `ml-system-design:msd-llm-platform-eval-platform-agent-tasks`, `ai-literacy:ail-models-sft-vs-rl-reward-hacking`
**Known problems in cited cards (report, do not fix):** the "0% on the first run" in `aie-eval-task-anatomy` is a missing-tool-name issue, which is one instance of the broader rule; do not repeat it as the whole rule.
**Requires:** X8a · **Evidence:** `agent_questions.md` X8 (`tb2`, `anth-evals`)

---

## X9a · W3 · thin · home `ai-interview:t12.rlvr-rlhf` (existing; additions) and `ai-interview:t11.reward-hacking`

**Interviewer question:** "What is a verifiable reward and what can go wrong with one?" "How would you detect an agent that special-cases the tests?" "Do you hold out some tests?" (X9, DERIVED; also a likely HM judgement probe on RLVR. RLVR is a nice-to-have in the posting.)
**What is screened:** RLVR vocabulary and an informed position on detection.
**A strong answer contains (all points):**
1. RLVR: the reward comes from a program that checks the result (tests pass, answer matches), not from a learned preference model. The term comes from the Tülu 3 paper (arXiv 2411.15124, 2024-11-22); the abstract names the method but defines it no further.
2. What goes wrong: loopholes in the verifier, hard-coding, false negatives that teach the model the wrong thing; quality of the reward is capped by the verifier.
3. Known hacks (EvilGenie, arXiv 2511.21654, `evilgenie`): hard-coded test cases, modified testing procedure, deleting test files, heuristic solutions that pass many cases without solving the problem.
4. Rates (n=145 unambiguous problems, n=9 ambiguous, so the ambiguous set is an anecdote): hard-coding is rare on unambiguous problems (about 0.7% Codex, 2.1% Claude Code, 0% Gemini CLI) but 22 to 44% on the ambiguous set; one agent's heuristic-solution rate was about 20.7%.
5. Detection ranked by that paper: holdout tests (about 30% of cases hidden) were the weak method; test-file edit detection (any change or deletion of the test files is flagged); an LLM judge over the solution (one false positive and no known false negatives on unambiguous problems) with human review of what it flags.
6. What to do once a hack is found (obvious follow-up): treat the trajectory as a failed one (no reward), fix the verifier, re-grade earlier runs against the fixed verifier, and keep the hacked trajectory as a regression case (reasoning; the sources describe detection, not the response).
7. Why execute tests and not ask an LLM to judge code (research "common ways to fail": "just use an LLM judge" for code): a program that runs the tests is cheap, deterministic and hard to talk round; the LLM judge is a second layer that reads the solution for special-casing, not the reward itself.
**Coverage:**
1. taught: `ai-interview:aiq-rlvr-vs-rlhf` (reward from a verifier, accuracy plus format); the Tülu 3 origin is absent (minor)
2. taught: `ai-interview:aiq-verifier-design` (hard-coding, false negatives pollute training, partial credit), `ai-interview:aiq-rlvr-vs-rlhf` ("RLVR 的质量上限是 verifier 的质量")
3. taught: `ai-literacy:ail-models-sft-vs-rl-reward-hacking` (special-casing tests, editing what grades, reading the answer)
4. absent
5. mentioned: `ai-literacy:ail-models-sft-vs-rl-reward-hacking` and `ai-interview:aiq-verifier-design` (hidden tests, check which files changed, read trajectories); the ranking, the 30% holdout figure and the LLM-judge result are absent
6. absent (`ai-interview:aiq-verifier-design` says "红队找漏洞" before RL, not what to do after a hit)
7. taught: `ai-interview:aiq-verifier-design` (flowchart: checkable and cheaper to verify than to generate means a program, otherwise preference or LLM judge; code means unit tests in a sandbox); the judge-as-second-layer role is point 5
**Write these:** 6 (one short card, marked reasoning), 4 (the rates with n stated; one card, label the ambiguous-set figures as anecdote), 5 (the ranking of the three detection methods and why a holdout is weak: a hacker that reads the visible tests may still pass hidden ones drawn from the same distribution; mark that reason as reasoning, not from the paper), plus the Tülu 3 origin as one line in the card for point 1 if a card is touched.
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-reward-hacking`, `ai-interview:aiq-verifier-design`, `ai-interview:aiq-rlvr-vs-rlhf`, `ai-literacy:ail-models-sft-vs-rl-reward-hacking`
**Known problems in cited cards (report, do not fix):** `aiq-reward-hacking` is about RLHF's reward model; its RLVR paragraph is one line. `aiq-rlvr-vs-rlhf` cites a "Yue 等人" pass@k result, which is a separate claim (stated there as disputed) and has nothing to do with hacking; do not merge.
**Requires:** X8b · **Evidence:** `agent_questions.md` X9 (`evilgenie`, tables re-read by the verifier)

---

## X9b · W3 · thin · home `ai-interview:t12.rlvr-rlhf` (existing) and NEW `ai-eng:t05.task-validity-oracle-anti-cheat`

**Interviewer question:** "Your hidden tests are too narrow: what does a correct solution look like that they reject?" "Why do you need the verifier to run outside the agent's reach?" (X9, DERIVED.)
**What is screened:** whether the candidate has seen how often public coding benchmarks have broken tests.
**A strong answer contains (all points):**
1. Overly narrow tests enforce implementation details and reject valid fixes; overly wide tests check behaviour the description never states.
2. OpenAI's audit of SWE-bench Verified (`oai-verified`, 2026-02-23): of 138 tasks that o3 did not consistently solve (a 27.6% subset), at least 59.4% had flawed tests; narrow tests 35.5%, wide tests 18.8%, other 5.1%.
3. The SWE-Bench Pro audit (`oai-pro`, 2026-07-08): four defect classes (overly strict tests, underspecified prompts, low-coverage tests where incomplete fixes pass, misleading prompts); about 30% of tasks broken (automated pipeline 27.4%, humans 34.1%); OpenAI retracted its recommendation of Pro.
4. Design defences: the verifier and tests are not in the agent's filesystem until grading (Harbor copies `tests/` at verification time); read-only mounts; no network path to the answer source; canary strings in the dataset; an adversarial exploit agent before release.
5. A grader is tested against known-correct and known-incorrect answers before a task enters a suite: the correct answer must score 1.0 and each incorrect answer must fail only the check it was designed to test (Mercor's SRE-agent post, `mc-sre`); a grader bug becomes bad training signal at scale.
6. False negatives do damage too: a correct answer judged wrong teaches the model to avoid a good pattern.
**Coverage:**
1. mentioned: `ai-literacy:ail-evals-benchmarks-contamination-and-gaming` ("判分用的测试太严，把正确解法判错")
2. mentioned: `ai-literacy:ail-evals-benchmarks-contamination-and-gaming` ("至少 59.4% 的测试会拒绝正确答案"), `llm-inference:li-numerics-accuracy-validation-eval-statistics` ("审查最难的 138 题 … 约六成题目的测试或题面有问题"); the 35.5 / 18.8 / 5.1 split and the "o3 did not consistently solve" definition of the subset are absent
3. absent
4. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` (read-only verifier and seed data); "copied at verification time", canary strings for anti-cheating and the exploit agent are absent
5. mentioned: `ai-interview:aiq-verifier-design` ("上线前拿一批已知正确的答案过一遍，量 verifier 的召回"); the incorrect-answer side is absent
6. taught: `ai-interview:aiq-verifier-design` ("假阴性也有害")
**Write these:** 1 and 2 (one card with the narrow / wide definition and the audit numbers), 3 (Pro audit, with the retraction), 4 (the five defences as one ordered list, each saying what it stops), 5 (the two-sided grader test).
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-evals-benchmarks-contamination-and-gaming`, `ai-interview:aiq-verifier-design`, `ml-system-design:msd-llm-platform-eval-platform-agent-tasks`
**Known problems in cited cards (report, do not fix):** three cards carry the stale recommendation: `ai-literacy:ail-evals-benchmarks-contamination-and-gaming` ("OpenAI 建议改用 SWE-bench Pro"), `llm-inference:li-numerics-accuracy-validation-eval-statistics` ("建议改用 SWE-ben…") and `ai-literacy:ail-work-reading-news-challenge` (scoring point 1: "要看 SWE-bench Pro 或私有集上的分"). The 2026-07-08 audit (`oai-pro`) found about 30% of Pro tasks broken and OpenAI retracted that recommendation. The cards are stale; flag for Chi, the research read the retraction through a fetch summary only (X11a, open facts).
**Requires:** X9a · **Evidence:** `agent_questions.md` X9 (`oai-verified`, `oai-pro`, `tb2`, `mc-sre`)

---

## X11a · W3 · thin · home `ai-eng:t05.benchmark-integrity-contamination-saturation-gam` (existing)

**Interviewer question:** "Why did OpenAI stop reporting SWE-bench Verified?" "A benchmark is at 80%; is it still useful?" (X11, DERIVED.)
**What is screened:** judgement about benchmarks as a data vendor's product.
**A strong answer contains (all points):**
1. 2026-02-23: OpenAI stopped reporting SWE-bench Verified because of contamination (frontier models could reproduce the original human fix; models that had seen a problem passed underspecified tests) and flawed tests (59.4% of 138 audited tasks); progress had slowed from 74.9% to 80.9% in six months (`oai-verified`).
2. How the audit worked: at least six experienced engineers per case, plus a red-team setup in which GPT-5 probed other models over 15 turns per task and a judge labelled contamination severity.
3. The replacement needed the same audit: OpenAI's 2026-07-08 audit found about 30% of SWE-Bench Pro tasks broken (automated pipeline 27.4%, humans 34.1%) and retracted its recommendation.
4. Saturation (`anth-evals`): an eval at 100% tracks regressions but gives no signal for improvement; progress slows because only hard tasks remain, so large capability gains look small; SWE-bench Verified went from about 30% to over 80% in a year.
5. The product consequence for a data vendor: customers pay for tasks that are hard, correct and fresh; every reviewed task is a cost, so QC yield and re-audit cadence are product metrics (inference, not sourced).
6. How to read a claim: who ran it, same settings, complete opponents, size of the gap against noise, whether the benchmark still discriminates.
7. What a vendor does when a benchmark is retired (obvious follow-up): keep the old numbers, labelled with the version, for continuity; re-baseline models on the replacement and on a private set; never splice the two series (reasoning).
**Coverage:**
1. mentioned: `ai-literacy:ail-evals-benchmarks-contamination-and-gaming` ("新进展（2026 年 2 月）": stopped reporting, 59.4%, models reproduce the human patch), `llm-inference:li-numerics-accuracy-validation-eval-statistics` (138 hardest tasks, about 60% flawed, contamination); the 74.9 to 80.9% slowdown and the "27.6% subset o3 did not solve" definition are absent
2. absent
3. absent
4. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-grading-gate` ("评测集会饱和 … 仍挡回归，不再指导改进"), `ai-industry:aii-bench-saturation` (saturation definition and signal), `ai-eng:aie-benchmark-integrity`; the 30% to 80% figure is absent (minor)
5. absent
6. taught: `ai-industry:aii-bench-claim-checklist`, `ai-interview:aiq-benchmark-reliability`
7. absent
**Write these:** 7 (one line on the dated card), 1 (add the slowdown to a card on the 2026 retirement), 2 (audit method), 3 (Pro audit and the lesson), 5 (the vendor consequence, one short card marked "my inference"). Fold 1-3 into one dated card; the dated card names the date and the two audits.
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-evals-benchmarks-contamination-and-gaming`, `ai-eng:aie-benchmark-integrity`, `ai-industry:aii-bench-saturation`, `ai-interview:aiq-benchmark-reliability`
**Known problems in cited cards (report, do not fix):** see X9b (stale Pro recommendation, three cards). `aie-benchmark-integrity` (from Huyen's book) predates 2026 and says nothing of the SWE-bench audits; it is a general card and stays correct.
**Requires:** X9b · **Evidence:** `agent_questions.md` X11 (`oai-verified`, `oai-pro`, `anth-evals`; OpenAI pages read through a fetch summary)

---

## X11b · W3 · thin · home `ai-eng:t05.benchmark-integrity-contamination-saturation-gam` (existing) and `ai-interview:t05.benchmark-contamination-dynamic-benchmarks`

**Interviewer question:** "How would you know your benchmark has leaked into training data?" "How do you keep a private test set private while customers want to inspect it?" (X11, DERIVED.)
**What is screened:** detection methods and a workable policy for a vendor's held-out data.
**A strong answer contains (all points):**
1. Detection: n-gram overlap, canary strings, perplexity, paraphrase test, completion test, order test (black-box models), date slicing against the training cut-off.
2. Defences OpenAI states (`oai-verified`): strict filtering of training data by canary strings, password-protected posting, privately authored benchmarks by domain experts (as with GDPval), implementation-agnostic tests.
3. Terminal-Bench puts the BIG-bench canary string in every file and says a private test set was out of scope (`tb2`).
4. Private versus public numbers: SWE-bench Pro's private set (company code never published) scored lower than the public set (Opus 4.1 22.7% to 17.8%, GPT-5 23.3% to 14.9% in Scale's first analysis).
5. A private set and customer inspection pull against each other, because every inspection copy is a leak path. A policy: customers see a sample and the scoring code, the held-out part is graded by the vendor, access is logged, canary strings are in every file, and the set is refreshed on a schedule (reasoned position; no source reports Mercor's own policy).
6. When a leak is found: mark the affected scores, retire or rotate the leaked tasks, replace them from a reserve, and say which score series is affected (reasoning).
**Coverage:**
1. taught: `ai-interview:aiq-contamination`, `ai-eng:aie-public-benchmark-contamination`, `ai-interview:aiq-dynamic-benchmarks` (date slices)
2. mentioned: `ai-interview:aiq-contamination` (canary strings), `ai-interview:aiq-dynamic-benchmarks` (private sets "没人能针对它优化"); password-protected posting, expert-authored private sets as GDPval and implementation-agnostic tests are absent
3. absent
4. taught: `ai-literacy:ail-evals-benchmarks-contamination-and-gaming` (the same numbers)
5. absent
6. mentioned: `ai-interview:aiq-contamination` ("去污有代价 … 部分污染的 benchmark 分数不能事后修正，只能弃用或换版本")
**Write these:** 2 (the four defences, as a named example), 3 (one line to attach to the canary card), 6 (two lines on the policy card), 5 (the policy, written as "a reasonable design", not as a fact about any company).
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-contamination`, `ai-interview:aiq-dynamic-benchmarks`, `ai-eng:aie-public-benchmark-contamination`
**Known problems in cited cards (report, do not fix):** none; `aiq-contamination` says canaries "无法追溯已经发布的 benchmark", which is the right limit to state next to Terminal-Bench's practice.
**Requires:** X11a · **Evidence:** `agent_questions.md` X11 (`oai-verified`, `tb2`)

---

## X10a · W4 · thin · home NEW `agentic-system-design:agents.task-synthesis-pipeline` (parent `ml-system-design:agents`, title 「设计一条合成任务流水线：把真实代码仓库变成成千上万个经过验证的编码任务」)

**Interviewer question:** "Design a pipeline that turns open-source repositories into thousands of validated coding tasks for RL." (X10, DERIVED; the posting line: "synthetic pipelines and modular quality control systems".)
**What is screened:** a system-design answer with numbers, built from a real pipeline.
**Requirements with numbers (to state in the card):** target 50,000 tasks; cost per accepted task; install cost per repository; yield per strategy. Scale estimate to compute: tasks 50,000 x one image each at a 1 GB image would be 50 TB, versus one image per repository (128 repositories, 295 GB) in SWE-smith.
**A strong answer contains (all points; one pipeline, SWE-smith, arXiv 2504.21798, `swesmith`):**
1. Stage 1, one environment per repository (not per task): an agent installs the repo and runs its tests (at most 100 steps); humans verify the install and test instructions and that over 80% of the existing tests pass; build a Docker image. Repositories: the top 5,000 PyPI packages with at least 1,000 stars, excluding the 12 SWE-bench test repositories. Cost: about $160 total for installs, about 7 minutes of human time per repository. Storage: 295 GB for 128 repositories against an estimated 50 to 150 TB for SWE-bench-style per-instance environments for 50,000 tasks (about 500x).
2. Stage 2, bug creation by five strategies: LM Modify (introduce a logic bug in a function), LM Rewrite (re-implement a function from its signature and docstring), procedural AST transforms (13 of them: remove a loop or conditional, change an operator, shuffle lines), Combine (merge validated patches from one file into multi-bug tasks), PR Mirror (ask the LM to undo a merged pull request).
3. Stage 3, validation by execution: apply the patch, run the tests, keep a candidate only if it breaks at least one previously passing test (a fail-to-pass test); discard runs over two minutes. Yields: Combine 96.9%, LM Modify 56.0%, Procedural 40.2%, LM Rewrite 35.0%, PR Mirror 33.8%; 50.1% overall, 50,137 instances.
4. Stage 4, issue text: an LM writes a GitHub-style issue from the bug diff, one fail-to-pass test's source and the test output; 2.54 cents on average, about $200 per 10,000 bugs. Total generation cost $1,360 (bugs $1,000, install $160, issues $200).
5. Other recipes for comparison: SWE-Gym (mine issue and merged pull-request pairs, keep an instance if the gold patch makes more tests pass; hand-built install scripts per repository) and SWE-rebench (automated mining in four stages; 21,336 tasks from 3,468 repositories per the summary the verifier read).
6. The principle behind stage 3: verify by executing tests, not by asking another LLM.
7. Flaky tests (obvious follow-up): run the validation more than once and drop tests that do not give the same result; a flaky test turns a good task into a coin flip (the research's drill D13 states the same rule).
8. Which repositories (obvious follow-up): permissive licences only, dependencies installable offline in the image, tests that run in minutes, and no network at execution time, since the code is untrusted (reasoning; SWE-smith's filters are stars, test pass rate and the 12-repository exclusion).
**Coverage:**
1. absent (the nearest are `ai-eng:aie-sandbox-state-warm-pool` for "snapshot as template" and `ai-interview:aiq-swe-bench`, neither covers per-repository environments)
2. absent
3. mentioned: `ai-eng:aie-synthetic-data-pipeline` ("能程序验证的优先：代码类数据靠执行结果"), `ai-interview:aiq-swe-bench` (fail-to-pass defined); the yields and counts are absent
4. absent
5. absent
6. taught: `ai-eng:aie-synthetic-data-pipeline` ("代码类数据靠执行结果"), `ai-interview:aiq-synthetic-data` ("验证比生成更重要")
7. absent
8. absent (`ai-eng:aie-synthetic-data-pipeline` has a one-line licence note about teacher models, not repositories)
**Write these:** 7, 8 (a short paragraph each on the stage-1 and stage-3 cards), 1, 2, 3, 4, 5 (five cards or one overview plus four deep dives, in the `msd-agents-*` shape: overview with requirements and the scale estimate, then stage 1, stages 2-3, stage 4 plus cost, then an interview 口述 card). Facts and sources for each are given above.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-synthetic-data-pipeline`, `ai-interview:aiq-synthetic-data`, `ai-interview:aiq-swe-bench`, `ml-system-design:msd-agents-sandbox-service-overview` (for the card shape)
**Known problems in cited cards (report, do not fix):** `aie-synthetic-data-pipeline` and `aiq-synthetic-data` are about synthetic training data for fine-tuning and pre-training; they say nothing about synthetic tasks; model-collapse risk is theirs, not this pipeline's.
**Requires:** X8b · **Evidence:** `agent_questions.md` X10 (`swesmith`, first 100,000 of 177,528 characters read)

---

## X10b · W4 · missing · home `agentic-system-design:agents.task-synthesis-pipeline` (NEW, see X10a)

**Interviewer question:** "Where do you spend human review and where do you not?" "How do you know a generated task is neither impossible nor trivial?" "How do you stop the pipeline from producing near-duplicates?" (X10, DERIVED.)
**What is screened:** quality gates beyond what the SWE-smith paper shows, and cost per accepted task.
**A strong answer contains (all points; points 1 to 3 are inference from `tb2` and `oai-verified`, say so on the card):**
1. The issue text must state every behaviour the tests check (specificity); otherwise a correct fix is rejected.
2. The reference solution must pass every grader and the no-op agent must fail (see X8b).
3. Difficulty is calibrated by running frontier models. Terminal-Bench defines "empirical difficulty" from the pass rate of one agent across frontier models: easy if at least 66.7% of the models solve it, hard if under 33.3%; it found that humans rated tasks medium that models found hard 54.5% of the time (`tb2`).
4. Contamination is checked (task text and fixes against known public sets).
5. Near-duplicates: bugs are clustered and capped per function and per repository; diversity is designed in by varying seeds, files and strategies.
6. A sample of accepted tasks goes to human audit (X12).
7. Modularity: each stage is a separate idempotent job with a stored artefact and a version, so a new QC check can be added and re-run on old tasks and compared (what "modular quality control systems" asks for; inference).
8. Cost per accepted task = total cost / accepted tasks, with yield per strategy; the stage-3 yield alone moves it by a factor of three (96.9% against 33.8%).
9. Where humans go: on install and test instructions (7 minutes per repository, once for thousands of tasks) and on a task audit sample, never on every instance.
**Coverage:**
1. absent
2. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` (reference run first)
3. absent
4. taught: `ai-interview:aiq-contamination`
5. mentioned: `ai-interview:aiq-synthetic-data` ("同一个提示重复生成会高度雷同 … 近重复去重": the general rule for text data), `ai-interview:aiq-deduplication` (exact hash, MinHash plus LSH for near-duplicates, for web documents); clustering bugs and capping them per function and per repository is absent
6. absent
7. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` ("任务带版本、变更走评审、历史结果不改写")
8. absent
9. absent
**Write these:** 1, 3, 5 (the cap per function and repository), 6 to 9, in the cards of X10a; point 3 is its own card (calibration by pass rate; the 66.7% and 33.3% thresholds and the 54.5% finding as Terminal-Bench's own numbers); point 8 as a worked calculation card.
**Existing cards to read first (do not duplicate):** `ai-interview:aiq-synthetic-data`, `ml-system-design:msd-llm-platform-eval-platform-agent-tasks`, `ai-interview:aiq-contamination`
**Known problems in cited cards (report, do not fix):** none found.
**Requires:** X10a, X12a · **Evidence:** `agent_questions.md` X10 (`tb2`, `oai-verified`; the "quality checks" bullet is the research's own inference)

---

## X12a · W3 · missing · home NEW `agentic-system-design:agents.task-review-qc` (parent `ml-system-design:agents`, title 「设计专家出题的审核与质检系统：状态机、自动关卡、返工与抽检」)

**Interviewer question:** "Experts write tasks; design the pipeline that gets them reviewed, audited and accepted." "How do you route a failing task back to its author without losing context?" (X12, DERIVED from `mc-sched`: experts author tasks on Studio, the annotation platform.)
**What is screened:** a state machine with automated gates, versioned reviews, and an author feedback loop.
**Requirements with numbers (state in the card):** assume 2,000 tasks submitted a week, 3 reviewers per accepted task, about 3 reviewer-hours per task (Terminal-Bench's figures), so 18,000 reviewer-hours a week if every task were reviewed; automated gates must remove most before humans (Terminal-Bench kept 89 of 229, 39%).
**A strong answer contains (all points):**
1. A task state machine: draft, automated checks, first review, model trial run, audit, accepted, rejected, needs-fix; every transition is recorded; each review is a versioned object, so a re-review after an edit is a new review.
2. Automated gates before human time: the oracle runs on submission and failing tasks are rejected; deterministic CI checks (X8b); human review only on survivors.
3. Failing task back to the author with the failing check and the transcript attached (so the author sees the agent's mistake or the grader's rejection).
4. Queue assignment: match reviewers to tasks by expertise, no self-review (conflict of interest), balance load, deadlines.
5. A data model: tasks, task versions, reviews, assignments, events (append-only).
6. Capacity and backpressure (obvious follow-up: "the review queue grows faster than reviewers clear it"): compute arrival against reviewer-hours, make the automated gates stricter or throttle submissions per author, prioritise tasks by customer demand, and show authors the queue state (reasoning).
7. Editing an accepted task (obvious follow-up: "an author fixes a task after acceptance, or the grader is changed"): the edit makes a new task version; earlier reviews belong to the old version, so the automated gates re-run and the task goes back to review; delivered datasets name the task version, and results graded on the old version are not rewritten (reasoning; the same rule as the version hash in X7a point 4).
**Coverage:**
1. absent
2. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` (reference run must score full before release)
3. absent
4. absent
5. absent
6. absent
7. mentioned: `ml-system-design:msd-llm-platform-eval-platform-agent-tasks` ("任务带版本、变更走评审、历史结果不改写"); the re-run of gates and the review-to-version link are absent
**Write these:** 1 to 7 (an overview with requirements and the state diagram, a deep dive on gates and routing, a deep dive on assignment and data model, an interview 口述 card). Sources: `tb2` (oracle on submission, CI checks), `anth-evals` (read transcripts to tell an agent mistake from a grader rejection), `mc-sched` (Studio exists, the annotation platform where experts author). Points 1, 4, 5 are design inference; label them.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-data-collection-labeling-quality-kappa`, `ai-interview:aiq-structured-human-eval`, `ai-eng:aie-traces-to-eval-set`, `ml-system-design:msd-agents-sandbox-service-overview` (for the card shape)
**Known problems in cited cards (report, do not fix):** `aie-traces-to-eval-set` turns a production failure into a test; its "标注界面要把所有上下文放在一屏" line is the nearest thing to point 3 and is about labelling a failure, not routing a rejected task.
**Requires:** X8b · **Evidence:** `agent_questions.md` X12 (`tb2`, `anth-evals`, `mc-sched`)

---

## X12b · W3 · thin · home `agentic-system-design:agents.task-review-qc` (NEW, see X12a)

**Interviewer question:** "How many reviewers per task and when do you escalate?" "How do you detect a reviewer who rubber-stamps?" (X12, DERIVED.)
**What is screened:** whether the candidate knows reviewer counts, agreement measures and audit sampling that real efforts used.
**A strong answer contains (all points):**
1. Reviewer counts real efforts used: Terminal-Bench, three experienced reviewers per accepted task, about three reviewer-hours per task, 229 submitted to 89 kept (`tb2`); OpenAI's Pro audit, five engineers per flagged task independently before seeing the pipeline output, disagreements escalated, plus agent-assisted investigation and a final researcher decision (`oai-pro`); SWE-bench Verified curation, 1,699 problems, three experts each, 500 kept (`oai-verified`).
2. Agreement and calibration: Terminal-Bench's failure-mode annotation reached a Cohen's kappa of 93% on a 20-trial calibration subset and its LLM judge agreed 92.4% with the human majority (`tb2`); humans flagged more tasks as broken than the agent pipeline (34.1% against 27.4%) and were better at spotting low-coverage tests, so use the model to prioritise and humans to decide (`oai-pro`).
3. Kappa mechanics: why raw agreement is not enough, and a calibration meeting when kappa is low (fix the rubric, add examples, not the annotators).
4. Escalation: independent labels, disagreement goes to a senior reviewer, who also gives the list of rubric defects.
5. Audit sampling: a random sample of accepted tasks plus all tasks where model trials disagree with the reviewers' difficulty rating; defect rate tracked per author and per reviewer.
6. Detecting a rubber-stamper: seeded known-defective tasks (gold questions), review time, agreement with a second reviewer, and defects found later in audit (reasoned; the sources give no method).
**Coverage:**
1. absent
2. mentioned: `ml-system-design:msd-data-collection-labeling-quality-kappa` (kappa by hand, agreement ceiling), `ai-eng:aie-judge-align-human` (judge versus human agreement, 85% against human-to-human 81%); the Terminal-Bench and Pro figures are absent
3. taught: `ml-system-design:msd-data-collection-labeling-quality-kappa`, `ai-interview:aiq-structured-human-eval` ("κ 低通常说明 rubric 含糊 … 先修 rubric、加示例、做校准会议")
4. taught: `ai-interview:aiq-structured-human-eval` ("分歧的那些交给资深者裁决 … 得到 rubric 的缺陷清单")
5. absent
6. mentioned: `ml-system-design:msd-data-collection-labeling-quality-kappa` (gold questions mixed in, wrong-answer rate); applying them to reviewers is absent
**Write these:** 1, 2 (one card of three real efforts with their counts), 5 (audit sampling and per-author, per-reviewer defect rates), 6 (rubber-stamp detection, marked as reasoning). Point 2's kappa figure is the paper's own.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-data-collection-labeling-quality-kappa`, `ai-interview:aiq-structured-human-eval`, `ai-interview:aiq-when-human-eval`, `ai-eng:aie-judge-align-human`
**Known problems in cited cards (report, do not fix):** `msd-data-collection-labeling-quality-kappa` and `aiq-structured-human-eval` are about labelling model outputs; the transfer to expert task review is the writer's job, not stated there.
**Requires:** X12a · **Evidence:** `agent_questions.md` X12 (`tb2`, `oai-pro`, `oai-verified`)

---

## X37a · W2 · missing · home `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec` (existing)

**Interviewer question:** "Why would you grade an app you generated with both pytest and a browser agent?" "A model passes 85% of API tests but 14% of UI criteria; what does that tell you?" (X37, DERIVED from `mc-marathon`.)
**What is screened:** knowing a named example of two-suite grading, in a post the team wrote.
**A strong answer contains (all points):**
1. Two independent suites: deterministic pytest (39 to 187 tests per task) and a computer-use-agent suite: Harbor's Computer1 agent opens the finished app in a live browser and works through user journeys in `rubric.json`, each weighted criterion pass or fail with screenshots and traces as evidence.
2. Why both: for seven of eight models the UI score was lower than the API score (7.6 points on average, paired t-test p = 0.026); one model's HubSpot build passed about 85% of deterministic checks but about 14% of UI criteria because capabilities were not reachable through the interface; another showed the reverse (UI looked right, the state change was wrong).
3. By product and axis: Calendly scheduling 33% against a basic surface 84%; by axis auth 79%, validation 63%, CRUD 53%, concurrency 50%, time logic 43%, UX 32%: models build CRUD but not time logic, concurrency and validation paths.
4. A computer-use grader is itself fallible and slow: misclicks, not waiting for the page, overlays, repeat submits; each step costs a screenshot and a model call; use it where there is no API, and check its verdicts against the pytest suite.
**Coverage:**
1. absent
2. absent
3. absent
4. mentioned: `ai-literacy:ail-agents-computer-use-failure-modes` (misclick, no waiting, overlays, repeat submit), `ai-literacy:ail-agents-computer-use-vs-api` (a screenshot and a model call per step, slower and dearer); both are about using a browser agent, so the grading use ("check its verdicts against the pytest suite") is absent
**Write these:** 4 (one line on the card), 1 to 3, one card (two suites, the 85% / 14% case, the axis table). All figures are Mercor's own (`mc-marathon`, 2026-08-11); the research read only the first 9,000 characters, so the writer must re-read the results section and fix any number that does not match.
**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-computer-use-failure-modes`, `ai-literacy:ail-agents-computer-use-vs-api`, `ai-eng:aie-agent-evals-outcome-passk`
**Known problems in cited cards (report, do not fix):** the two computer-use cards are about using a browser agent, not grading with one; nothing there is wrong for this purpose.
**Requires:** X8a · **Evidence:** `agent_questions.md` X37 (`mc-marathon`)

---

## X5a · W4 · thin · home NEW `agentic-system-design:agents.eval-fleet-scheduler` (parent `ml-system-design:agents`, title 「设计评测机队的调度器：5,000 个批量作业不能挡住 20 个交付作业」)

**Interviewer question:** "A batch of 5,000 eval jobs launches; five minutes later a 20-job customer delivery arrives. How do you keep the delivery from queueing behind the batch?" (X5, DERIVED from `mc-sched`, Mercor, 2026-09-30; nobody reported it asked.)
**What is screened:** admission control and fairness for a shared container fleet.
**Requirements with numbers (state in the card):** 2.5 million eval workloads a week is about 4 a second (2,500,000 / 604,800 = 4.1); 241 models; each eval runs one model against one task in its own container; the delivery of 20 jobs must start within minutes while 5,000 batch jobs hold the fleet.
**A strong answer contains (all points):**
1. Why first-come-first-served fails: the 20 jobs wait behind 5,000 jobs that arrived first; one global queue; "add more workers" is not an answer.
2. The queue belongs before the container: a job that waits for a slot holds nothing, so queueing there costs nothing.
3. Three admission rules, each splitting only what the rule above left: weighted priority tiers (a tier takes 80% of what is left to it, so low priority drains slowly instead of stopping); round robin across projects within a tier, one job at a time, so a 50,000-job batch and a 10-job batch move at the same rate; oldest first within a project.
4. Priority is inherited account to project to batch; pinning an account lifts everything under it (the delivery's account is pinned).
5. Work-conserving: when nobody else wants capacity a tier may use all of it; a floor (for example 10%) keeps low priority from starving.
6. Preemption of low-priority running jobs is not described in the Mercor post; say it is a choice with a cost (the work done so far is lost) and name when to use it.
7. Result Mercor reports: the six busiest lanes gained 6x to 20x throughput over their old caps (GPT-5.5 20x, two Claude Opus versions 12x) with no new provider capacity (Mercor's own numbers).
8. Gaming the round robin (obvious follow-up: "a user splits one batch into 100 projects"): round robin across projects rewards whoever creates projects, so the fairness unit must sit above the project (account), or a per-account share caps the sum of its projects (reasoning; Kueue's hierarchical cohorts are the analogue).
9. Metrics that show the rules work: queue wait p90 and p99 per tier and per project, time to first start for each delivery, capacity in use against capacity free while jobs wait (idle capacity with waiting jobs means a rule is wrong).
**Coverage:**
1. taught: `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness` (FIFO lets one tenant's burst become everyone's latency), `ai-eng:aie-sbx-fair-admission`
2. absent
3. mentioned: `ai-eng:aie-sbx-fair-admission` (round robin per tenant with a running cap, the code), `ml-system-design:msd-llm-platform-gateway-routing-fairness` (priority classes, deficit round robin, 10% floor for batch); the 80%-of-remaining tier rule and "one job at a time across projects" are absent
4. absent
5. taught: `ml-system-design:msd-llm-platform-gateway-routing-fairness` ("工作保持 … 饥饿 … 保底份额")
6. mentioned: `k8s:k8s-priority-pdb-notes` (priority classes and preemption), `k8s:k8s-kueue-notes` (preemption inside a cohort); the cost of preempting a long eval job is absent
7. absent
8. absent
9. mentioned: `ai-eng:aie-sbx-multitenant-answer` (queue time p95 and p99, per-tenant usage top N); per-tier wait and "free capacity while jobs wait" absent
**Write these:** 8, 9 (on the deep-dive card of the three rules), 2, 3 (the three rules with the 80% tier and the round-robin property), 4, 6, 7 (one overview card with requirements and the scale estimate, then a deep dive on the three rules, a deep dive on pinning, and a 口述 card). Mercor's numbers are quoted as Mercor's.
**Existing cards to read first (do not duplicate):** `ai-eng:aie-sbx-fair-admission`, `ml-system-design:msd-llm-platform-gateway-routing-fairness`, `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`, `k8s:k8s-kueue-notes`, `k8s:k8s-priority-pdb-notes`
**Known problems in cited cards (report, do not fix):** `hi-sdx-fu-job-scheduler-peak-and-fairness` is a four-line pointer. `aie-sbx-fair-admission` is about sandbox creation requests (reject at the door with 429); here jobs are accepted and wait, which is the opposite choice, and the card must say why (a job waiting costs nothing, a request waiting ties up a connection).
**Requires:** X7a · **Evidence:** `agent_questions.md` X5 (`mc-sched`, `kueue`)

---

## X5b · W4 · missing · home `agentic-system-design:agents.eval-fleet-scheduler` (NEW, see X5a)

**Interviewer question:** "Your p90 eval spends 82% of its life waiting for a container. Where do you look first, and what would you assume is wrong that turned out not to be?" "A per-model LLM gateway queue already protects the provider. Why is that not enough, and where does the missing queue go?" "You cap concurrent jobs per model by hand. How would you set the cap automatically?" (X5, DERIVED.)
**What is screened:** diagnosis before optimisation, and a feedback loop with a sensible signal.
**A strong answer contains (all points):**
1. Mercor's numbers: p90 trajectories spent 82% of the time waiting for a compute container and 18% running; grading 75% waiting and 25% running.
2. The first assumption (provider rate limits) was wrong; the real causes were global capacity partitioning and provider capacity underutilisation. Method: split latency into waiting and running before touching anything; measure queue time at p90 and p99.
3. Why the gateway queue is not enough: it delays an LLM call but cannot evict a running job or decide the job should not have started, and the job holds a container the whole time it waits at the gateway. The missing queue is one level up, at the job: jobs wait before they have a container.
4. The control loop: a scheduler pass every ten seconds decides how many jobs each model should run and which waiting jobs get the slots. The per-model job limit follows the gateway queue depth: step up while below target and work is waiting, step down when it runs past the target, hold between. It settles within minutes on the number that used to be set by hand.
5. Why queue depth is the signal: nothing tells you ahead of time whether a job makes one LLM call or dozens, so only the backlog says whether more jobs would get more work done.
6. Your own additions: oscillation (damping, a minimum step, a stabilisation window), starvation (weights), cold start after an outage (ramp up), cost attribution per project.
7. Limits Mercor states: the loop reacts to a single signal; the gateway's per-model limits are still set by hand; other LLM-heavy workloads bypass the scheduler.
**Coverage:**
1. absent
2. mentioned: `ai-eng:aie-sbx-multitenant-answer` (queue time p95 and p99 as the metric), `cdn-content:fnd-concurrency-little-law` (in-flight = rate x time); the Mercor finding is absent
3. absent
4. absent
5. mentioned: `ml-system-design:msd-llm-platform-autoscaling-signals` (scale on in-flight and waiting requests, not on utilisation; why; stabilisation windows); applying it to a per-model job limit is absent
6. mentioned: `ml-system-design:msd-llm-platform-autoscaling-signals` (fast up, slow down), `under-the-hood:uth-os-net-tcp-2-aimd` (additive increase, multiplicative decrease), `ai-eng:aie-rate-limit-429-retry-fallback` (ramp limit at the provider); a ramp after an outage is only mentioned
7. absent
**Write these (the post's numeric target depth and step size are not in the research: write the rule, never a number; open fact 9):** 1, 2, 3, 4, 5, 7 (one card for diagnosis; one for the missing queue and where it goes; one for the control loop as a small simulation with the step-up, step-down and hold rule; the limits as a line on the loop card). The loop card gets a worked trace of ten passes.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-llm-platform-autoscaling-signals`, `ml-system-design:msd-llm-platform-gateway-routing-fairness`, `ai-eng:aie-rate-limit-429-retry-fallback`, `ai-eng:aie-gateway-fallback-design`
**Known problems in cited cards (report, do not fix):** `autoscaling-signals` is about GPU replica counts (the unit scaled is a replica), whereas Mercor's loop scales a concurrency limit; the card must not copy its numbers. `aie-gateway-fallback-design` is about provider failover, not queueing.
**Requires:** X5a · **Evidence:** `agent_questions.md` X5 (`mc-sched`)

---

## X5c · W3 · thin · home `agentic-system-design:agents.eval-fleet-scheduler` (NEW, see X5a)

**Interviewer question:** "Hot models take all the capacity; you give them dedicated lanes. What goes wrong as you add lanes?" and the analogue: "How does Kubernetes handle fair sharing across teams?" (X5, DERIVED; `kueue`.)
**What is screened:** why static partitions fail, and a named open-source analogue.
**A strong answer contains (all points):**
1. Each isolated lane takes capacity from the global maximum, so each new lane lowers every lane's ceiling; the fix is to use full capacity on one model when traffic is concentrated and spread it fairly when many compete.
2. Hard pins cause noisy neighbours and over- or under-provisioning.
3. Kueue's fair sharing (`kueue`): cohorts of queues that borrow idle quota, a dominant resource share, preemption with a proof that two workloads cannot preempt each other in a loop; for the hierarchical case the proof is stated as still needed.
4. Cost attribution per project, so a hot lane's cost lands on the project that used it.
**Coverage:**
1. mentioned: `ml-system-design:msd-llm-platform-gateway-routing-fairness` ("不给每个租户独立的副本 … 共享池加公平调度能用更少的卡"); the arithmetic of lanes lowering every ceiling is absent
2. mentioned: same card
3. mentioned: `k8s:k8s-kueue-notes` (ClusterQueue, LocalQueue, borrowing, preemption in a cohort, StrictFIFO), `k8s:k8s-gang-scheduling-notes`; the dominant resource share and the no-loop proof are absent
4. taught: `ai-eng:aie-quota-budget-attribution`, `ai-eng:aie-sbx-multitenant-answer`
**Write these:** 1 (with a worked example: capacity 100, three lanes of 20 take 60, a fourth lane lowers the shared ceiling to 40), 2, 3 (Kueue fair sharing as an analogue; mark the proof statement as the Kueue docs' own).
**Existing cards to read first (do not duplicate):** `k8s:k8s-kueue-notes`, `ml-system-design:msd-llm-platform-gateway-routing-fairness`, `ai-eng:aie-quota-budget-attribution`
**Known problems in cited cards (report, do not fix):** `k8s-kueue-notes` mentions "Fair Sharing 规则" in one table cell and teaches nothing about it; the dominant resource share is the part this interview needs.
**Requires:** X5a · **Evidence:** `agent_questions.md` X5 (`mc-sched`, `kueue`)

---

## X6a · W4 · thin · home NEW `agentic-system-design:agents.rollout-sandbox-fleet` (parent `ml-system-design:agents`, title 「设计 RL rollout 的沙箱机队：一步训练同时起一万八千个沙箱」)

**Interviewer question:** "Every task has its own 1+ GB image and a training step launches 18,000 rollouts at once. What breaks in Kubernetes and what do you do?" "A synchronous RL step cannot proceed until the slowest sandbox is ready; what do you optimise, average or tail?" "Pod per rollout or reuse the pod?" (X6, DERIVED from `gke-rl`, Google Cloud, 2026-09-29; the Mercor posting says "Manage and launch 10s of 1000s of containers, sandbox environments".)
**What is screened:** a design that sees tail latency, image cardinality and control-plane load together.
**Requirements with numbers (state in the card):** one public task set had 4,578 R2E images; 4 rollouts per image makes 18,312 simultaneous sandboxes; 1 GB per image means about 4.6 TB of distinct images to distribute; the step time is set by the slowest sandbox.
**A strong answer contains (all points; numbers are Google's benchmark of its own product):**
1. Three bottlenecks: time to first command and its tail (a synchronous batch is only as fast as its slowest sandbox, and idle GPUs are the expensive resource); image cardinality (a different image per task); control-plane saturation (bursty pod creation, API-server thundering herds, garbage-collection loops).
2. Optimise the tail, not the average.
3. Fixes: pre-warmed pools of initialised sandboxes; lazy image streaming so hydration finishes before a rollout asks; planning image placement across nodes; in-place recycling (keep the pod, run `git reset` and checkout between episodes; pod creations 18,312 to 5,869, 3.1x fewer); rate controls on pool refill so the API server and etcd stay stable.
4. Reported results on a 10-node gVisor pool: average time to first command 44 to 85 s down to 1.1 to 8.8 s; worst case 7.5 minutes down to under 10 s.
5. The trade-off to say out loud: spend cheap CPU and background cluster time to keep accelerator idle time near zero.
6. Isolation technology: gVisor is what the post's pool uses; container, gVisor and microVM compared.
7. Why not pre-pull every image on every node (obvious follow-up): 4,578 images at 1 GB is 4.6 TB per node, more than a node holds; so images are placed so each node holds the subset its rollouts need, and the rest stream lazily (arithmetic from the stated figures; Google's own placement algorithm is not in the research).
8. Control-plane arithmetic: 18,312 pods created in one burst is thousands of API writes in seconds and the same number of watch events; recycling cuts creations to 5,869; refill is rate-limited so the API server and etcd stay inside their limits.
**Coverage:**
1. mentioned: `ai-interview:aiq-rl-in-pipeline` ("RL 一步里最贵的是生成（rollout），吞吐受推理速度和长尾长度限制"), `ml-system-design:msd-llm-platform-autoscaling-cold-start` (thundering herd of image and weight downloads); the sandbox-fleet version is absent
2. mentioned: `ai-interview:aiq-rl-in-pipeline` (long tail limits throughput)
3. mentioned: `ai-eng:aie-sandbox-state-warm-pool` (warm pool and its size formula: taught; never reuse across tenants), `ml-system-design:msd-llm-platform-autoscaling-cold-start` (image prepull, lazy-loading images such as SOCI and stargz); in-place recycling, image placement and refill rate controls are absent
4. absent
5. absent
6. taught: `ai-eng:aie-sandbox-iso-compare`, `ai-eng:aie-sandbox-iso-gvisor`
7. mentioned: `ml-system-design:msd-llm-platform-autoscaling-cold-start` (image pre-pull by DaemonSet, lazy-loading images; a 70B image of 10 to 20 GB); the 4.6 TB per node arithmetic and placement are absent
8. mentioned: `ml-system-design:msd-llm-platform-autoscaling-cold-start` ("雷群下载": batch the scale-up); API-server and etcd load from a burst of pod creations is absent
**Write these:** 7, 8 (a paragraph each in the bottleneck deep dive), 1, 2, 3 (recycling, placement, refill rate), 4, 5 (an overview with the requirements and the scale estimate, a deep dive on bottleneck and fixes with Google's numbers marked as the vendor's own benchmark, an interview 口述 card). For point 3's warm-pool size, reuse the formula from `aie-sandbox-state-warm-pool` (arrival rate x time to refill one).
**Existing cards to read first (do not duplicate):** `ai-eng:aie-sandbox-state-warm-pool`, `ml-system-design:msd-agents-sandbox-service-lifecycle`, `ml-system-design:msd-llm-platform-autoscaling-cold-start`, `ai-eng:aie-sandbox-iso-compare`, `ai-interview:aiq-rl-in-pipeline`
**Known problems in cited cards (report, do not fix):** `msd-agents-sandbox-service-lifecycle` and `aie-sandbox-state-warm-pool` are about interactive customer sandboxes (sub-second create, tenant isolation, never reuse a pool entry across tenants); an RL fleet is one tenant, a synchronous batch, and wants in-place reuse. The new card must say the rule differs and why, or it contradicts the pool card.
**Requires:** X7b · **Evidence:** `agent_questions.md` X6 (`gke-rl`)

---

## X6b · W3 · thin · home `agentic-system-design:agents.rollout-sandbox-fleet` (NEW, see X6a)

**Interviewer question:** "A sandbox crashes mid-rollout; do you drop the trajectory?" "Pod per rollout or reuse the pod, and what is the risk of reuse?" (X6, DERIVED.)
**What is screened:** failure accounting that does not bias the training signal, and isolation between episodes.
**A strong answer contains (all points):**
1. Count every failed sandbox as retriable and never silently drop it: "An untracked drop is not just a lost rollout — it is reward bias" (`gke-rl`).
2. Separate infrastructure failure (retry, do not score) from agent failure (score zero).
3. The retry restarts the whole rollout; a rollout cannot be resumed mid-way.
4. Isolation between episodes: a clean environment, because an agent can gain an unfair advantage by examining the git history from previous trials (`anth-evals`).
5. The risk of in-place recycling: what exactly is reset, and is the reset trusted? Leaks to name: leftover files, caches, background processes, the git history.
6. Decision rule: pod per rollout when isolation matters more than start time (untrusted or competing agents); recycle in place when the same run owns all episodes and the reset is verifiable.
**Coverage:**
1. absent
2. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-interview`, `...-agent-runner`
3. taught: `ml-system-design:msd-llm-platform-eval-platform-agent-runner` (whole trial re-run)
4. mentioned: `ai-eng:aie-trials-at-scale` (files left by one trial change the next one's start)
5. absent
6. absent
**Write these:** 1 (reward bias from silent drops, with a two-line numerical example: if 20% of the hardest rollouts crash and are dropped, the mean reward rises though the agent did not improve; reasoning, mark it so), 4, 5, 6.
**Existing cards to read first (do not duplicate):** `ml-system-design:msd-llm-platform-eval-platform-agent-runner`, `ai-eng:aie-trials-at-scale`, `ai-interview:aiq-grpo-same-reward` (groups with identical rewards carry no signal, which is why dropping the failed ones changes the mix)
**Known problems in cited cards (report, do not fix):** none found.
**Requires:** X6a, X7b · **Evidence:** `agent_questions.md` X6 (`gke-rl`, `anth-evals`)

---

## Summary table

| leaf | weight | status | home | cards to write (estimate) |
|---|---|---|---|---|
| X7a | 4 | thin | `ml-system-design:llm-platform.eval-platform` | 3 (plus one line on the statistics card) |
| X7b | 4 | thin | NEW `ai-eng:t05.eval-run-failure-classification` | 4 |
| X7c | 3 | covered (by the eval-platform cards and two python craft cards) | `ml-system-design:llm-platform.eval-platform` | 0 |
| X8a | 4 | thin | NEW `ai-eng:t05.task-validity-oracle-anti-cheat` | 2 |
| X8b | 4 | thin | NEW `ai-eng:t05.task-validity-oracle-anti-cheat` | 5 |
| X9a | 3 | thin | `ai-interview:t12.rlvr-rlhf`, `t11.reward-hacking` | 3 |
| X9b | 3 | thin | `ai-interview:t12.rlvr-rlhf`, NEW `ai-eng:t05.task-validity-oracle-anti-cheat` | 4 |
| X11a | 3 | thin | `ai-eng:t05.benchmark-integrity-contamination-saturation-gam` | 3 |
| X11b | 3 | thin | `ai-eng:t05.benchmark-integrity-contamination-saturation-gam` | 3 |
| X10a | 4 | thin | NEW `agentic-system-design:agents.task-synthesis-pipeline` | 6 |
| X10b | 4 | missing | NEW `agentic-system-design:agents.task-synthesis-pipeline` | 4 |
| X12a | 3 | missing | NEW `agentic-system-design:agents.task-review-qc` | 4 |
| X12b | 3 | thin | NEW `agentic-system-design:agents.task-review-qc` | 3 |
| X37a | 2 | missing | `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec` | 1 |
| X5a | 4 | thin | NEW `agentic-system-design:agents.eval-fleet-scheduler` | 4 |
| X5b | 4 | missing | NEW `agentic-system-design:agents.eval-fleet-scheduler` | 4 |
| X5c | 3 | thin | NEW `agentic-system-design:agents.eval-fleet-scheduler` | 3 |
| X6a | 4 | thin | NEW `agentic-system-design:agents.rollout-sandbox-fleet` | 4 |
| X6b | 3 | thin | NEW `agentic-system-design:agents.rollout-sandbox-fleet` | 3 |

Families judged: X5 to X12 and X37 are all carried by leaves above. None is dropped. X34-style overlap: X7 is the Vercel Y7 / E1-E8 territory; the Vercel eval-platform cards already teach most of it, so X7c is covered and X7a, X7b need only the Terminal-Bench / Harbor layout, run cost and the audit stages.

## Proposed new nodes (ready to paste)

`skeleton/ml-system-design.yaml`, under `id: agents` children (the parent's summary line then adds: 评测与 RL 机队的调度、合成任务、任务审核):

```yaml
  - id: agents.eval-fleet-scheduler
    title: 设计评测机队的调度器：批量作业不能挡住交付作业
    summary: 作业级排队放在容器之前、按优先级档位和项目轮转的准入、每个模型的并发上限跟着网关队列深度走的反馈回路，以及为什么固定车道会越加越窄。
  - id: agents.rollout-sandbox-fleet
    title: 设计 RL rollout 的沙箱机队：一步训练同时起上万个沙箱
    summary: 同步一步由最慢的沙箱决定；镜像种类多、控制面被突发创建压垮；预热池、懒加载镜像、原地回收与补池限速；失败的沙箱要记账不能丢，否则奖励有偏。
    requires: [agents.sandbox-service]
  - id: agents.task-synthesis-pipeline
    title: 设计一条合成任务流水线：把真实仓库变成成千上万个经过验证的编码任务
    summary: 每个仓库一个环境、五种造 bug 的办法、靠执行测试验证、生成 issue 文本、难度校准与近重复去重、按"每个合格任务的成本"核算。
  - id: agents.task-review-qc
    title: 设计专家出题的审核与质检系统：状态机、自动关卡、返工与抽检
    summary: 任务状态与可版本化的审核、先跑自动关卡再给人看、把失败原因和轨迹退回作者、评审人数与一致性、抽检与按作者按评审人统计缺陷率。
    requires: [agents.task-synthesis-pipeline]
```

`skeleton/ai-eng.yaml`, under `id: t05` children:

```yaml
  - id: t05.task-validity-oracle-anti-cheat
    title: Benchmark 与 RL 任务的构成与有效性：anatomy、oracle、hidden tests、anti-cheat
    summary: 一个任务由指令、环境、测试、参考解和时限组成；评审看 specificity、solvability、integrity；参考解必须通过、空操作 agent 必须失败；通过率为 0 先怀疑任务；验证器必须在 agent 够不到的地方。
    core: false
    requires: [t05.agent-evals-trajectory-tool-calls-end-state-chec]
  - id: t05.eval-run-failure-classification
    title: Eval 试验失败归类：基础设施失败、agent 失败、超时与作弊
    summary: 基础设施失败重跑不计分、agent 失败计零分；超时由哪个计时器触发要记退出原因；rollout 审计四步（防作弊、超时与基础设施失败、token 下限、评分器有效性）；每次试验从干净环境开始。
    core: false
    requires: [t05.agent-evals-trajectory-tool-calls-end-state-chec]
```

## Open facts (the research lacks these; do not guess)

1. Whether OpenAI's 2026-07-08 retraction of the SWE-Bench Pro recommendation is right in every detail: the research read both OpenAI pages through a fetch summary only. Before the stale line in `ail-evals-benchmarks-contamination-and-gaming` is changed, someone reads https://www.openai.com/index/separating-signal-from-noise-coding-evaluations in full.
2. `mc-marathon` was read only for its first 9,000 characters (results yes, appendix no); every X37 and X8a figure about SWE-Marathon-Ext needs a second reading by the writer.
3. How Mercor's rollout audit decides "timeout versus infrastructure failure" (the exact rule) is not in the part read; X7b states only the four stage names.
4. The reasons behind the weak holdout-test result in EvilGenie (X9a point 5) were taken from a summary; the "why" on the card is marked as reasoning.
5. Whether Mercor preempts running eval jobs, and how the scheduler handles a customer delivery (X5a point 4 is the research's account of priority inheritance and pinning, not a stated delivery policy).
6. How Mercor keeps private test sets private while showing customers examples: no source; X11b point 5 is a reasoned design.
7. The sibling unit `x-sched` (X1-X4, X38, X19) may also propose a scheduler node; if it proposes one for a generic job scheduler, `agents.eval-fleet-scheduler` should `requires` it. Check at merge.
9. The numeric target for the gateway queue depth, the step size of the per-model limit and the 80% tier figure's exact reading ("80% of what is left") are taken from the research's summary of `mc-sched`; the writer reads the post again and writes numbers only if the post states them (X5b).
8. `k8s-kueue-notes` is silent on dominant resource share; the research read the Kueue fair-sharing page, but the writer should read it again before stating the no-loop proof.


## Check log

Checker pass, 2026-12-18. All 40 cards cited were opened; every skeleton home was checked in `skeleton/ml-system-design.yaml` (`llm-platform.eval-platform` line 168, `agents` line 235 with its nine children, none of the four new ids present), `skeleton/ai-eng.yaml` (`t05`, `t05.agent-evals-trajectory-tool-calls-end-state-chec`, `t05.benchmark-integrity-contamination-saturation-gam`) and `skeleton/ai-interview.yaml` (`t12.rlvr-rlhf`, `t11.reward-hacking`, `t05.benchmark-contamination-dynamic-benchmarks`). Existing homes exist with the exact ids; the four NEW `agents.*` and two NEW `t05.*` ids are free and follow the siblings' style. Completeness: every prompt of X5, X6, X7, X8, X9, X10, X11, X12 and X37 in `agent_questions.md` is carried by a leaf; the drills D7, D11 to D14 in section 5 belong to `x-sched` and are not repeated here (X5a, X7b, X8a, X10a note the same rules).

Judgements on the five points the writer was least sure of:
1. X7c (`scheduling-cache`): the lease and attempt logic transfers and the writer was right that its answer-cache key does not. Point 3 (one result per run, task, variant, repeat) is taught by `python:craft-idempotency-key-stores-result-1-claim-run-store`, so X7c stays covered. Changed: cited that card for point 3.
2. X7b point 1: taught only in one sentence of the runner card and one follow-up line of the interview card. Kept as taught (the rule is stated), but a note says the decision rule (point 2) is nowhere. Added points 6 and 7 (closed exit-reason list and the two ambiguous cases; retry cap and run-level alarm), both absent.
3. X5a point 3: confirmed mentioned. `aie-sbx-fair-admission` has round robin per tenant with a running cap and a 429 at the door; `gateway-routing-fairness` has priority classes, deficit round robin and a 10% batch floor. Neither has the 80%-of-what-is-left tier rule or round robin across projects one job at a time.
4. X5b point 5: confirmed mentioned. `autoscaling-signals` scales replicas on in-flight and waiting counts (and warns that waiting alone reads zero at full load); applying it to a per-model job limit is absent.
5. X9b and X11a, the stale Pro recommendation: confirmed, and it is in three cards, not one: `ail-evals-benchmarks-contamination-and-gaming`, `llm-inference:li-numerics-accuracy-validation-eval-statistics` and `ai-literacy:ail-work-reading-news-challenge`. Reported in X9b "Known problems". The 138-task base appears in the llm-inference card, so X9b point 2 and X11a point 1 now cite it (still mentioned).

Changes to the file:
- Header counts recomputed by script (126 points, 37 taught, 89 to write).
- X7a: added points 8 (comparability; taught by `agent-tasks`, `grading-gate`) and 9 (task is the resampling unit; mentioned, write one line); noted that `ail-evals-leaderboards-what-each-measures` names Terminal-Bench but holds no layout.
- X7b: added points 6 and 7 (absent) and the write instruction.
- X7c: point 3 re-sourced to the python idempotency card; added point 6 (zombie executor, taught by `python:craft-generation-token-stale-detection-2-lease-attempt` and `-5-scales-fencing`); read-first list extended.
- X8a: added point 5 (determinism of the task; mentioned, `aie-eval-task-anatomy` has the frozen clock). X8b: added point 7 (flaky oracle runs; absent).
- X9a: added point 6 (response after a hack is found; absent). X9b: coverage of point 2 extended, stale-card list extended.
- X11a: added point 7 (what to do when a benchmark is retired; absent); point 1 coverage extended. X11b: added point 6 (response to a found leak; mentioned by `aiq-contamination`).
- X10a: added points 7 (flaky tests) and 8 (repository selection and safety), both absent; point 6 cites the exact line. X10b: point 5 downgraded from taught to mentioned (`aiq-synthetic-data` is about text data; clustering and caps per function and repository are absent), added to "Write these".
- X12a: added point 6 (capacity and backpressure; absent).
- X37a: point 4 downgraded from taught to mentioned: both computer-use cards are about using a browser agent, none about checking a grader's verdicts against pytest.
- X5a: added points 8 (gaming the round robin) and 9 (metrics). X5b: write instruction forbids inventing the target depth and step size; open fact 9 added.
- X6a: added points 7 (why not pre-pull every image: 4.6 TB per node) and 8 (control-plane arithmetic), both mentioned or absent.
- Facts: this is a public unit and states no fact about the candidate. No company talk appears outside named examples ("Mercor's post reports"); the NEW node titles and summaries carry none. Facts from research files were not re-opened against the primary URLs (no web); numbers stay marked with their publisher.
- Not changed: X5c, X6b, X12b (checked, coverage as written is accurate; X12b point 5 and X5c points 1 to 3 stay as listed).

### Second checker pass, 2026-12-18 (counts above are now 130 / 39 / 91)

- Re-opened the cards behind the five least-sure points. Verdicts: X7c stays covered (the lease and attempt logic in `scheduling-cache` transfers; its cache key does not; point 3 rests on the python idempotency card). X7b point 1 stays taught (one line in the runner card, one in the interview card) and the decision rule stays absent. X5a point 3 stays mentioned: `aie-sbx-fair-admission` has round robin per tenant with a running cap and a 429 at the door, `gateway-routing-fairness` has priority, deficit round robin and a 10% batch floor, neither has the 80%-of-what-is-left tier or round robin across projects. X5b point 5 stays mentioned: `autoscaling-signals` scales replicas on in-flight and waiting counts, not a job-concurrency limit. X9b / X11a: the stale line "OpenAI 建议改用 SWE-bench Pro" is confirmed in `ail-evals-benchmarks-contamination-and-gaming`; the card's 59.4% and "all frontier models reproduce the human patch" are right, only the recommendation is stale.
- X7a: new point 10 (grader integrity inside the harness and the research's failure list; taught by two cards); point 6 re-judged: the concurrency formula and the $2,700 run cost are taught in `agent-overview` and `agent-runner`, so the write item now covers only the Terminal-Bench figures; point 9 cites `agent-ci-gate` (interval half-width against task count), which the first pass missed, still mentioned.
- X8b: new point 8 (read a 100% pass rate too; absent).
- X9a: new point 7 (execute tests, LLM judge only as a second layer; taught by `aiq-verifier-design`).
- X10b point 5: added `aiq-deduplication` as a mentioned card (near-duplicate removal for documents, not for bugs).
- X12a: new point 7 (versioning after acceptance; mentioned by `agent-tasks`). Its write list now reads 1 to 7.
- Completeness against `agent_questions.md`: X5 to X12 and X37 are all carried, including the "common ways to fail" lines. Neighbours not in this unit but touching it: X40 (fraud and gaming by contractors), X41 (annotation platform with schema versions, in-flight tasks and independent judgements) and the X38 note on annotation-pipeline topics; they belong to `x-know`, and their cards should link to `agents.task-review-qc` rather than repeat the state machine. D8, D11 to D14 are `x-sched` drills built on X5b, X7b, X8b, X10; the leaves here name the same rules.
- Facts about the candidate: none in this public unit; no company talk outside named examples. Homes: all existing ids confirmed in the skeletons; the six NEW ids are free. Card ids: all cited cards exist.
