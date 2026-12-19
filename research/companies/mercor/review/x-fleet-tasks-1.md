# Review x-fleet-tasks part 1 (X7a, X7b, X7c, X8a, X8b)

Cards on disk: 15 (4 under eval-platform, 11 under ai-eng t05), all reported; no other new cards found.

## Coverage
| point | card |
|---|---|
| X7a 3 task package layout | msd-llm-platform-eval-platform-agent-package |
| X7a 5 append-only store, seed | msd-llm-platform-eval-platform-agent-record |
| X7a 6 Terminal-Bench cost and duration | msd-llm-platform-eval-platform-agent-cost |
| X7a 9 resample tasks not trials | msd-llm-platform-eval-platform-agent-resample |
| X7b 2 timer stack, exit reason | aie-evalfail-exit-reasons |
| X7b 3 four-stage rollout audit | aie-evalfail-rollout-audit |
| X7b 4 clean environment, leak list | aie-evalfail-clean-env |
| X7b 6, 7 closed list, ambiguous cases, retry cap, alarm | aie-evalfail-exit-reasons |
| X7b spoken answer | aie-evalfail-answer |
| X7c | none required (covered) |
| X8a 3 SWE-Marathon-Ext, four shapes table | aie-taskvalid-shapes |
| X8a 5 determinism, repeated oracle | aie-taskvalid-determinism |
| X8b 1, 3 criteria, no-op agent | aie-taskvalid-criteria |
| X8b 4, 7 CI list, review economics, flaky line | aie-taskvalid-review |
| X8b 5, 8 read 0% and 100% | aie-taskvalid-zero |
| X8a/X8b spoken answers | aie-taskvalid-answer, aie-taskvalid-verify-answer |

## Findings
Verified against primary sources fetched this session: arXiv 2601.11868 (all Terminal-Bench figures: $1 to $100, under 20 min, 25 calls, 10M tokens, 2 h, ~100M tokens, Daytona 32 to 100, 229 to 89, ~3 reviewer hours, two additional auditors, CI list, exploit-agent prompt, 66.7 / 33.3 thresholds, 54.5%, apt not pinned and why), Harbor task-difference.mdx (layout, /tests, reward.txt, 120/120/600 s, 1 cpu 2G 10G), Anthropic demystifying-evals (clean-environment quote, git-history example, 0% pass@100 quote, CORE-Bench 42 to 95, METR). Mercor figures (288 rollouts, four stage names, 39 to 187 tests, three grading runs) match the research file, which read the Mercor post; I did not fetch it (403 for the writer).
Re-derived: 0.48 vs 0.60; 0.6^5 = 0.078; 0.95^3 = 0.857; 89/229 = 38.9%; 89 x 3 = 267; 150000/100/400/1250; CI half-widths 4.4, 6.8, 6.4, 4.8. record.py code run: prints duplicate rejected and (2,). Bootstrap code run.

aie-evalfail-rollout-audit | style | "见上一张", "上一张卡", "见任务质检" pointers | replaced with in-card content
msd-llm-platform-eval-platform-agent-package | style | "见失败归类" pointer | replaced with the reason (which timeouts are retried)
msd-llm-platform-eval-platform-agent-record | style | "见失败归类" pointer in table | replaced with content
aie-evalfail-clean-env | style | "见 RL rollout 沙箱" pointer | removed
msd-llm-platform-eval-platform-agent-resample | weak | simulation widths 0.090/0.138 not reproducible from the card (exact 0.8/0.2 data gives 0.088/0.12; random data 0.088/0.136) | restated as approximate ranges from a stated setup
aie-taskvalid-shapes / answer | unverified | Mercor figures secondhand from research | kept, already attributed and flagged on card
Gate: plain_style ok, check_mermaid 13/13, card_len --over 800 empty after edits, phone_diagrams ok, term_order ai-eng 0 (no terms.yaml for ml-system-design), validate 0 errors both domains. Cards stay at the 650-800 length band (7 above 650, none above 800).

DONE
