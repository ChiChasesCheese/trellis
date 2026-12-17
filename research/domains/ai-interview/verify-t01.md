# verify t01 (card id | problem | fix)

aiq-reading-leaderboards | saturation stated as "score gaps below noise" for GPQA/MATH/SWE-bench Verified; SWE-bench Verified is contested (near ceiling per some, not per others) | GPQA and MATH: effectively at ceiling; SWE-bench Verified: near ceiling plus contamination/flaw concerns; no figures, no noise claim
aiq-reading-leaderboards | MMLU, bf16, p95 used undefined | one-clause definitions
aiq-reading-leaderboards | Arena rename | confirmed by search: Chatbot Arena -> LMArena -> Arena (arena.ai, 28 Jan 2026); kept
aiq-lifecycle-stages | SFT and "verifiable reward" undefined | defined inline
aiq-lifecycle-stages | 6ND example had no live consequence and no assumptions | added GPU-time: 3.8e25 / (16000 x 989e12 x 0.4) = ~6e6 s = ~70 days, assumptions and ignored factors stated
aiq-lifecycle-stages | follow-up pointed to "that evaluation card" | replaced with the actual per-stage metrics
aiq-alignment-vs-task-tuning | "Qi et al. 2023" paper citation on card; F1/ROUGE/jailbreak undefined | citation turned into the finding; terms defined
aiq-stage-evaluation | "Chatbot 类" odd/outdated; drift undefined | arena 类; drift defined
aiq-leaderboard-blind-spots | CI for a difference of two models used single-model half-width (3.5) | difference half-width = 1.96*sqrt(2*0.8*0.2/500) = 4.96 ~ 5 pts; sample size for +-5 = ~492 (python3); red teaming defined
aiq-llm-basics | hallucination, parameter undefined at first use | defined
aiq-lm-eras-landscape | RNN, smoothing, fine-tune, eval undefined; emergent abilities | defined; emergence kept as contested, "no consensus on a real phase change"
aiq-interview-types | "2026 shapes" could read as data | stated as a summary of common practice, not statistics
Diagrams | 10 of 16 only restated a table or numbered list | removed from lm-eras, ml-vs-ai, role-overlap, ai-concerns, why-genai, prep-by-role, interview-types, project-story-star, leaderboard-blind-spots, reading-leaderboards; kept 6/16 = 37.5% (llm-basics loop, lifecycle, alignment, stage-evaluation feedback, first-product-decisions, staying-current loop)

## Weakened or removed
- "score gaps already below noise" at the top of GPQA/MATH/SWE-bench Verified (removed; not provable without figures)
- Qi et al. 2023 named on the card (finding kept, citation dropped)
- Completeness: Q1.7/1.8/1.9 sit in t07/t02/t13 cards, not here; all 10 t01 questions answered
