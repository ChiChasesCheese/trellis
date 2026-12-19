# industry part 1 review (IN01-IN13), verifier

Primary sources re-read (2 fetches): Anthropic reward-hacking post; OpenAI SWE-bench Verified post.

## Coverage
| point | card |
|---|---|
| IN01 1,2 (eight layers, thread) | ind-hd-ladder |
| IN01 3,4 (InstructGPT, why environments) | ind-hd-ladder-env |
| IN02 1-6 | ind-hd-demand |
| IN03 1,3,4,5,6 | ind-hd-pricing-models |
| IN03 2,7,8 (bands, Mercor billing, 95/0.65) | ind-hd-pricing-bands (placement fee 30% left off, unverified) |
| IN04 1-8 | ind-hd-money, ind-hd-money-read |
| IN05 1-5 | ind-hd-numbers-market, -vendors, -conflicts |
| IN07 1-4 | ind-hd-env |
| IN08 1,3,4,5 | ind-hd-grader |
| IN09 | ind-hd-rollout (64/128 usable-task line owned by IN14, not here) |
| IN10 1-5 | ind-hd-hacking |
| IN11 | none by design |
| IN12 1,3 ; 2,4,7,8 | ind-hd-bench-verified ; ind-hd-bench-trust |
| IN13 2,3 | ind-hd-agreement |

## Findings
ind-hd-bench-trust | wrong | "Pro defect types: first three also appear in the Verified audit" has no source (different taxonomies) | replaced with a line saying the two classifications differ and cannot be added
ind-hd-bench-verified | weak | follow-up said the 38.3/61.1 overlap was "necessarily" 31.1 points; OpenAI gives no base and "flagged" may differ from "filtered" (severity 2-3) | rewritten as a conditional reading with both assumptions stated. Other numbers (1,699, 93, 68.3, 38.3, 61.1, 500, 539) match the OpenAI post
ind-hd-hacking | verified | step ~65, ~0.9 at step 100, misalignment <0.1 to ~0.45 match the post's chart alt text (prose has no numbers); card already says chart reading | no change
ind-hd-pricing-models | style | header said seven models, table has six | now six
ind-hd-money | style | "上面三家" positional pointer | names the three vendors
ind-hd-money-read | unverified | 7.6亿 end-2025 run rate is a Sacra estimate (low) shown unlabelled | label added; 0.69B arithmetic matches research
ind-hd-demand | style | "出处" wording on the card (rule 1) | rephrased to 证据类型 / 来源
ind-hd-grader | style | "见下" pointer cell | replaced with content
ind-hd-ladder-env | weak | "这证明..." overclaims from InstructGPT result | softened and marked 推理
ind-hd-numbers-vendors / -market / -conflicts | verified | all figures and dates match industry.md / company.md; 614/1.7=361, 20/0.8=25, 20/0.6=33, 20/3=6.7 recomputed | no change
ind-hd-rollout | verified | 8x8x480=30720, 36.7/13.4=2.74 | no change
Gate: validate 0 errors (warnings only for cards owned by other parts); plain_style ok; phone_diagrams ok; check_mermaid ok; card_len silent; term_order not applicable (no terms.yaml for industries).
DONE
