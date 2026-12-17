# verify t09 (card id | problem | fix)
aiq-moe-serving-vs-training | repeated t13 aiq-moe-inference (experts-read table), little on the training side | table cut to one formula clause; added tokens-per-expert arithmetic (training 125k vs decode 2 vs ridge ~300 tokens, B~9,400), assumptions stated
aiq-mixed-precision-loop | "H100 之后" FP8 (H100 itself has it); 16 B/param bullet repeated memory card and t06 aiq-adam | "H100 起"; bullet cut to one clause
aiq-collectives-cost | latency term α(N-1) wrong for ring all-reduce | 2(N-1) steps, one α each
aiq-checkpoint-resume | MTBF assumption unanchored | added Llama 3 405B 54-day snapshot: 419 unplanned interruptions (~3.1 h)
aiq-training-monitoring | PaLM recipe next to "Adam beta2" implied PaLM used Adam; QK-norm undefined | noted PaLM used Adafactor; QK-norm glossed
aiq-activation-memory-formula | checkpointing used before its leaf | one-clause gloss
aiq-causal-lm-labels-loss | gradient accumulation used before its leaf | gloss
aiq-gradient-accumulation | DDP and pipeline parallelism used before defined | glosses
aiq-mfu | TP/FSDP/straggler used before defined | plain wording
aiq-loss-scaling | all-reduce before defined | gloss
Checked unchanged (recomputed in python3): ZeRO 120/31.4/16.6/1.9 GB, ring all-reduce 24.5 GB / 54 ms / 0.49 s, FSDP 36.75 vs 24.5 GB, HSDP 3.5 GB, bubble table (42.9/15.8/17.9/<5% at m>=58, interleaved 8.6%), Mixtral 46.70B/12.88B, 93.4 GB, expert counts 7.2/57/163/252, 3.8/14 ms, C(256,8)=4.1e14, Young/Daly 1,138 s, 6ND 8.4e22 / 57.6 h / 59k GPU-h / 307 d / $118k, distillation 1.8e22 vs 1.4e23 (7.8x), T-scaling 3.2/1.8, activation 3.25/0.57/18.3/1.07 GB, SP/TP 218/71 MB, CP 512/64 MB, EP 59 MB / 7.5 GB / 0.15 s, TP 134 MB / 235 MB / 75 GB / 0.17 s, 3D sizing 17.5/48.1/30.6 GB, MFU 34%/39%, logits 8.4 GB, data 33 MB/s, 671 GB -> 9 cards.
Confirmed: Korthikanti abstract (5x activation memory, >90% less recompute overhead; fetched). From memory, high confidence, not re-fetched: PaLM restart ~100 steps/skip 200-500 batches, PaLM z-loss 1e-4, ST-MoE 1e-3, PaLM 46.2% MFU, Llama 3 38-43%, Gemma 2 2B/9B distilled and 27B scratch, Llama 3.2 1B/3B pruned from 8B + 8B/70B logits, DeepSeek-V3 (256 routed + 1 shared, top-8, <=4 nodes, bias balancing, 671B/37B).
Weakened/removed: none. Cross-chapter: t13/t06 overlaps trimmed to one clause.
