# x-know part 2 review (X28b, X29c, X29b, X29a, X31a, X31b, X32a, X32b)

## Coverage

| leaf point | card |
|---|---|
| X28b 2, 6, 7, 8, 9 | aie-search-baseline-75min (failure classes table is in the keyword card; ablation row table, hold-out split, 75-minute table, recall vs NDCG follow-up, no-labels follow-up) |
| X28b 2 (failure classes of keyword search) | aie-search-keyword-recall-failures, aie-search-analyzer-toy-recall |
| X29b 1, 2, 3 | cc-algorithms-sorting-complexity-and-bound |
| X29b 4, 5, 8, 9 | cc-algorithms-sorting-lower-bound-and-stability |
| X29b 6, 7 | cc-algorithms-counting-subsequences-permutations |
| X29a 1, 2, 9 | cc-algorithms-noisy-comparator-majority, cc-algorithms-noisy-comparator-hoeffding-and-bias |
| X29a 3 | cc-algorithms-noisy-comparator-hoeffding-and-bias |
| X29a 4 | cc-algorithms-paid-comparator-sort-cost, cc-algorithms-adaptive-votes-and-top-k |
| X29a 5, 7, 8 | cc-algorithms-adaptive-votes-and-top-k (model stated), hoeffding card (7), adaptive card (8) |
| X29a 6 | cc-algorithms-noisy-comparator-simulation |
| X31a 1-5, 8 | cc-round-formats-ai-take-home-defence, cc-round-formats-ai-take-home-scoring |
| X31b 1 (joining sentence), 2, 9, 6 line | aie-th-llm-pipeline-cache-failover |
| X31b 3 | aie-th-clean-dedup-cluster |
| X31b 5 | aie-th-ari-nmi-cluster-eval |
| X31b 4 | aie-th-rag-refactor-di (added by the verifier; the writer had skipped it) |
| X29c, X32a, X32b | covered by existing cards, nothing to write |

## Checks done
Recomputed with python: majority 0.972 / 0.99144 / 0.999109; m=15 error 3.4e-5; Hoeffding 14.4 and 38.1; n log2 n = 9,966; 85.6 wrong comparisons; 19 votes give 3.9e-6 (target 5e-6); lead rule 1/(1+9^6) = 1.9e-6 and expected 7.5 votes, now also simulated (200,000 walks: 7.50 votes, 0 errors); p95 miss percentile 91.7; Little 200 / 90 / 150; 499,500 and 9,500 pairs; merge sort 17 for n = 8 and 8,967 for n = 1,000; mean inversions over all 8! orders 14; log2 8! = 15.3. Re-ran the simulation card code: 0.47 / 0.63 / 0.735 / 1.00 and 7,061 / 21,738 / 40,339 / 164,403 (card rounds 0.735 to 0.74). Ran the token-bucket code: 25 calls take 0.40 s. scikit-learn: RI 0.667, ARI 0.242, NMI 0.516; singletons ARI 0.0, NMI 0.558. Re-read the field guide page: 2-7 days, 2-4 hours, 45-90 minute defence, one company allows AI, none bans it, the 30/30/25/15 rubric, the PDF CLI with two offers, the six assignment specs: all match.

## Findings

aie-search-keyword-recall-failures | weak | the toy recall table (0 / 0.25 / 0.75 / 1.00) could not be reproduced: the card printed the analyzer but not the documents and queries; also 291 words (validator warned) | moved the experiment to a new card aie-search-analyzer-toy-recall with the 4 documents and 4 queries on it; ran it, the table is exact
aie-search-keyword-recall-failures | style | attributes a rule to "Elasticsearch 文档" (a pointer to a source) | reworded as a general rule
aie-search-baseline-75min | unverified | ablation table reads like a measurement | already labelled 示例数字，不是实测 on the card; left as is
aie-search-keyword-recall-failures | unverified | fuzzy matching, index versus query synonyms, field weighting, rebuild after an analyzer change are general search engineering, no source | kept: standard and not numeric; the only fact tied to a source (same rules on the query string) is stated as a rule
aie-th-llm-pipeline-cache-failover | wrong | Little's law stated with the p95 target as if it were the stay time, and called "上限估计" | defined with mean stay time; 2 s is the p95 target so 200 is a conservative upper bound
aie-th-llm-pipeline-cache-failover | unverified | p95 = 91.7th percentile of misses assumes every hit is faster than every miss | derivation checked (0.4 + 0.6q = 0.95); the assumption is now said on the card
aie-th-llm-pipeline-cache-failover | style | "见回退设计的那张卡" pointer | removed, replaced with a content line
aie-th-clean-dedup-cluster | style | "见去重那张卡" pointer | replaced by what differs here (embedding candidates versus MinHash)
aie-th-rag-refactor-di | missing | X31b point 4 (RAG refactor: characterise, then dependency injection, tests with fakes) had no card; the unit file counts only a mention of dependency injection | wrote the card (code and tests run)
cc-algorithms-adaptive-votes-and-top-k | unverified | lead rule error and 7.5 votes were formula only | simulated, matches (7.50 votes, 0 errors in 200,000); quickselect O(n) stays textbook and the card states the error model it assumes
cc-algorithms-noisy-comparator-simulation | style | 0.735 shown as 0.74 | acceptable rounding, left
cc-round-formats-ai-take-home-defence | unverified | unit file says 48-hour take-home | the guide says 2-7 days and 2-4 hours of work; the card follows the guide, correct. The unit file line should be corrected, not the card
cc-round-formats-ai-take-home-defence | ok | AI policy line | matches the guide (one company allows AI, none bans it)
all | gate | validate (ai-eng, code-core) 0 errors; plain_style, phone_diagrams, check_mermaid, card_len, term_order (ai-eng) pass; code-core has no terms.yaml | pass

DONE
