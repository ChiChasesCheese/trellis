# x-know part 2 claims (X28b, X29c, X29b, X29a, X31a, X31b, X32a, X32b)
card id | claim | basis
aie-search-baseline-75min | method: eval script first, classify failures, recall before rerank, one change at a time, hold-out queries, 75-minute plan | agent_questions.md X28 (prac-m-onsite: 75 min, auto-graded, baseline search engine); steps are standard engineering, untagged in the research
aie-search-baseline-75min | ablation table numbers (0.62/0.41 ... 0.80/0.58, 20/45/145 ms) | ILLUSTRATIVE, marked on the card as examples, not measured
aie-search-baseline-75min | sqrt(0.6*0.4/100) = 4.9 points | python3 -c
aie-search-baseline-75min | rerank 50 pairs x 2 ms = 100 ms; 45 -> 145 ms | assumption stated on card, arithmetic only
aie-search-keyword-recall-failures | recall 0 -> 0.25 -> 0.75 -> 1.00 on 4 docs / 4 queries | scratchpad a.py, ran; code on card is the same
aie-search-keyword-recall-failures | analyzer: lowercase, stemming (foxes->fox), synonyms (jump/leap), same rules on query string as index | elastic.co analysis-overview page fetched 2026-12-18 ("apply the same tokenization and normalization rules to the query string"); page does not name char filter/tokenizer/token filter on that page
aie-search-keyword-recall-failures | typo = edit-distance fuzzy matching; synonym index-time vs query-time trade-off; field weighting; rebuild index after analyzer change | general search engineering, no source read (marked in unit file as open fact 10)
cc-algorithms-sorting-complexity-and-bound | reversed n=8: 28 inversions; average over all 8! = 14; merge sort worst 17 comparisons = n log2 n - n + 1; log2(8!) = 15.3 -> 16; 10! = 3,628,800 | scratchpad b.py, ran
cc-algorithms-sorting-complexity-and-bound | stable: merge, insertion; unstable: quicksort, heap; counting O(n+k), radix O(d(n+k)); bogosort n! expected shuffles for distinct items | textbook
cc-algorithms-counting-subsequences-permutations | [a,b,c] 7 subsequences, 6 permutations; [1,1,2] 3 permutations, 7 by position, 5 by value; 2^20-1 = 1,048,575; 20! = 2.43e18 | scratchpad b.py, ran
cc-algorithms-noisy-comparator-majority | majority of m votes at p=0.9: 0.972, 0.99144, 0.997272, 0.999109, 0.999966; hoeffding m>=14.4 -> 15 for delta 0.01 | scratchpad c.py, ran; Hoeffding bound exp(-2m(p-1/2)^2) textbook
cc-algorithms-noisy-comparator-majority | position bias fix: randomise order and compare both orders | general; same idea as existing card aie-judge-biases-exam (swap order)
cc-algorithms-paid-comparator-sort-cost | n log2 n = 9,966 (~10,000); 85.6 expected wrong comparisons at 0.00856; delta/N = 5e-6; exact m = 19, Hoeffding 38.1 -> 39; costs 190,000 / 390,000 | scratchpad c.py, ran
cc-algorithms-paid-comparator-sort-cost | lead-of-d rule: error 1/(1+9^d), d=6 -> 1.9e-6, expected votes d/0.8*(1-2err) = 7.5 -> 75,000 | gambler's ruin + Wald identity; c.py output; NOT cross-simulated
cc-algorithms-paid-comparator-sort-cost | quickselect expected O(n); top-100 under gap-dependent model needs votes near boundary | textbook / reasoning, not simulated (card says which model)
cc-algorithms-paid-comparator-sort-cost | merge sort comparisons 8,967 = n log2 n - n + 1 | python3 -c
cc-algorithms-noisy-comparator-simulation | top-100 found 0.47/0.63/0.74/1.00 and calls 7,061/21,738/40,339/164,403 for m=1,3,5,19, mean of 20 seeds | scratchpad d.py, ran; code on card is d.py
cc-algorithms-noisy-comparator-simulation | 200,000 sims of 5-vote majority = 0.9915 vs exact 0.99144; SE 0.0002 | scratchpad c.py sim_vote (seed 1: 0.991495)
cc-round-formats-ai-take-home-defence | deadline 2-7 days, 2-4 h actual work, 45-90 min defence "often more important than the code itself"; only 1 company allows AI in take-homes, none bans; evals-first red flag; double time estimate; configurable PDF CLI two offers; weighted rubric 30/30/25/15; criteria list | ai-engineering-field-guide interview/questions/06-home-assignments.md (cloned, read 2026-12-18); medium confidence. NOTE: unit file says "48-hour"; the guide says 2-7 days, card follows the guide
aie-th-llm-pipeline-cache-failover | targets 100+ req/s, p95 < 2 s, >40% hit | field guide 06-home-assignments.md (gh-zuneko assignment), labelled as the assignment's targets
aie-th-llm-pipeline-cache-failover | 100 x 2 = 200 in flight; 60 req/s = 3,600/min; 60 x 1.5 = 90 vs 100 x 1.5 = 150; overall p95 = miss p91.7 (1-0.05/0.6) | python3 -c; provider latency 1.5 s is an ASSUMPTION on the card
aie-th-clean-dedup-cluster | 1,000 products, 4 vendors, vendor token-bucket limits, AI duplicate detection; ARI/NMI question-dedup pipeline | field guide 06-home-assignments.md (gh-rokomari, gh-krisp)
aie-th-clean-dedup-cluster | ARI [-0.5,1], ~0 on random, symmetric/permutation invariant; NMI = MI/mean(H(U),H(V)), not chance-adjusted, grows with cluster count | scikit-learn clustering docs fetched 2026-12-18
aie-th-clean-dedup-cluster | true [0,0,0,1,1,1] vs [0,0,1,1,2,2]: RI 0.667, ARI 0.24, NMI 0.52; singletons: ARI 0.00, NMI 0.56; hand ARI (2-1.2)/(4.5-1.2) | scratchpad e.py + sklearn run
aie-th-clean-dedup-cluster | 499,500 pairs; 50 blocks x 190 = 9,500; 5% = 475 | python3 -c; block size and uncertain share are ASSUMPTIONS marked on card
aie-th-clean-dedup-cluster | token bucket code, 25 calls rate 50 burst 5 -> 0.40 s | scratchpad f.py, ran twice
X29c, X32a, X32b | no card written, per unit file (covered) | unit file
CARD SPLITS (cards were split to stay under 250 words): cc-algorithms-sorting-complexity-and-bound (insertion, merge, quicksort) + cc-algorithms-sorting-lower-bound-and-stability (bound, bogosort, stability, counting/radix); cc-algorithms-noisy-comparator-majority + cc-algorithms-noisy-comparator-hoeffding-and-bias (claims of the old majority card apply: Hoeffding 14.4 -> 15, biased comparator order swap); cc-algorithms-paid-comparator-sort-cost (fixed votes, union bound 19/39) + cc-algorithms-adaptive-votes-and-top-k (lead rule 75,000, top-100 model statement); cc-round-formats-ai-take-home-defence + cc-round-formats-ai-take-home-scoring (README table, criteria, weights 30/30/25/15 from the field guide); aie-th-clean-dedup-cluster (layers, token bucket) + aie-th-ari-nmi-cluster-eval (ARI/NMI, sklearn docs, hand ARI).
aie-search-analyzer-toy-recall | toy recall 0.00/0.25/0.75/1.00 on the 4 docs and 4 queries now printed on the card | verifier ran the card code
aie-th-rag-refactor-di | characterisation tests first, dependency injection, fakes; code and tests run | general engineering; verifier ran the code
DONE 17 cards
