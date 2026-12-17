# verify t11 (card id | problem | fix)
aiq-rl-basics-for-llm | no worked number for policy / reward / advantage; GRPO named without a gloss | added example (P(巴黎)=0.6, reward 8, V=5, A=+3; reward 2 gives A=-3); GRPO glossed in one clause; "不改变梯度期望方向" -> unbiased wording
aiq-bradley-terry | "annotator agreement 六到八成" loose | InstructGPT figures: 72.6% training labelers, 77.3% held-out (~73%); "不可能远高于" -> "很难远高于"
aiq-bradley-terry | "不少做法让 RM 与 policy 同量级" contradicts InstructGPT (6B RM for 175B policy) | rewritten: small RM is workable, smaller RM is exploited sooner
aiq-kl-penalty | KL written with π_ref(x) (missing ·∣x) | π_ref(·∣x) in objective and expectation y~π_θ(·∣x)
aiq-kl-per-token | last-token line r_T = r_T(KL 项)+... circular | explicit -β(log π_θ - log π_ref) + r_φ(x,y)
aiq-rlhf-pipeline | reward hacking used before its leaf | one-clause gloss
aiq-dpo-training-signals | LR / epochs / β stated as rules | worded as heuristic; public recipe (DPO ~5e-7, SFT ~2e-5, β=0.1) added; β depends on data and reward scale; "更稳" -> "更接近 on-policy，通常更稳"
aiq-rlhf-vs-dpo | "DPO 用不上可验证信号" overstated (pairs can be built from a verifier) | rewritten: must be turned into pairs, binary signal squeezed into one comparison
aiq-constitutional-ai | follow-up "reasoning first improves consistency and quality" unsupported; RLAIF used in table before defined | now "task dependent, no clear gain in summarisation studies, measure agreement"; RLAIF glossed
aiq-reward-hacking | "online RL hacks faster than DPO" stated as fact | softened; DPO-family also over-optimises (direct-alignment scaling-law study)
aiq-reward-overoptimization | best-of-16 "hacking risk lower than RL at same gain" loosely worded | stated as the finding: at equal KL best-of-N gets higher gold score than RL (RL less KL-efficient)
aiq-sycophancy | Staff bullet said optimisation makes it heavier everywhere; contradicts mixed finding by behaviour type | rewritten: mixed by type, measure per type
aiq-alignment-tax | regression stated "相对 SFT"; PPO-ptx "大幅减小"; DPO "通常更温和" unsupported | "相对对齐前的模型"; "明显减小，没有完全消除"; DPO line neutral
aiq-alignment-why | jailbreak used before its leaf | one-clause gloss
aiq-alignment-eval | "裁判同源时偏向更强" ambiguous | judge favours its own style
aiq-many-shot | input classification/rewrite limitation was speculation | "only validated on known attack forms, retest after format change"
aiq-weak-to-strong | "gap larger -> less recovered" not confirmed | removed; overfit-to-weak-label sentence clarified; sycophancy link softened to "可能"

Formulas checked symbol by symbol (BT/RM loss, KL objective, PPO clipped objective with ratio, advantage, four-case table, DPO optimum, reward inversion, DPO loss): correct. The ∣ and ⇒ substitutions do not change meaning (∣ is conditioning; ⇒ appears only as "so/implies" in the sycophancy chain and the many-shot output line, never as a limit or mapping).
Recomputed (python3): σ(2)=0.881/0.127, σ(1)=0.731/0.313, σ(-1) loss 1.313; DPO β=0.1 margins 0.3 -> loss 0.554, -0.4 -> 0.913; PPO 1.5x2=3 vs 1.2x2=2.4; best-of-16 KL = ln16 - 15/16 = 1.835; classifier 90 caught, ~5,000 false blocks, precision 1.8%, 0.05% FPR -> 500; 7B 252 GB, 70B 1.12 TB / 2.24 TB + 280 GB; KL per-token example -0.07.
Claims weakened/removed: annotator range (replaced by the InstructGPT figure); DPO LR/epoch/β rules (heuristic); CoT-labelling benefit (removed); weak-to-strong gap trend (removed); DPO "milder alignment tax" (neutral); DPO "cannot use verifiable rewards" (softened).
Not web-checked, from memory with high confidence: Lee et al. RLAIF same-size labeller result; Anil et al. fine-tuning raises needed shots (not eliminates); Burns et al. PGR formula and tasks; Sharma et al. mixed by feedback type; Gao et al. BoN vs RL KL efficiency; Zephyr recipe LRs (lowest confidence, worded as "常见").
Cross-chapter: SFT/LoRA not taught; GRPO/RLVR one clause each (t12 owns); prompt injection kept to one table row and one Staff contrast (t03 owns).
