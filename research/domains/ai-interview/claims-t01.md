# claims t01 (card id | claim | basis)

aiq-llm-basics | decoder-only dominates general LLMs; encoder models still used for embeddings/rerankers | standard knowledge, qualitative
aiq-lm-eras-landscape | vocab 50k trigram contexts 50000^2 = 2.5e9 | python3
aiq-lm-eras-landscape | emergent abilities partly a metric artefact (contested) | Schaeffer et al. 2023, written as contested, no figure
aiq-lifecycle-stages | Llama 3.1 405B ~15.6T tokens, ~16K H100 (Meta paper); 6ND = 3.79e25; at 40% of 989 TFLOPs ~70 days | python3, assumptions on card
aiq-reading-leaderboards | Open LLM Leaderboard retired March 2025 | brief lessons (t05)
aiq-reading-leaderboards | Chatbot Arena -> LMArena -> Arena (28 Jan 2026, arena.ai) | web search, multiple sources agree
aiq-reading-leaderboards | GPQA, MATH, SWE-bench Verified saturated at top | brief lessons (t05) + web search (secondary sources); no figures stated
aiq-reading-leaderboards | 72B at 4-bit = 36 GB weights, does not fit a 24 GB card; 7B bf16 = 14 GB | python3; corrects the chapter's single-consumer-GPU claim
aiq-leaderboard-blind-spots | 500 items, p=0.8: single CI half-width 3.5 pts, difference of two models 5.0 pts; n~492 for +-5 | python3
aiq-leaderboard-blind-spots | 1M req x $0.002 vs $0.02 -> $2k vs $20k | python3; hypothetical prices
aiq-alignment-vs-task-tuning | fine-tuning an aligned model on benign data can weaken safety | Qi et al. 2023; qualitative only
aiq-first-product-decisions | $2/h x 720 h = $1,440; break-even at $1/M tokens = 1.44B tokens/month = 555 tok/s | python3; hypothetical prices, ignores utilisation/ops
aiq-interview-types | 2026 loop shapes (hands-on LLM round, eval design, agent/RAG design) | general observation, hedged "常见", no statistic
