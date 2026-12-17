# claims t02 (card id | claim | basis)
aiq-pretrained-model-why | GPT-3 ~$4.6M compute, third-party estimate of GPU time | widely cited 2020 estimate; flagged as estimate on card
aiq-pretraining-data-mix | GPT-3 mix: CC 410B tokens/60%, Wikipedia 3B/3%; total ~499B; epochs 3 and 0.44 | GPT-3 paper table 2.2; python3 arithmetic (paper reports 3.4 for Wikipedia due to exact token count; card says ~3)
aiq-pretraining-data-mix | repeating data up to ~4 epochs ~ as good as fresh | Muennighoff et al. 2023 (scaling data-constrained LMs)
aiq-kaplan-scaling | exponents 0.076 / 0.095 / 0.050; N_opt~C^0.73, D~C^0.27; 10^-0.076=0.84 | Kaplan 2020 from memory; python3 for 0.84
aiq-kaplan-scaling | Kaplan vs Chinchilla gap attributed to param counting (embeddings), small-scale range, LR schedule | later reconciliation papers (Pearce&Song, Porian et al.); worded loosely. LEAST SURE
aiq-chinchilla | GPT-3 3.5T at 20:1, Gopher 280B/300B=1.07, Chinchilla 70B/1.4T; same compute as Gopher | python3; Hoffmann 2022
aiq-6nd-flops | 6*405e9*15.6e12=3.79e25; 16384 H100 x 400 TFLOPs -> 67 days (50% MFU 54 days) | python3; H100 BF16 dense 989 TFLOPs; MFU 35-50% typical
aiq-6nd-flops | attention term 12*L*d_model*ctx per token; recompute ~8ND | PaLM paper formula/standard
aiq-compute-optimal-overtraining | 15e12/8e9=1875 (94x of 20); 6ND=7.2e23; serve 1e14 tokens 2N=1.6e24; 70B/8B=8.75 | python3
aiq-compute-optimal-overtraining | overtrained models more sensitive to fine-tune/quantization | recalled 2025 paper (Springer et al.); worded as observed; LEAST SURE
aiq-three-axes-families | 235B-A22B FP8 235GB, 4-bit ~118GB | arithmetic
aiq-three-axes-families | Mixtral 46.7B total / 12.9B active | Mixtral paper
aiq-pretraining-frontier | RLVR/GRPO description; no model names or leaderboard claims | mechanism only (2026-12 web check returned only low-reliability sources, so no names used)
aiq-open-weight-vs-open-source | OSI Open Source AI Definition 1.0 (2024) requires data information, code, parameters | OSI; LEAST SURE on exact wording
aiq-open-weight-vs-open-source | Llama community license: 700M MAU clause, derived-model naming | Llama 3.x license text from memory
aiq-open-weight-vs-open-source | OpenAI gpt-oss open-weight, Apache 2.0 (2025-08) | recalled
aiq-closed-vs-open | $3/h, 2000 tok/s -> $0.42/M, 20% -> $2.08 (assumed values) | python3
aiq-model-selection-framework | 70B FP16 140GB, 8-bit 70, 4-bit 35; 8B 4-bit 4GB | arithmetic
aiq-base-vs-instruct | instruct less calibrated, less diverse than base | GPT-4 report calibration; known RLHF mode-collapse literature
aiq-kaplan-scaling | reconciliation: Pearce&Song 2024 (non-embedding params, small scale), Porian et al. 2024 (last layer cost, warmup, optimizer tuning) | abstracts fetched 2026-12 (verified)
aiq-compute-optimal-overtraining | Springer et al. 2025 abstract: more pretraining tokens, more sensitivity to modification incl. fine-tuning (verified); quantization via Kumar 2024 | quantization part from memory
aiq-open-weight-vs-open-source | gpt-oss-120b/20b, 2025-08-05, Apache 2.0 | web search (verified)
