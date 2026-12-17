# claims t13 (card id | claim | basis)

aiq-decoding-strategies | temperature example 0.43/0.63/0.31 etc. | recomputed with python from p = .40 .25 .15 .08 .05
aiq-decoding-strategies | T=0 not bit-reproducible under batch-size changes | GPU float non-associativity; commonly observed, no source
aiq-top-p-min-p | thresholds/example sets | arithmetic; min-p behaviour from min-p definition
aiq-top-p-min-p | high temperature favours min-p over top-p | reasoning from definitions + min-p paper motivation; not measured here
aiq-structured-decoding | token-level mask precomputed per state; field-order effect on quality | common engine design (outlines/xgrammar); field order claim from public reports, soft
aiq-decode-time-hallucination | gains on TruthfulQA, unstable on long-form | DoLa and contrastive decoding papers; stated qualitatively
aiq-decode-memory-bound | 4096^2 FP16 = 33.5 MB; decode floors 35/17.5/10.4 ms | python; A100 2.0 TB/s, H100 3.35 TB/s
aiq-decode-biggest-lever | batch 32 x 128K KV = 1.4 TB | python
aiq-latency-metrics | 50-100 ms TPOT fluid, >200 sluggish; TTFT p95 < 1 s | common serving guidance, rule of thumb
aiq-kv-long-context | 1M ctx = 344 GB; 128K read ~21 ms at 2 TB/s | python
aiq-gqa | GQA uptraining uses ~5% of original pretraining compute, mean-pooled KV heads | GQA paper (Ainslie et al. 2023), from memory
aiq-gqa | TP degree above KV head count forces KV replication | standard vLLM/Megatron behaviour
aiq-mqa-mla | DeepSeek-V3 cache = 512 latent + 64 rope dims per layer, 61 layers, 128 query heads | model config from memory (kv_lora_rank 512, qk_rope_head_dim 64, 61 layers) -- LEAST SURE
aiq-mqa-mla | MLA weight-absorption into q and out projections | DeepSeek-V2 paper
aiq-kv-architecture-scaling | 7B config 32L/32 heads/128 dim sizes | python
aiq-kv-serving-management | 60-80% waste with contiguous alloc; 16 token blocks; 5.2 MB block for 70B | vLLM paper figures + python
aiq-ptq-vs-qat | group-scale overhead 4.15-4.25 bit/weight | python (16-bit scale (+4-bit zero) per 128)
aiq-ptq-vs-qat | QAT advantage mainly at <=3 bit | general literature, soft
aiq-fp8-vs-int8 | E4M3 max 448; H100 FP8 dense ~1979 TFLOPS | NVIDIA H100 datasheet / OCP FP8 spec, from memory
aiq-gptq | update rule with H = 2XX^T, H^-1; 128-256 calibration samples | GPTQ paper
aiq-awq-vs-gptq | ~1% salient channels; scaling folded into previous op; AWQ less calibration-overfit | AWQ paper
aiq-activation-quantization | SmoothQuant s_j = max|X_j|^a / max|W_j|^(1-a), a=0.5 | SmoothQuant paper
aiq-w4a16-vs-w8a8 | crossover B ~78, ridge points 39/156 | python; A100 312 TFLOPS FP16, 624 TOPS INT8, 2.0 TB/s; ignores dequant cost
aiq-pruning | 2:4 sparsity needs Ampere+ sparse tensor cores, ~2x theoretical | NVIDIA docs
aiq-continuous-batching | utilisation 36% example | python
aiq-tp-vs-pp-inference | 2 all-reduce per layer, 160 per token for 80 layers | Megatron-style TP
aiq-moe-inference | DeepSeek-V3 671B total / 37B active; expert coverage formula | model card from memory; formula python (uniform routing assumption)
aiq-1000-users | Little's law capacity sketch | python; assumptions stated on card
aiq-speculative-decoding | acceptance min(1,p/q), residual norm(max(0,p-q)), expected tokens and speedup formula | Leviathan et al. 2023, python
aiq-speculative-when | B=64 example 29 ms vs 143 ms | python, ignores dequant and kernel efficiency
aiq-speculative-variants | EAGLE 3-4x speedups reported | EAGLE papers, from memory -- LEAST SURE
aiq-chunked-prefill | 4.6 PFLOPs, 14.7 s on 2xA100 at 50%, chunk 220 tokens for 100 ms | python
aiq-disaggregation | transfer times 3/27/107 ms for 1.34 GB | python; NVLink 450 GB/s per direction approx
aiq-serving-frameworks | TGI in maintenance mode since Dec 2025 | web search 2026-12 (GitHub README notice reported by several sources)
aiq-on-device | 3B INT4 1.5 GB; 50 GB/s phone bandwidth; Llama 3.2 3B 28 layers, 8 KV heads, head dim 128 | python; config from memory -- LEAST SURE (bandwidth is an assumption)
aiq-model-routing | cost arithmetic 3.7 / 4.0 | python, normalised unit costs
VERIFIED 2026-12 (t13 verify pass):
aiq-mqa-mla | DeepSeek-V3: 61 layers, 128 heads, kv_lora_rank 512, qk_rope_head_dim 64 (576 numbers/layer/token = 70,272 B FP16; ratio to LLaMA-70B 4.66) | model config.json recalled consistently; arithmetic python
aiq-on-device | Llama 3.2 3B: 28 layers, 8 KV heads, head dim 128 -> 112 KiB/token | config recalled; arithmetic python; 50 GB/s labelled as assumption (flagship phones about 50-85 GB/s peak)
aiq-speculative-variants | EAGLE-2 3.05-4.26x (EMNLP 2024), EAGLE-3 up to 6.5x; batch 1 | web search 2026-12
aiq-gqa | uptraining ~5% of pretraining compute, mean-pooled heads | GQA paper (Ainslie 2023), consistent with memory
aiq-top-p-min-p | min-p high-temperature advantage disputed | web search: critique arXiv 2506.13681 finds advantage small and conditional
aiq-fp8-vs-int8 | H100 SXM FP8 3,958 TFLOPS with sparsity = 1,979 dense; E4M3 max 448 | NVIDIA datasheet / OCP spec
aiq-serving-frameworks | TGI maintenance mode 2025-12-11 | web search (HF Endpoints docs + README banner)
aiq-w4a16-vs-w8a8 | B=78 crossover re-derived: W4A16 time max(0.5/2T, 2B/312T), W8A8 max(1/2T, 2B/624T); equal at 2B/312T = 1/2T -> B=78 (valid only for 39<B<156) | python; ideal roofline, dequant ignored (now stated on card)
aiq-chunked-prefill | 312T x 0.1 s / (2 x 70B) = 223 tokens per step incl. decode tokens; 2048 chunk 0.92 s | python; assumption 2xA100 TP, 50% utilisation (now stated)
