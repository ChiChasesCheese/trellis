# x-fleet-tasks part 2 claims (X9a, X9b, X11a, X11b, X10a)
card id | claim | basis
aiq-rlvr-hack-rates | RLVR term from Tulu 3, arXiv 2411.15124, 2024-11-22; abstract names method only | catalog/raw/agent_questions.md X9
aiq-rlvr-hack-rates | n=145 / n=9; rates Codex 0.7/0.7, Claude Code 2.1/20.7, Gemini 0/0 (unambiguous); 44.4/11.1, 33.3/22.2, 22.2/0 (ambiguous); agents Codex GPT-5, Claude Code Sonnet 4, Gemini CLI 2.5 Pro; problem counts 1/3/30 and 4/3/2 | arXiv 2511.21654 Tables 1-4 (WebFetch 2026-12-18)
aiq-rlvr-hack-detection | holdout 30% capped at 10; Claude Code passed visible+held-out with heuristic in 3 cases; legit solutions failed holdout; Gemini edited test.py 0.7%, deletion 3.4% (~5 runs); GPT-5 judge 1 FP 0 FN unambiguous, 2 FP 2 FN ambiguous | arXiv 2511.21654 (WebFetch). Paper's headline 1% FPR/16.7% FNR and Table 6 total 308 contradict n=154, left off the card
aiq-rlvr-hack-detection | same-distribution explanation marked as my reasoning | reasoning
aiq-rlvr-hack-response | four-step response; 2.1% x 10,000 = 210 | reasoning, python3 -c
aie-taskvalid-narrow-wide | 138 = 27.6% of 500; >=59.4% flawed; narrow 35.5, wide 18.8, other 5.1; counts 49/26/7 derived | oai-verified via agent_questions.md sources table (re-read by verifier 2026-12-18); python3 -c
aie-taskvalid-pro-audit | 2026-07-08 audit, four classes, ~30%, 27.4 auto / 34.1 human, recommendation retracted; error-direction mapping is mine | oai-pro via WebFetch summary only (open fact 1); 34.1-27.4=6.7
aie-taskvalid-pro-audit | Opus 4.1 22.7->17.8, GPT-5 23.3->14.9 private vs public | agent_questions.md X11 (Scale first analysis), not re-read
aie-taskvalid-defences | tests copied only at verification (Harbor); exploit agent after human review (TB2); canary limits | Harbor task-difference.mdx; arXiv 2601.11868; read-only, no-network are reasoning from X9
aie-taskvalid-grader-test | correct=1.0, each incorrect fails only its target check | mc-sre (Mercor, 2026-10-29) via agent_questions.md X9; matrix and 3% x 100k = 3,000 are my illustration
aie-bi-verified-retired | 2026-02-23 stop; 74.9->80.9 in six months; >=6 engineers per case; GPT-5 red team 15 turns per task with judge labelling contamination | oai-verified (summary re-read by verifier); 80.9-74.9=6.0
aie-bi-verified-retired | what to do with retired benchmark | reasoning, marked
aie-bi-vendor-consequence | whole card is inference, marked; 89/229=38.9%; 3 hours per task (TB2); CI 1.96*sqrt(.06*.94/200)=3.3% | python3 -c; arXiv 2601.11868
aiq-benchmark-defences-named | OpenAI four defences (canary filtering, password-protected posting, expert-authored private sets e.g. GDPval, implementation-agnostic tests); TB2 BIG-bench canary in every file, private test set out of scope | oai-verified; arXiv 2601.11868 via agent_questions.md X11; the "what each stops" column is mine
aiq-private-set-policy | whole policy is design reasoning, marked; 50/450/100 numbers are assumptions | reasoning (open fact 6)
msd-agents-tasksyn-overview | 50,137 tasks, $1,360, 128 repos, 295 GB, 50-150 TB estimate, 50.1% yield; 1,360/50,137=2.7 cents; 50,137/0.501=100,074 candidates; 1 min each, 200 workers = assumption | arXiv 2504.21798 via agent_questions.md X10 (abstract fetched: 50k, 128 repos); python3 -c
msd-agents-tasksyn-environment | top 5,000 PyPI, >=1,000 stars, exclude 12 SWE-bench repos, <=100 steps, >80% tests pass, $160, ~7 min human; 160/128=1.25; 128x7=896 min | arXiv 2504.21798 via X10; python3 -c. Licence/offline/test-time criteria and flaky handling are reasoning, marked
msd-agents-tasksyn-bugs-validate | five strategies and yields 96.9/56.0/40.2/35.0/33.8; 13 AST transforms; >2 min discarded; 96.9/33.8=2.87 | X10 via arXiv 2504.21798 (summary); python3 -c
msd-agents-tasksyn-issue-cost | 2.54 cents average, ~$200 per 10,000, $1,360 = 1,000+160+200; 2.54c x 10,000 = $254 mismatch flagged on card | X10; python3 -c. Percent shares 73.5/11.8/14.7 computed
msd-agents-tasksyn-recipes | SWE-Gym hand-built install scripts; SWE-rebench 21,336 tasks / 3,468 repos; per-repo 391.7 and 6.15 | X10 (verifier read SWE-rebench paper and SWE-Gym abstract); python3 -c
msd-agents-tasksyn-interview | restates the above | same
DONE 17 cards
