# x-fleet-tasks part 1 claims (X7a, X7b, X8a, X8b)
card id | claim | basis
msd-llm-platform-eval-platform-agent-package | layout instruction.md, environment/, tests/test.sh, solution/solve.sh, task.toml; reward at /logs/verifier/reward.txt; tests copied to /tests at runtime; example timeouts 120 s agent and verifier, build 600 s, 1 cpu, 2G, 10G; "structurally preventing common errors like copying tests into the container image" | Harbor docs tasks/task-difference.mdx (fetched 2026-12-18)
msd-llm-platform-eval-platform-agent-package | Terminal-Bench CI: Dockerfile must not include tests or oracle | arXiv 2601.11868 appendix B.2
msd-llm-platform-eval-platform-agent-record | schema fields, append-only, seed reasoning | reasoning (marked on card); code run in scratchpad rec.py
msd-llm-platform-eval-platform-agent-cost | $1 to $100 per run; most trials <20 min, <25 model calls, <10M tokens; extremes 2 h, hundreds of calls, ~100M tokens; Daytona 32 to 100 containers | arXiv 2601.11868 sec 3.4, 4.1, A.2
msd-llm-platform-eval-platform-agent-cost | 10,000 x 15 min = 150,000; /100 = 25 h; /400 = 6.25 h; /1250 = 120 min | python3 -c; 15 min is an assumption (marked)
msd-llm-platform-eval-platform-agent-resample | naive +-4.4, task-level +-6.8, 10 repeats +-6.4, 200 tasks +-4.8 | python3 -c; bootstrap run in scratchpad boot.py (0.090 vs 0.138 width); reasoning, no source formula
aie-evalfail-answer / exit-reasons | 100 tasks, 20 hardest all OOM: honest 0.48 vs 0.60 | python3 -c
aie-evalfail-exit-reasons | timer stack 120+900+300+60=1380 | illustrative numbers (marked); ambiguity rules marked as reasoning
aie-evalfail-rollout-audit | Mercor 2026-08-11 audited 288 rollouts in four stages (anti-cheat checks, timeout versus infrastructure-failure classification, token-floor sanity, grader validity) | catalog/raw/agent_questions.md X7 and X37 lines (secondhand: the Mercor post returned HTTP 403 to this session; not re-read). What each stage checks is generic explanation, marked on card
aie-evalfail-clean-env | quote "Each trial should be isolated by starting from a clean environment"; git history of previous trials example | Anthropic "Demystifying evals for AI agents" (fetched 2026-12-18)
aie-evalfail-clean-env | 0.6^5 = 0.078 vs ~0.6 under leaked solution | python3 -c; hypothetical case marked
aie-taskvalid-answer / shapes | Terminal-Bench anatomy: instruction, Dockerfile, tests, oracle; tests copied in, outcome-driven | arXiv 2601.11868 sec 2.1, Fig 2
aie-taskvalid-answer / shapes | Mercor SWE-Marathon-Ext (2026-08-11): spec parts, golden solution, two hidden suites 39 to 187 pytest + rubric.json CUA, 100% on both in three independent grading runs | catalog/raw/agent_questions.md X8 (secondhand; post not re-read, HTTP 403)
aie-taskvalid-determinism | pinned Python deps, apt not pinned (apt versions can be removed) | arXiv 2601.11868 B.2 Dockerfile Sanity Check, Pinned Dependencies
aie-taskvalid-determinism | 0.95^3 = 0.857; 1 - 0.857 = 14% | python3 -c
aie-taskvalid-criteria | specificity, solvability, integrity definitions; future commits example; no-op dummy agent must fail | arXiv 2601.11868 sec 2.3 and quality-control bullet
aie-taskvalid-review | CI checks, LLM-backed checks list, exploit agent prompt and common exploits, ~3 reviewer-hours per task, 229 to 89, two additional auditors | arXiv 2601.11868 sec 2.2, 2.3, B.2, B.4
aie-taskvalid-review | 89/229 = 38.9%; 89 x 3 = 267 | python3 -c
aie-taskvalid-zero | 0% pass@100 quote; unnamed path; CORE-Bench 42% to 95% (rigid "96.12" vs "96.124991", ambiguous specs, stochastic tasks, less constrained scaffold); METR threshold | Anthropic demystifying-evals (fetched 2026-12-18); Anthropic's own numbers
aie-taskvalid-zero | easy >= 66.7%, hard < 33.3%; humans medium but models hard 54.5% | arXiv 2601.11868 sec 4.3
aie-taskvalid-verify-answer | flaky rule: three independent grading runs | Mercor as above (secondhand)
DONE 15 cards
