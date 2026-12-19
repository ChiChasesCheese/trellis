# industry part 2 review (IN14-IN26), verifier

Primary source re-read (1 fetch): arXiv 2601.14242v3 (APEX-Agents) for the token figures.

## Coverage
| point | card |
|---|---|
| IN14 1,2,3 | ind-hd-calibration |
| IN15 1-4 | ind-hd-misuse |
| IN16 1,2,4,6 ; 3,5 | ind-hd-matching ; ind-hd-matching-scale |
| IN17 1,3,5,6 ; 2 | ind-hd-fraud (point 4 AlgorithmWatch not taught, unopened) |
| IN18 1-4 ; 5-7 | ind-hd-qc-pipelines ; ind-hd-qc-bottleneck |
| IN19 1-6 | ind-hd-task-routes |
| IN20 1,2,4,6,7 (3 stated as not public) | ind-hd-harness |
| IN21 1-3 | ind-hd-payouts |
| IN22 4,5,7,8 | ind-hd-security-feature |
| IN23 1-4 | ind-hd-insourcing |
| IN24 1,3,4,5 | ind-hd-synthetic |
| IN25 1-5 | ind-hd-concentration |
| IN26 1-3,5 | ind-hd-labor-law |

## Findings
ind-hd-concentration | wrong | said the second incident was 2026-12 and attributed the Google pause to it flatly; incident was late 2026-11, sources split on cause | corrected date, stated two sources tie it, another says unrelated, cause unconfirmed
ind-hd-labor-law | wrong | one-liner called the 30-40% a "毛利" (gross margin) | reworded to the share the platform keeps of gross revenue
ind-hd-security-feature | unverified | uv exclude-newer / pnpm minimumReleaseAge named without meaning | checked uv 0.13 help locally (exclude-newer exists, date cutoff); pnpm key is real in pnpm 10.16+, not testable here (pnpm 12 installed, key unset); added one-clause meanings
ind-hd-security-feature | style | 821 chars over the 800 gate | trimmed the Staff metrics bullet
ind-hd-harness | unverified | 20.4B / 2.6B token totals | paper confirms figures are per-run means over 3,840 trajectories per model (480 tasks x 8); noted on card
ind-hd-concentration | style | "来源：" tripped plain_style | reworded
ind-hd-qc-bottleneck | unverified | Scale 2025 facts | match industry.md 4.3 (BI via AOL, medium); kept, labelled medium
ind-hd-labor-law | ok | ABC test elements and r=10% example | ABC matches California law; example labelled illustrative; 6/40, 7/30 recomputed
All other numbers recomputed (pass-rate table, 490 breakdown, OpenSWE per-env, 6000/295, 614x0.91, 2.5-3.3x, 40/1440 and 94%): correct.
Gate: validate 0 errors, plain_style, phone_diagrams, check_mermaid, card_len pass; no terms.yaml for industries.

DONE
