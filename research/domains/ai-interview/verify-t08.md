# verify t08 (34 cards checked)

card id | problem | fix
---|---|---
aiq-data-annealing | 40M-token final stage and the 8B GSM8K +24.0% / MATH +6.4% were fused into one row; the gains come from a separate experiment that uses the GSM8K and MATH training sets in annealing; "final few percent" wrong (40M of ~15T is under 3 millionths) | split the two; 405B negligible kept with the paper's reason; added the 50%-trained 8B, 40B-token, 30% new-data annealing recipe for judging data; Polyak averaging attributed to LLaMA 3; contamination bullet replaced by what the 24.0% measures
aiq-heuristic-filters | C4 drops pages with fewer than 5 sentences (card said 3); lines need at least 3 words | fixed
aiq-pretrain-data-sources | FineWeb described as classifier-filtered (it is rules + dedup; FineWeb-Edu is the classifier subset) | rewrote FineWeb / DCLM / Nemotron-CC line
aiq-pretrain-data-sources | "web is over 90%" unsupported; synthetic share "small in pretraining" wrong for Phi and Nemotron-CC | web = 82% of GPT-3 raw pool; synthetic share varies (Phi mostly synthetic, Nemotron-CC ~1.9T of 6.3T)
aiq-pretrain-data-sources | Books3 stated loosely | pirated Bibliotik books, 2023 DMCA notice to host
aiq-mixture-ratio | "web over 90%" | 82% (GPT-3 raw pool)
aiq-deduplication | WIMBD share lacked its condition; FineWeb finding thin | WIMBD counts identical text; FineWeb: global dedup removed up to 90% of oldest snapshots, kept 10% of 2013-48 was worse than removed
aiq-quality-filtering | DCLM positive set vague | OpenHermes 2.5 + r/ExplainLikeImFive top posts, random web negatives, keep top ~10%
aiq-toxicity-filtering | Longpre finding overstated as one-sided; invented claim about English word lists on multilingual data | trade-off, 1.5B models, inverse filter advice; invented claim removed
aiq-token-budget-data-wall | 15% better compression gives ~13% fewer tokens, not 15%; stock estimate lacked interval and window | added 100T-1000T interval, 2026-2032 window, 15T is ~5% of the stock
aiq-web-cleaning-pipeline | WARC / WET used undefined | defined in one clause
aiq-wordpiece-vs-bpe | "equivalent to PMI" too loose | ratio inside PMI, log differs by a constant
aiq-oversampling-risks | contamination row belongs to the benchmark chapter | replaced with error amplification
aiq-multi-phase-training | LLaMA 3 long context "~800B" lacked six stages and the 40M annealing; "smaller learning rate" and RoPE-base claim not from LLaMA 3 | added both facts; RoPE base example is Code Llama 10,000 to 1,000,000

Re-run by script: BPE merges (u,g)20 (u,n)16 (h,ug)15 and "bugs" -> b ug s; WordPiece scores (g,s) 0.05, (u,g) 0.0278; Unigram 0.15 / 0.02 / 0.003; MinHash/LSH b=16,r=8 and b=20,r=5 at s=0.5/0.7/0.8/0.9 (6/61/95/100, 47/97/100/100), thresholds 0.707 / 0.549, std 0.035; temperature table and epochs; GPT-3 shares; vocab arithmetic (525M, 1.05 GFLOP, 7%, 13%); KV 128 KiB, 16 GiB; Llama 3 3.17 to 3.94 (24% more characters, 19.5% fewer tokens). All correct.

Weakened or removed: "over 90% web"; "synthetic is a small share in pretraining"; "English word list deletes more non-English"; "long-context stage uses a smaller learning rate"; "24.0%/6.4% come from the 40M-token stage".
Confirmed by search/paper text: WIMBD about 50% duplicates; FineWeb per-snapshot beats global; Llama 3 numbers and mix 50/25/17/8, 800B, 100K+28K; Villalobos ~300T; Longpre; DCLM; Books3.
Cross-chapter: aiq-tokenizer-effective-context (token arithmetic, KV per token) does not repeat t14/aiq-effective-context (lost in the middle, max vs effective); contamination only touched in the dedup one-liner.
