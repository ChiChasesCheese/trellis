# x-know part 1 review (X27a, X43a, X34a, X36a, X35a, X30a, X30b, X28a)

## Coverage

| leaf point | card |
|---|---|
| X27a 1,2,3,9 | aiq-rl-task-delivery-loop |
| X27a 8 | aiq-rl-task-quality-product (marked as industry reasoning) |
| X27a 12 | aiq-rl-task-delivery-loop (Staff 层, first bullet) |
| X27a 4-7,10,11 | existing cards (taught) |
| X43a 1-7 | aie-bi-three-benchmarks-spoken (table, 30-second order, five questions, SE and 0.75^3 computed) |
| X34a, X30b | covered by existing cards, nothing to write |
| X36a 2,4,7,9 | aie-fw-build-vs-buy-spoken, aie-fw-loop-and-seam |
| X36a 3 | aie-fw-build-vs-buy-spoken (upgrade churn, qualitative) |
| X35a 1,4 | aie-memory-four-kinds-scoring |
| X35a 7,8 | aie-memory-cross-conversation-design |
| X35a 9 | aie-memory-extract-json |
| X35a 10 | aie-memory-cross-conversation-design (注入) |
| X30a 9, 10 first clause, 13 | rounds-ai-assisted-senior-bar |
| X30a 11 last clause | rounds-ai-assisted-senior-bar (重构 line) |
| X28a 1,2,3,5,7,8 | msd-classic-expert-matching-overview, eval-market |
| X28a 4,10,12,13 | eval-market |
| X28a 6,9 | msd-classic-expert-matching-fairness-explain |
| X28a 11 | eval-market (虚假资料) |
| X28a assembly | msd-classic-expert-matching-spoken |

## Checks done
- Recomputed: group-of-8 advantage 2.646 / -0.378 (ratio 7.0); decay 0.887, 0.431, 0.027; SE 1.79 pts; 0.75^3 = 0.42; 1.536 GB; 30,000 pairs/s x 0.2 ms = 6.0; 60/200, 33/150, ratio 0.733; 450/85 = 5.3, 450/44 = 10.2; 4,578 x 4 = 18,312.
- Re-fetched the Google Cloud post (4,578 R2E, 4 x, 44-85 s, 7.5 min, 4/8/16 rollouts, warming trade-off all confirmed) and the Anthropic evals page and candidate guidance page.
- Ran the loop code with fake models (step limit, one tool call then answer, tool error as observation) and the extract/validate code (retry then success; permanent failure raises): pass.
- Gate: validate 0 errors in ai-eng, ai-interview, low-level-design, ml-system-design; plain_style ok; phone_diagrams ok; check_mermaid 9/9; card_len --over 800 empty; term_order ai-eng, sr-craft 0; ai-interview was 2 (see below), now 0.

## Findings
aie-bi-three-benchmarks-spoken | unverified | "from about 40% to over 80%": the Anthropic page says 40% in one place and 30% in another ("started at 30% this year") | spoken line now says "三四成涨到超过 80%"
rounds-ai-assisted-senior-bar | wrong | quoted "Be transparent about your AI use" and "No AI assistance unless..." as exact Anthropic text; the page says "Be transparent." and "This is all you-no AI assistance unless we indicate otherwise" (live interviews) | quotes replaced with the page wording; Perplexity and OpenAI wording matches the research file (not re-fetched, second-hand)
aiq-rl-task-quality-product | wrong | "一次作弊得到的更新比任何一次诚实尝试都大" is not what the arithmetic shows (the other 7 are failures in the same group) | rewritten: cheater's positive update is 7 times each failure's negative update (2.65 / 0.38)
aiq-rl-task-delivery-loop | weak | attributed within-group reward comparison to the Google post; the post only gives 4, 8, 16 rollouts per task | text now attributes the count to the post and the comparison to GRPO
msd-classic-expert-matching-spoken | weak | said "evaluation before modelling" but the time table puts evaluation at 27-34 min, after ranking | one-liner and opening script reworded to match the table
aiq-rl-task-delivery-loop, aiq-rl-task-quality-product | style | term_order gate: 'verifier' and 'advantage' used before taught | defined in place at first use
msd-classic-expert-matching-fairness-explain | unverified | EU AI Act date 2027-12-02 taken from an existing card, not re-checked against a primary source | left as is, flagged
msd-classic-expert-matching-overview | ok | 0.2 ms and 300 req/s are labelled as assumptions on the card | none
aie-memory-four-kinds-scoring | ok | Park et al. details (0.995 per hour since last retrieval, 1-10 importance, min-max, weights 1) match the paper | none
aie-fw-* | ok | framework feature lists are from the vendors' docs; churn is stated qualitatively | none
rounds-ai-assisted-senior-bar | ok | "own recommendation" labelled; Cerebras sentences paraphrased, not misquoted | none
Note | existing | ai-literacy cards still cite the stale 30%-broken Pro recommendation and `aiq-swe-bench` never mentions Verified's retirement (already reported in the unit file) | not edited

DONE
