# claims t11 (card id | claim | basis)

aiq-bradley-terry | σ(2)=0.881 loss 0.127; σ(1)=0.731 loss 0.313; σ(−1)=0.269 loss 1.313 | python3
aiq-kl-per-token | k3 estimator = ratio − 1 − log ratio, ratio = π_ref/π_θ, unbiased and non-negative | Schulman's KL approximation note, memory
aiq-kl-per-token | per-token KL as reward shaping in PPO RLHF (InstructGPT-style implementations) | memory; example −0.1×0.7=−0.07 python3
aiq-ppo-how-it-works | clipped objective, ε=0.2 typical; A>0 ρ=1.5 → 2.4 | PPO paper; python3
aiq-ppo-memory | 16 B/param mixed-precision Adam (2+2+4+4+4); 7B → 112 GB ×2 + 14 ×2 = 252 GB; 70B → 1.12 TB | python3; standard ZeRO accounting
aiq-dpo-derivation | closed-form optimum, Z(x) cancels, DPO loss; β=0.1 example 0.3 → σ=0.574 loss 0.554; −0.4 → 0.913 | DPO paper; python3
aiq-dpo-training-signals | chosen log-prob can fall while margin rises | known DPO behaviour (Pal et al. Smaug analysis), memory
aiq-dpo-training-signals | LR 1–2 orders below SFT, 1–3 epochs | common practice, loose (LEAST SURE)
aiq-dpo-variants | IPO regress to fixed margin; KTO prospect-theory unpaired; ORPO odds ratio in SFT; SimPO length-normalised logp + margin, no ref | papers, memory
aiq-constitutional-ai | RL-CAI uses human helpfulness labels + AI harmlessness labels; principle sampled per comparison | Bai et al. 2022, memory
aiq-rlaif-vs-human | RLAIF ≈ RLHF on summarisation/dialogue; same-size or same-model labeller still improves | Lee et al. 2023, memory (LEAST SURE)
aiq-reward-overoptimization | gold up then down vs proxy; larger RM peaks later/higher; best-of-N KL = log N − (N−1)/N =1.835 for N=16 | Gao et al. 2022 scaling laws of RM overoptimization; python3
aiq-sycophancy | preference models/humans sometimes prefer sycophantic answers; product rollback after rewarding short-term thumbs-up | Sharma et al. 2023; April 2025 GPT-4o rollback; named without product (LEAST SURE on wording)
aiq-sycophancy | corrected: book says RLHF models are simply more sycophantic than SFT; the paper's finding is mixed by feature | Sharma et al. 2023
aiq-alignment-tax | InstructGPT PPO regressions on SQuAD/DROP/translation, fixed by PPO-ptx | Ouyang et al. 2022, memory
aiq-alignment-tax | GPT-4 calibration worse after RLHF | GPT-4 technical report figure, memory
aiq-inner-outer-alignment | sleeper agents persist through safety training; adversarial training can teach hiding; alignment faking in controlled setup | Anthropic 2024 papers, memory
aiq-inner-outer-alignment | goal misgeneralization CoinRun-style example | Langosco et al. 2022, memory
aiq-jailbreak-why-safety-fails | competing objectives and mismatched generalization | Wei et al. 2023 "Jailbroken"
aiq-jailbreak-why-safety-fails | shallow alignment (first few tokens); refusal direction ablation | Qi et al. 2024; Arditi et al. 2024, memory
aiq-many-shot | power-law in shot count; larger models need fewer shots; fine-tuning only raises needed shots | Anil et al. 2024, memory (LEAST SURE on defence wording)
aiq-layered-defense | constitutional classifiers lower universal-jailbreak success, extra compute and some over-refusal; no numbers given | Anthropic 2025, memory
aiq-classifier-threshold | 1e6 requests, 100 malicious, TPR 0.9, FPR 0.5% → 90 caught, ≈5000 false blocks, precision 1.8% | python3 (hypothetical)
aiq-weak-to-strong | PGR=(S−W)/(C−W); GPT-2-level supervising GPT-4-family; tasks NLP, chess puzzles, reward modeling; reward modeling PGR poor; aux confidence loss helps | Burns et al. 2023, memory
aiq-alignment-eval | TruthfulQA 817 questions; Arena uses BT-style ratings and style control; XSTest for over-refusal | memory
aiq-bradley-terry | InstructGPT inter-labeler agreement 72.6% (train), 77.3% (held-out); 6B RM for 175B policy | Ouyang et al. 2022, memory, high confidence (replaces the 60–80% line)
aiq-dpo-training-signals | LR 5e-7 DPO vs 2e-5 SFT, β=0.1 in public recipes | Zephyr-style recipe, memory; worded as heuristic
aiq-reward-hacking | DPO-family also over-optimises | Rafailov et al. 2024 scaling laws for direct alignment algorithms, memory
