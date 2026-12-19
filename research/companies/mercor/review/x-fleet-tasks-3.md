# x-fleet-tasks part 3 review (X10b, X12a, X12b, X37a, X5a)

## Coverage
| point | card |
|---|---|
| X10b 1,2,4,7 | msd-agents-tasksyn-qa-gates |
| X10b 3 | msd-agents-tasksyn-calibration |
| X10b 5,6,9 | msd-agents-tasksyn-dedup-human |
| X10b 8 | msd-agents-tasksyn-cost-accepted |
| X12a 1,5,6,7 | msd-agents-taskqc-overview, taskqc-assign-model |
| X12a 2,3 | msd-agents-taskqc-gates-routing |
| X12a 4 | msd-agents-taskqc-assign-model |
| X12b 1 | msd-agents-taskqc-efforts |
| X12b 2 | msd-agents-taskqc-agreement |
| X12b 5,6 | msd-agents-taskqc-audit-stamp |
| X12a/b spoken | msd-agents-taskqc-interview |
| X37a 1-4 | aie-agent-evals-two-suites |
| X5a 2,8,9 | msd-agents-evalfleet-overview, evalfleet-pinning-fairness |
| X5a 3,5 | msd-agents-evalfleet-rules |
| X5a 4,6,7 | msd-agents-evalfleet-pinning-fairness, evalfleet-overview |
| X5a spoken | msd-agents-evalfleet-interview |

Re-verified from primary sources (2026-12-18): SWE-smith Table 1, 50,137, pandas 2,277, 381 per repo, difficulty model (75.3%, 1,699, off by one), cap 3; Terminal-Bench 2.0 (93/229/89, three reviewers, ~3 reviewer-hours combined, kappa 93% on 20 trials, 90% on 120 traces, 92.4% on 66 pairs, 66.7/33.3, 54.5%, r 0.436); OpenAI Verified (138 problems, >=6 engineers, re-verified by another team; 1,699 / 3 experts / 500) and Pro (5 engineers, 200 = 27.4%, 249 = 34.1%, 9.4% vs 4.1%). All arithmetic re-run (kappa 0.33, Wilson 2.8-30.1%, 7.8e-5, 3.3%, 384, 972/973 dollars, 368 dollars, 24x, 22/64, 7/64, wait formulas). Code snippets run. Mercor posts (X37, sched) still 403: figures match the research file, which the earlier verifier checked for the sched post (not for X37).

## Findings
msd-agents-taskqc-efforts | wrong | "三轮合计" ~3 reviewer-hours: paper says the three reviews average about three hours combined | changed to "三位评审合计" (also in overview, efforts Staff line)
msd-agents-taskqc-efforts | unverified | Pro audit: "没把握" escalation trigger and "agent investigators first, then humans" ordering are not in the source (source: humans independent before pipeline analysis, disagreements escalated; Codex investigator agents audit flagged tasks, researcher final call) | rewrote text, diagram and design-choice line; "没把握" marked as my design
msd-agents-taskqc-interview | wrong | said Verified and Pro both judged before seeing machine output; only Pro says so | reworded
msd-agents-tasksyn-cost-accepted | wrong | "前三项没有模型费用" but only Combine and Procedural cost 0 | "前两项（Combine、Procedural）"
msd-agents-evalfleet-rules | style | "上面代码" pointer | "这段代码"
msd-agents-evalfleet-overview | style | "（见下一步）" pointer | removed
msd-agents-evalfleet-interview | unverified | 10% floor read as Mercor's | marked as my design choice
msd-agents-tasksyn-qa-gates | missing | senior follow-up on flaky tests | added a 追问
msd-agents-evalfleet-rules | unverified | 80% tier reading ("80% of what is left") rests on the research summary; the card says it is the post's reported rule; 80/16/3/1 is illustration | left, flagged
aie-agent-evals-two-suites | unverified | all figures secondhand (403); match research file | left, card attributes them to Mercor
msd-agents-taskqc-audit-stamp | unverified | seeded-task method, 0.8, 5% are assumptions | already marked on card; arithmetic verified
Gate: validate (0 errors), plain_style, phone_diagrams, check_mermaid (14/14), card_len all pass. term_order has no terms.yaml for ml-system-design; ai-eng 0.
DONE
