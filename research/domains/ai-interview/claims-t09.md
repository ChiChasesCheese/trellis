card id | claim | basis
aiq-train-gpu-memory | 16 B/param (2+2+4+4+4) mixed-precision Adam; 7B = 112 GB | arithmetic, python3; ZeRO paper K=12
aiq-activation-memory-formula | per-layer activation s·b·h·(34+5as/h) bytes, 16-bit, no parallelism; TP: 10+24/t; TP+SP: 34/t | Korthikanti et al. 2022 (Table 2); recomputed 7B example in python3; flash drops the 5as/h term (stated as approximation)
aiq-mixed-precision-loop | BF16 spacing 2^-7 near 1.0, FP16 2^-10; FP8 E4M3/E5M2, DeepSeek-V3 FP8 pretraining | format definitions; DeepSeek-V3 report (not re-checked online)
aiq-fp16-vs-bf16 | FP16 max 65504, min normal 6.1e-5, min subnormal 2^-24; BF16 range = FP32 | IEEE formats, python3
aiq-loss-scaling | GradScaler defaults 65536 / 2 / 0.5 / 2000 | PyTorch docs from memory (fairly sure)
aiq-activation-checkpointing | selective recomputation: ~5x less activation memory, >90% less recompute overhead | Korthikanti 2022 abstract, from memory (LESS SURE on exact figures)
aiq-training-monitoring | PaLM: restart ~100 steps before spike, skip 200-500 batches; z-loss ~1e-4 (PaLM); beta2 0.95 | PaLM paper, from memory (LESS SURE on numbers)
aiq-mfu | H100 SXM BF16 dense 989 TFLOPS; PaLM 46.2% MFU; Llama 3 405B 38-43% | NVIDIA spec; PaLM abstract; Llama 3 paper table (from memory, LESS SURE on range)
aiq-training-time-6nd | 6ND = 8.4e22, 57.6 h on 1024 H100 @40%; $2/GPU-h is an assumption; Llama 3 8B ~15T tokens | python3; Llama 3 release
aiq-checkpoint-resume | Young/Daly sqrt(2*delta*M) = 19 min with assumed MTBF 50k h/GPU, 16384 GPUs, 60 s write | assumptions stated on card; python3
aiq-collectives-cost | ring all-reduce 2(N-1)/N·S; NVLink 450 GB/s one-way H100; IB 50 GB/s per GPU | standard; NVIDIA H100 spec 900 GB/s bidirectional
aiq-ddp-allreduce | DDP bucket default 25 MB | PyTorch docs (bucket_cap_mb=25)
aiq-ddp-fsdp-zero | 7.5B/64 GPUs: 120 / 31.4 / 16.6 / 1.9 GB; ZeRO-3 1.5x comm; FSDP mode names | ZeRO paper; python3
aiq-fsdp-comm-cost | 3 collectives per layer = 3Ψ; HSDP inter-node 3.5 GB | python3; FSDP design
aiq-tensor-parallelism | 2 all-reduce per layer fwd, 2 bwd; example numbers | Megatron-LM; python3
aiq-pipeline-bubble | (p-1)/(m+p-1); 1F1B holds ≤p activations; interleaved bubble/v; zero-bubble B/W split | PipeDream/Megatron papers; python3
aiq-hybrid-parallelism | 175B: 8x16x8=1024, 96 layers/16 = 6 | arithmetic
aiq-3d-sizing-example | all per-GPU state numbers | python3
aiq-sequence-context-parallelism | CP via ring attention or all-gather KV; zigzag split; Llama-3-style all-gather CP not named on card | Liu 2023; general knowledge
aiq-mixtral-56b | Mixtral config (32 layers, h 4096, ffn 14336, 8 KV heads, vocab 32000), 46.7B / 12.9B | Mixtral paper; recomputed to 46.70B / 12.88B in python3
aiq-moe-router | Mixtral softmax over top-2 logits; DeepSeek-V3 256 routed / top-8; C(256,8)=4.1e14; Mixtral routing syntactic not topical | Mixtral & DeepSeek-V3 papers; python3 (LESS SURE: wording of Mixtral routing analysis)
aiq-moe-load-balancing | Switch aux loss α·E·Σ f·P, α=0.01 | Switch Transformer
aiq-moe-aux-free-balancing | DeepSeek-V3 bias-based balancing, γ not given on card; ST-MoE z-loss ~1e-3 | DeepSeek-V3, ST-MoE papers (LESS SURE: z-loss coefficient)
aiq-expert-parallelism | node-limited routing (≤4 nodes) in DeepSeek-V3; MegaBlocks dropless | papers from memory; EP comm numbers python3
aiq-moe-serving-vs-training | expected distinct experts E(1-(1-k/E)^B), uniform routing assumption; bandwidth 6.7 TB/s = 2x3.35 | python3; H100 SXM HBM3 3.35 TB/s
aiq-moe-vs-dense-choice | DeepSeek-V3 671B/37B; Qwen3-235B-A22B; 671 GB FP8 → 9 cards | model cards; python3. Book's "training budget > inference budget" criticised
aiq-distillation-vs-compression | 70B INT4 35 GB; student/teacher FLOPs 7.8x | python3
aiq-soft-hard-distillation | Llama 3.2 1B/3B pruned + 8B/70B logits; Gemma 2 2B/9B distilled, 27B from scratch; R1-Distill ~800k samples; Phi-3 synthetic data (book says Gemma teacher is Gemini: dropped) | model reports/blogs from memory (LESS SURE: Gemma 2 details)
