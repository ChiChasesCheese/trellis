# x-know-3 review (leaves X33a, X33b, X33c, X41a, X40a, X39a, X42a)

## Coverage
| point | card id |
|---|---|
| X33a 1-9, 11 | existing cards (unit file coverage); nothing to write |
| X33a 10 (providers) | not carded: provider internals not researched, weight 1; accepted |
| X33b 1,2,5,6 | problems-backend-drills-token-batcher (+ -tests) |
| X33b 3 ageing, 4 chunked prefill, 7 real GPU | problems-backend-drills-token-batcher-traps |
| X33c | judged not worth carding by unit file |
| X41a 1,2,3 | msd-agents-humantask-overview |
| X41a 4,5 | msd-agents-humantask-schema-independence |
| X41a 7,8,9 | msd-agents-humantask-routing-backlog |
| X41a spoken | msd-agents-humantask-interview |
| X40a 2,3,4,8 | msd-agents-fraud-overview |
| X40a 5 | msd-agents-fraud-grader-attack |
| X40a 6,7,9 | msd-agents-fraud-actions |
| X39a 1,3,4,11,12,13 | msd-agents-interviewscore-overview, -agent-runtime, -calibration-fairness |
| X39a 2,10,12 | msd-agents-interviewscore-agent-runtime |
| X39a 5,9 | msd-agents-interviewscore-calibration-fairness |
| X39a 6,7,8 | msd-agents-interviewscore-cheating-review |
| X42a 1-4,7,9,10 | msd-agents-deployscope-discovery, msd-agents-deployscope-scenarios |

## Checks done
Scratchpad batcher.py, test_batcher.py, test_chunk.py re-run: 7 passed. Recomputed with python3: binomial gold-task numbers (1.13% / 2.07%), collusion 8 / 2 / 40, Beta trust 0.50 and 0.70 (8/11.5 = 0.696), 288 flagged and 66% precision, cost figures ($0.169, $0.084, $0.253, $1,265, $0.088), review load 125 h, Wilson interval 71.1%-86.7%, capacity and backlog numbers, 2-1 split numbers. All match the cards.

## Findings
msd-agents-interviewscore-agent-runtime | style | "上面的批大小原因" back-pointer | reworded in place
msd-agents-interviewscore-overview | style | "（下一张卡）" pointer | removed
msd-agents-interviewscore-cheating-review | style | "上面的作弊信号" back-pointer; 803 CJK over limit | reworded, trimmed to under 800
msd-agents-interviewscore-calibration-fairness | style | "下面的函数" | reworded
msd-agents-humantask-schema-independence | style | "上面的转换加补做" | reworded
msd-agents-deployscope-scenarios | style | "下面三种" in the question | names the three scenarios
msd-agents-deployscope-discovery | wrong | pass-line sentence contradicted itself (line "lower than target" yet "luck can pass"); 815 CJK | rewritten (use interval lower bound or more samples), trimmed
problems-backend-drills-token-batcher | style | "_rank 在第三张卡讲" pointer | replaced with the base rank definition
msd-agents-interviewscore-agent-runtime | unverified | 80 outputs in 1,000 at temperature 0 | matches the public batch-invariance write-up as I recall it; not re-fetched (search quota exhausted); kept
msd-agents-interviewscore-cheating-review | unverified | EU AI Act 2027-12-02 | consistent with vault card aii-regulation-three; not re-checked at source (search unavailable); kept, flagged
msd-agents-interviewscore-cheating-review | verified | search-company policy quote | matches hm_hr_questions.md line 436
msd-agents-humantask-routing-backlog | weak | 1-1-1 split is only possible with 3+ classes while the odds use binary judges | kept; assumption already labelled
msd-agents-fraud-actions | unverified | thresholds 0.7/0.55/0.4 and 2% base rate | labelled "示例/假设" on card; kept

## Gate
validate ml-system-design and low-level-design 0 errors; plain_style ok; phone_diagrams ok; check_mermaid all render; card_len --over 800 prints nothing; term_order: no terms.yaml for these domains.

DONE
