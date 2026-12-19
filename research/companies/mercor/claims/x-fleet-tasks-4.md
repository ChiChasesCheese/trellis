# x-fleet-tasks part 4 claims (X5b, X5c, X6a, X6b)
card id | claim | basis
NOTE | the Mercor post (mercor.com/blog/how-we-20x-llm-eval-throughput/) returned 403 to WebFetch and curl on 2026-12-18; Mercor facts below rest on catalog/raw/agent_questions.md X5 (verified there 2026-12-18 "full"), not on a fresh read of the post. No target depth or step size is stated on any card; the 2/6 band, step 5, 40% and capacity 20 are labelled as examples.
evalfleet-diagnose | p90 trajectory 82% waiting / 18% running; grading 75% / 25%; wrong first assumption (provider rate limits); real causes global capacity partitioning and provider underutilisation | catalog/raw/agent_questions.md X5 (mc-sched)
evalfleet-diagnose | 1/0.82=1.22; 1/0.18=5.6; 2,500,000/604,800=4.13; 4.13x2700=11,151 (example wait 45 min assumed) | python3 -c
evalfleet-missing-queue | gateway queue vs job queue argument; 400 slots, 50 gateway cap example | reasoning, example numbers; mechanism from agent_questions.md X5
evalfleet-feedback-loop | scheduler pass every ten seconds; limit follows gateway queue depth, step up below target with work waiting, down above, hold between; limits (single signal, hand-set gateway limits, bypassing workloads) | agent_questions.md X5 (mc-sched)
evalfleet-feedback-loop | ten-pass trace and flapping with a zero-width band | scratchpad snip.py / loop.py, assertions pass (p=0.4, capacity 20 then 15, step 5, band 2..6 are assumptions)
evalfleet-static-lanes | each lane lowers the shared ceiling; 6x-20x on busiest six lanes; hard pins noisy neighbour, over/under provisioning | agent_questions.md X5 (mc-sched)
evalfleet-static-lanes | 100/60/40/20 lane arithmetic; 70/20=3.5; 150 demand; idle 20 | reasoning, python mental check, example numbers
evalfleet-kueue-analogue | cohorts, borrowing, admission fair sharing, DRS exists, no-loop lemmas, hierarchical proof still needed | https://kueue.sigs.k8s.io/docs/concepts/fair_sharing/ (WebFetch 2026-12-18; page does not give the DRS formula)
evalfleet-kueue-analogue | "borrowed share of cohort total, max over resources" description of DRS and the 0.3 example | my knowledge of the Kueue design, NOT on the page read; flagged on card as not specified by the docs; example numbers are mine
rollout-overview | 4,578 images, 4 rollouts, 18,312; 3 bottlenecks; fixes; 44-85 s to 1.1-8.8 s; 7.5 min to <10 s; 18,312 to 5,869 (3.1x); 10-node gVisor pool; trade-off sentence | https://cloud.google.com/blog/products/containers-kubernetes/accelerate-agentic-rl-with-gke-agent-sandbox (WebFetch 2026-12-18)
rollout-overview | 4,578 GB ~ 4.6 TB | python3 -c (1 GB per image is the unit file's figure; post says "over 1.2 GB" for the images it supports)
rollout-bottlenecks | 1-0.99^18312 ~ 1; 1-1/18312 = 99.9945%; 450/10 = 45x; 125 GPU-hours (1,000 GPUs assumed); 4.6/18.3/45.8 TB; 458 images/node; 305 creates/s at 60 s burst (assumed); 5,869-4,578=1,291 | python3 -c; placement reasoning marked as mine, Google's algorithm not public
rollout-fixes | rate controls on pool refill in Agent Sandbox Controller v1.0.0; recycle strategy; image streaming + placement quote; 61/s = 18,312/300 (300 s step assumed) | Google post; python3 -c
rollout-fixes | warm pool for next step sized to known demand, not arrival rate | reasoning
rollout-failed-rollouts | "An untracked drop is not just a lost rollout - it is reward bias"; counts every failed sandbox as retriable | Google post
rollout-failed-rollouts | 1,000 rollouts, 0.50 -> 0.533 example | python3 -c, reasoning, marked on card
rollout-recycle-isolation | isolation: unfair advantage by examining git history from previous trials | agent_questions.md X6 quoting anth-evals (Anthropic "Demystifying evals for AI agents")
rollout-recycle-isolation | recycle() code and test | scratchpad reset.py, passes (git reset only leaks ignored file + reflog commit; recycle clears both)
rollout-interview | restates the above | same
DONE 11 cards
