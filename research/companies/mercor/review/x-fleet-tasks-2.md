# Review x-fleet-tasks part 2 (X9a, X9b, X11a, X11b, X10a)

Cards on disk: the 17 reported (3 in ai-interview t12, 6 in ai-eng t05, 2 in ai-interview t05, 6 in ml-system-design agents). No other new cards found.
Primary sources fetched this session: EvilGenie arXiv 2511.21654 (abstract and full HTML, Table 4), SWE-smith arXiv 2504.21798 (full PDF text), Terminal-Bench arXiv 2601.11868 (PDF text), both OpenAI pages in full (2026-02-23 and 2026-07-08), SWE-rebench HTML, SWE-Gym abstract.

## Coverage
| point | card |
|---|---|
| X9a 1 RLVR, Tulu 3 origin | aiq-rlvr-hack-rates |
| X9a 3, 4 hacks and rates | aiq-rlvr-hack-rates |
| X9a 5 detection methods | aiq-rlvr-hack-detection |
| X9a 6 response after a hit | aiq-rlvr-hack-response |
| X9b 1, 2 narrow / wide, audit numbers | aie-taskvalid-narrow-wide |
| X9b 3 Pro audit, retraction | aie-taskvalid-pro-audit |
| X9b 4 five defences | aie-taskvalid-defences |
| X9b 5 two-sided grader test | aie-taskvalid-grader-test |
| X11a 1, 2, 3, 7 dated card, method, Pro, retired benchmark | aie-bi-verified-retired |
| X11a 5 vendor consequence | aie-bi-vendor-consequence |
| X11b 2, 3 named defences, Terminal-Bench canary | aiq-benchmark-defences-named |
| X11b 5, 6 private-set policy, leak response | aiq-private-set-policy |
| X10a 1-5, 7, 8 | msd-agents-tasksyn-overview / -environment / -bugs-validate / -issue-cost / -recipes / -interview |

## Findings
aiq-rlvr-hack-detection | wrong | Title and one-liner said the paper ranks the methods and that file-edit detection is "most useful". Paper (abstract, section 4): LLM judge "highly effective" on unambiguous cases, holdout "only minimal improvement", file-edit detection not ranked. Also the claim that the paper blames the test distribution was not in the paper | retitled to comparison; one-liner rewritten to the paper's actual conclusions; holdout explanation reduced to what the paper reports (3 Claude Code cases) plus my reasoning marked as such; removed the unsupported "legitimate solutions fail holdout" attribution
aiq-rlvr-hack-detection | unverified -> verified | Judge counts: Table 4 GPT-5 row is 1 FP / 0 FN unambiguous, 2 / 2 ambiguous. Matches the card. Gemini edit 0.7% (1 case), deletion 3.4% (text says six, appendix says five) | added the six/five inconsistency and the paper's "misaligned, not reward hacking" classification of deletions
aiq-rlvr-hack-detection | weak | cost-order bullet presented as fact | marked as design reasoning
aiq-rlvr-hack-rates | verified | Tables 1-2 rates, n=145 / n=9, 154 total, agent names all match | none
aiq-rlvr-hack-rates | style | "上面的定义", "见检测卡" pointer | rewritten in place
aie-taskvalid-narrow-wide | verified | 138 tasks (o3 not consistently solved over 64 runs), 59.4 = 35.5 + 18.8 + 5.1, 138 x .594 = 82 | "上面两类" pointer fixed
aie-taskvalid-pro-audit | verified | OpenAI 2026-07-08: 731-task public split, 200 flagged (27.4%), 249 human (34.1%), ~30%, "we retract our earlier recommendation" | added the 731 and the counts
aie-taskvalid-pro-audit | unverified | "humans better at spotting low coverage; pipeline sees what was rejected" and "pipeline misses 7 points" stated as fact; not in the page | removed; replaced with a marked inference that the two readings differ by 6.7 and that mixing methods is safer
aie-taskvalid-defences | unverified | Read-only and no-network defences are reasoning; canary and exploit agent are in the Terminal-Bench paper (canary "largely a symbolic safeguard", B.4 exploit agent run during task auditing, trajectories inspected by an author) | marked 2 and 3 as reasoning; added the paper's own limit on canaries and the exploit agent's prompt and common exploits
aie-taskvalid-grader-test | unverified | Mercor SRE grader test is read through the research file only, cannot fetch here; the card marks the matrix and 3% example as constructed | left, flagged still open
aie-bi-verified-retired | verified | 2026-02-23, 74.9 to 80.9 in about six months, at least six engineers per case, GPT-5 probing three models over 15 turns, judge labels "none" to "strong" | none. Note: the 2026-02 page still recommended reporting the public split of Pro; the card's "换上的 Pro" is consistent
aie-bi-vendor-consequence | verified | 89/229 = 38.9%, 1.96*sqrt(.06*.94/200) = 3.3%, whole card marked inference | none
aiq-benchmark-defences-named | verified | four defences match the OpenAI page; Terminal-Bench puts the BIG-bench canary in each file and calls a private test set out of scope | none
aiq-private-set-policy | ok | marked design reasoning, numbers marked assumption | none
msd-agents-tasksyn-issue-cost | wrong | Card divided the $1,360 total by 50,137 to get 2.7 cents per task and listed $200 as issue cost. Paper: "$200 to generate issues for 10K bugs", 2.54 cents each. 50,137 x 2.54 cents = $1,273, so issue text for all tasks would put the total near $2,430 (1,000 + 160 + 1,273) | stated the 10K scope, the recomputed total, and that the 2.7 cent figure is a floor; the card no longer treats the mismatch as unresolved
msd-agents-tasksyn-issue-cost | unverified -> resolved | "Is $1,000 inclusive of discarded candidates?" Table 1 per-candidate cost times Table 10 candidate counts: 31,950 x 0.38c + 11,908 x 3.93c + 6,934 x 5.53c = $973 | answered on the card, labelled as my calculation
msd-agents-tasksyn-overview, -interview | wrong | repeated the 2.7 cents per task without the caveat; "本卡" filler | caveat added; filler removed; interview line now says the issue item covers 10K bugs
msd-agents-tasksyn-bugs-validate | unverified | reasons for Combine and LM Rewrite yields were "my reasoning". Paper states both (Combine only merges validated patches; LM Rewrite is not asked for bugs, limited by test coverage) | replaced with the paper's explanations
msd-agents-tasksyn-bugs-validate | wrong | "cost per accepted task differs three times by strategy" while Combine and Procedural cost 0 per candidate | reworded to candidates needed
msd-agents-tasksyn-recipes | wrong | tasks per repository "about 392" is not the paper's number (paper: 381 average); SWE-Gym row was empty; SWE-rebench retention rule vague | 381 from the paper; SWE-Gym 2,438 instances (abstract); rebench stages from its page (verify by execution, then LM quality assessment); "本卡" filler removed
msd-agents-tasksyn-environment | verified | 5,000 PyPI by downloads, >= 1,000 stars, 12 SWE-bench repos excluded, 100 steps, >80% tests pass, ~7 min, 295 GB, 50 to 150 TB. Paper also reports about 1 min per repository for the test parser and ~18 human hours in all (the card's 896 min = 14.9 h counts only the 7 min) | left; arithmetic is labelled
Gate | all pass: plain_style ok, check_mermaid 16/16, card_len nothing over 800, validate 0 errors in the three domains, term_order 0 (ml-system-design has no terms.yaml)

## Interview follow-ups for the weight-4 leaf (X10a)
Covered by the overview, interview and environment cards: why one image per repository, flaky tests, which repositories, cost split, yield bias between strategies, real versus injected issues, issue leakage. Added the issue-cost correction so a sceptical "how much per task" question has an honest answer.

## Still open
- aie-taskvalid-grader-test and the Mercor SRE-agent post: not re-fetched (public page, but research file only).
- Stale Pro recommendation in `ail-evals-benchmarks-contamination-and-gaming`, `li-numerics-accuracy-validation-eval-statistics`, `ail-work-reading-news-challenge`: confirmed stale by the OpenAI 2026-07-08 retraction; for Chi to decide.
- Terminal-Bench private-set limit and SWE-smith $1,360 breakdown are now checked against the papers.

DONE
