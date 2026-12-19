# x-ops-1 review (X20a, X20b, X20c, X24a, X24b, X21a, X21b, X21c, X23a, X23b)

## Coverage
| point | card |
|---|---|
| X20a 1, 2 (tokens per minute to worker count), 3, 8, 11 | aie-workers-vs-rate-limit |
| X20a 6 (control loop) | one-line rule in aie-workers-vs-rate-limit; full card owned by x-fleet-tasks / x-sched |
| X20b, X20c (owned by siblings), X24b (covered) | no card here |
| X24a 1 | hi-sdx-ob-correlation-id-through-queue |
| X24a 3, 5, 6 | hi-sdx-ob-stuck-operations-sweeper |
| X21a 2, 4, 6, 7, 8 | aie-fleet-cost-attribution |
| X21a 11 | aie-credential-per-job-identity |
| X21b 1, 2 (3 to 8 in Staff and follow-ups) | aie-bill-4x-decompose |
| X21c 1, 2, 3, 7 | aie-batch-cost-estimate-before-launch |
| X23a 3, 8, 9 | src-rcca-worked-example, src-rcca-corrective-actions |
| X23a 10, X23b 1 | src-on-call-automation-ladder |
| X23b 7 | src-ai-in-design-discussion |

## Findings
src-on-call-automation-ladder | wrong | said the SRE agent "replies in the alert thread"; the research says an eval task is built by the agent from one reply in the alert thread, not that the agent answers alerts there | reworded to the research's fact
hi-sdx-ob-stuck-operations-sweeper | weak | sweep code left an escalated row in UNKNOWN, so it would escalate on every pass | set state ESCALATED after escalate; table and run output unchanged
src-rcca-worked-example | style | meta sentence "下面用一个构造的事故走一遍前半" | replaced with "以下事故是构造的。"
aie-batch-cost-estimate-before-launch | unverified | SRE-agent line: 7.18 to 2.26, 1,156 to 153, retired duplicate agent plus noisy rules, 2026-10 | confirmed in research rows (X21, X26; post dated 2026-10-29, read in full by the research); 1,156 x 7.18 = 8,300 and 153 x 2.26 = 346 consistent; primary page not re-fetched (fetch denied); kept, dated
aie-batch-cost-estimate-before-launch | verified | p50/mean/bootstrap: a 20-point set with mean 1.825, p50 0.9 reproduces 0.895-3.08 at seed 1; 0.99^20 = 81.8%; data are not on the card, stated as approximate | none
aie-fleet-cost-attribution | verified | 2026-09 scheduler priority account to project to batch is in the research (post 2026-09-30); 1.9+1.4+1.9 = 5.2, waste 27%, 2.6 each recomputed; "通常" hedge on abandoned-call billing kept | none
hi-sdx-ob-correlation-id-through-queue | verified | 2026-05 rewrite wording matches research (no visibility; dashboard before first endpoint; post 2026-05-22) | none
aie-credential-per-job-identity | verified | code run: forged tenant gives bad signature, late gives expired | none
aie-bill-4x-decompose, aie-workers-vs-rate-limit, src-rcca-* | verified | 4.032, 3.36x, 1.45, 2.52, 66.7, 11.1, 10/s, 200, 12/15/40 min, 9,000, 6,210, 99.9999%, 99.9995%, 95.1% recomputed | none
src-on-call-automation-ladder | verified | 80% over 4 weeks labelled as an example; no company name; RCCA expansion is the standard one | none
Sceptic follow-ups for the weight-4 leaves (workers, stuck work, cost attribution, 4x bill, RCCA) are answered in the Staff bullets and folds. No pointers, company names or candidate content.
Gate: validate 0 errors (ai-eng, system-design, sr-craft); plain_style ok; phone_diagrams ok; check_mermaid 11/11; card_len prints nothing; term_order 0 for ai-eng and sr-craft.

DONE
