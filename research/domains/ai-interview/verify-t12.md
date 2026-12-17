# verify t12 (card id | problem | fix)
aiq-compute-optimal | said larger budget should go to deeper search; Snell et al.: beam search wins at small budgets and on medium/hard questions, best-of-N catches up at large budgets and on easy ones, revisions suit easy ones | Staff bullet rewritten; "极难" branch now bigger model or external feedback
aiq-test-time-scaling | 14x (FLOPs-matched vs larger model) and 4x (vs best-of-N) could be read as one comparison | added one clause separating them
aiq-grpo-how | "PPO can catch up after tuning GAE" overstated; searched text supports only: lambda 0.95 PPO clearly worse than GRPO on MATH (small DeepSeek-Coder-V2-Lite model), sensitive to lambda | reworded; clip eps "0.1-0.2" widened to 0.1-0.28
aiq-grpo-variants | "1/|o|" inside a table cell breaks the markdown table | worded as "按自己的长度平均"
aiq-error-propagation | 0.99^50 = 60.5%, card said 61% | now 60%
aiq-reasoning-landscape | no 2026 model | added Claude Opus 5 (2026-07-24, effort setting), confirmed on anthropic.com/news/claude-opus-5; other 2026 models only third-party/conflicting, not added
aiq-reasoning-benchmarks | o3 91.6% setting | added "no tools"
Checked unchanged: python3 7B x16B=112 GB, 1-0.7^8=94.2%, 1-0.95^16=56%, 0.95^10/20=0.60/0.36, 0.9^(1/20)=0.9947, 0.01x1.2=0.012, 1/30=3.3 pts, 16 x 2000=32,000.
Formulas checked symbol by symbol: GRPO advantage and clipped objective with 1/G, 1/|o_i|, min/clip, beta KL, KL estimator pi_ref/pi - log(pi_ref/pi) - 1; GAE delta and (gamma lambda)^l sum; UCT Q/n + c sqrt(ln N/n); pass@k-style 1-(1-p)^N. No Unicode substitution changed meaning.
Confirmed from memory, high confidence: R1 table (R1-Zero AIME 15.6->71.0, maj 86.7; R1 79.8 / MATH-500 97.3; Qwen-32B RL 47.0 vs distill 72.6; Distill-7B 55.5), 600k+200k SFT, Nature Sept 2025 and ~$294k RL cost, Lightman 78.2 vs 72.4 (N=1860), Baker et al. 2025, July 2025 CoT monitorability position paper, rStar-Math MCTS data generation, DAPO (clip-higher, dynamic sampling, token-level loss, overlong shaping, no KL), Dr. GRPO (drops length and std), GSPO (sequence-level ratio, MoE), o3 AIME24 91.6.
Weakened/removed: PPO-matches-GRPO claim (now only "lambda-sensitive, worse at default"); "budget up -> search deeper" (corrected).
Cross-chapter: RLHF/PPO/DPO only one clause each; no t11 material re-taught.
