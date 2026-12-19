# x-ops part 1 claims (card id | claim | basis)

aie-workers-vs-rate-limit | limits 4,000 RPM, 2M ITPM, 400k OTPM; 3,000 in / 600 out tokens; 20 s per call: all constructed example numbers; arithmetic (66.7, 11.1, 10/s, 200 workers, 400 at 40 s) recomputed with python3 | own arithmetic
aie-workers-vs-rate-limit | 99% x 3 independent attempts = 99.9999%; five in a row 99.9995%; 0.99^5 = 95.1%; 3x3x3 = 27 | own arithmetic; unit file X20a point 8
aie-workers-vs-rate-limit | spend-cap 429 carries no Retry-After | existing card aie-rate-limit-429-retry-fallback (Anthropic rate-limit docs read there)
aie-workers-vs-rate-limit | retry budget 10% of first attempts | existing card bagu-retry-4-layered-retry-budget
hi-sdx-ob-correlation-id-through-queue | published rewrite 2026-05: no visibility into in-flight / partial / silent-failed operations; operations dashboard built before first endpoint live | agent_questions.md X24 row (mc-contracts); primary page returned HTTP 403 to my fetch, not re-read
hi-sdx-ob-correlation-id-through-queue | baggage carries only the id, not URLs or tenant names | unit file X24a "known problems" (cdn-content reliability-tracing-baggage-privacy)
hi-sdx-ob-correlation-id-through-queue | code runs (contextvars bind across queue hop) | scratchpad corr.py / c2.py executed
hi-sdx-ob-stuck-operations-sweeper | table and sweep() reproduce run output (J2 -> SUCCEEDED, J3 retried with same key, J4 escalated) | scratchpad sweep.py asserts pass
aie-fleet-cost-attribution | scheduler priority inherited account -> project -> batch (published 2026-09) | agent_questions.md X21 row (mc-sched); primary not re-read
aie-fleet-cost-attribution | worked batch: 1.9 + 1.4 + 1.9 = 5.2, waste 1.4 = 27%, 2 done, 2.6 each; SQL runs on sqlite | scratchpad attr.py output (5.2, 1.4, 2)
aie-fleet-cost-attribution | price units (100/10/125/500 per M tokens) are hypothetical, not provider prices | constructed; unit file open fact 7
aie-credential-per-job-identity | HMAC token mint/verify; forged claim -> bad signature, late -> expired | scratchpad tok.py executed
aie-bill-4x-decompose | 1.6 x 1.5 x 1.4 x 1.2 = 4.032; 16,000x15x8,400 = 2.016e9 vs 6e8 = 3.36x; (15+1)/(10+1) = 1.45; 4.03/1.6 = 2.52 | python3 -c
aie-batch-cost-estimate-before-launch | Terminal-Bench 2.0: "costs anywhere from one to a hundred dollars" per full run; "almost 100 million tokens on a single task"; most trials under 20 minutes, fewer than 25 model calls, fewer than 10 million tokens; extreme: up to 2 hours, hundreds of calls | arXiv 2601.11868v1 (Figure 5 text, Figure 10 caption), fetched 2026-12-18
aie-batch-cost-estimate-before-launch | pilot of 20 costs: p50 0.90, p90 2.00 (nearest rank), max 14, mean 1.825; bootstrap 10,000 resamples seed 1: 5%-95% of mean 0.895-3.075; 0.99^20 = 81.8% | python3 computation on constructed data
aie-batch-cost-estimate-before-launch | SRE agent cost per alert $7.18 -> $2.26, monthly alerts 1,156 -> 153, after retiring a duplicate agent and tuning noisy alert rules | agent_questions.md X21/X26 rows (mc-sre); primary returned 403, not re-read; 1,156 x 7.18 = 8,300 and 153 x 2.26 = 346 (consistent periods)
src-rcca-worked-example | made-up incident; 14:10/14:22/14:25/14:50 -> 12/15/40 min; 600/min x 15 = 9,000; x0.69 = 6,210 | own arithmetic
src-rcca-worked-example | on-call engineers close incidents with a written root cause and post-mortem; "RCCA" = root cause and corrective action | agent_questions.md X23 row (posting, mc-sre); term not defined on any page the research read (open fact 8)
src-rcca-corrective-actions | field list = union of the two existing postmortem cards; actions marked one-off vs removes-a-class | unit file X23a
src-on-call-automation-ladder | SRE agent replies in the alert thread; each closed incident with RCA becomes an offline eval; cost per alert $7.18 -> $2.26 | agent_questions.md X23/X26 rows (mc-sre), primary not re-read
src-on-call-automation-ladder | 80% / 4 weeks promotion threshold is an example, said so on the card | constructed
src-ai-in-design-discussion | no company facts; practice described from general engineering sense | unit file X23b point 7 (absent in vault); no source

DONE 11 cards
