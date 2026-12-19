# Review x-fleet-tasks part 4 (X5b, X5c, X6a, X6b)

Cards on disk checked: 11 reported, plus the five sibling cards of the same two nodes (evalfleet overview/rules/pinning-fairness/interview) were not in this part. Primary sources re-read 2026-12-18: Kueue fair-sharing page, Google GKE Agent Sandbox post (2 fetches). Mercor post not re-read (403); its facts rest on catalog/raw/agent_questions.md X5, which the card labels.

## Coverage
| leaf.point | card |
|---|---|
| X5b.1 82%/18%, 75%/25% | evalfleet-diagnose |
| X5b.2 wrong assumption, real causes, split wait vs run, p90/p99 | evalfleet-diagnose |
| X5b.3 gateway queue not enough, missing queue at the job | evalfleet-missing-queue |
| X5b.4 loop (10 s pass, up/down/hold, ten-pass trace, simulation code) | evalfleet-feedback-loop |
| X5b.5 why queue depth | evalfleet-feedback-loop, missing-queue |
| X5b.7 stated limits | evalfleet-feedback-loop |
| X5c.1 lanes lower the ceiling, worked 100/60/40 | evalfleet-static-lanes |
| X5c.2 noisy neighbour, over/under provisioning | evalfleet-static-lanes |
| X5c.3 Kueue cohorts, DRS, no-loop proof, hierarchical gap | evalfleet-kueue-analogue |
| X6a.1 three bottlenecks | rollout-overview, rollout-bottlenecks |
| X6a.2 tail not average | rollout-bottlenecks, rollout-overview |
| X6a.3 pool, streaming, placement, recycle, refill rate | rollout-fixes |
| X6a.4 reported results | rollout-overview |
| X6a.5 cheap CPU for idle accelerator | rollout-overview, rollout-fixes |
| X6a.7 4.6 TB per node, placement | rollout-bottlenecks |
| X6a.8 control-plane arithmetic | rollout-bottlenecks |
| X6b.1 silent drop = reward bias, numeric example | rollout-failed-rollouts |
| X6b.4 clean environment between episodes | rollout-recycle-isolation |
| X6b.5 what recycling resets, trusted? | rollout-recycle-isolation |
| X6b.6 decision rule | rollout-recycle-isolation |
| interview oral | rollout-interview |

## Findings
evalfleet-kueue-analogue | wrong | preemption condition was one clause ("preemptor share after admission below victim's"); the page has two (A_admitted <= B_pending, or A_admitted < B_admitted) and the lemmas; notation for pending/admitted was undefined | rewrote the proof with both clauses, defined pending/admitted, kept lemmas 1 and 2, chain extension, the both-borrowing assumption and the hierarchical gap
evalfleet-kueue-analogue | wrong | admission fair sharing ordered "queues"; the page says LocalQueues | corrected and defined LocalQueue
evalfleet-kueue-analogue | unverified | DRS "max over resources" and the 0.3 example are not on the page | kept: card already says the docs give no formula and the example is rough; added that preemption between borrowing queues follows the share order
evalfleet-feedback-loop | verified | re-ran adjust() and the ten-pass trace, and the zero-width-band flapping (55/60 alternate): all match the card | none
evalfleet-feedback-loop | unverified | loop facts rest on agent_questions.md only | card already says the post gives no depth or step; left
evalfleet-missing-queue, evalfleet-static-lanes | style | "下一张卡 / 上一张卡 / 上面的" pointers | rewrote each as self-contained content
evalfleet-diagnose, rollout-overview | style | "下面的" pointer words | removed
rollout-bottlenecks | style | follow-up said "见失败的 rollout" | replaced with the content (dropping must be accounted, else reward bias)
rollout-fixes | style | "见回收的风险" | replaced with the verification rule (hash outside the sandbox, destroy on mismatch)
rollout-fixes | weak | next-step-sized pool and 300 s step are the writer's reasoning | already marked 假设/推理 in the card; left
rollout-overview | weak | "1 GB per image" while the post says images over 1.2 GB | added the 1.2 GB reading (4,578 x 1.2 = 5,494 GB, about 5.5 TB)
rollout-bottlenecks | verified | 4,578, 18,312, 5,869 (3.1x), 44-85 to 1.1-8.8 s, 450 to <10 s (45x), 10-node gVisor, local disk does not fit, symptoms, v1.0.0 rate controls, reward-bias quote all confirmed in the Google post; 305/s and 5,869-4,578 = 1,291 recomputed | none
rollout-recycle-isolation | wrong | said `git log --all` reads the reflog; it does not (`git log --reflog` does); agent-made branches, tags and stash survive the recycle and keep the solution commit reachable (tested: with a branch the commit survived the old recycle) | fixed table row; recycle() now deletes all refs first; re-ran in a scratch repo: files, branch, tag, solution commit all gone, HEAD at base
rollout-recycle-isolation | style | parenthetical "already run in a temp repo" was meta | rewrote as what the helpers do and what the test shows
rollout-failed-rollouts | verified | 0.50 to 0.533 recomputed (480/900); marked as reasoning | none
Gate | ml-system-design validate 0 errors; plain_style, phone_diagrams, check_mermaid (10/10), card_len --over 800 all pass; no terms.yaml for the domain.

Open: target depth/step of the Mercor loop and the 80% tier reading stay unwritten (not in a source read); Google's placement algorithm is not public (card says so); 5,869 vs 4,578 gap unexplained (card says so).

DONE
