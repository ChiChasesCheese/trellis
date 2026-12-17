# claims t07 (card id | claim | basis)

aiq-attention-quadratic | FLOPs ratio attention/(proj+FFN) = 4n²d / 24nd² = n/6d; d=4096,n=4K -> 1/6; parity at n=6d=24.6K | python3 arithmetic, 2 FLOPs per param per token
aiq-transformer-vs-rnn-cnn | 0.9^100 = 2.7e-5 | python3
aiq-transformer-vs-rnn-cnn | Mamba/RWKV aim at RNN-style inference with parallel training | standard knowledge
aiq-self-attention-steps | softmax([2,1,0]) = [.665,.245,.090] | python3
aiq-qkv-separate | Q=K gives symmetric score matrix (Wq=Wk -> X W Wᵀ Xᵀ) | linear algebra
aiq-qkv-separate | Reformer uses shared-QK for LSH attention | memory of the Reformer paper; MEDIUM confidence
aiq-qkv-separate | QK circuit / OV circuit framing | mechanistic interpretability literature (transformer circuits)
aiq-attention-scaling | Var(q·k)=d_k for independent zero-mean unit-variance entries; d_k=64 std 8 | derivation + python3
aiq-attention-scaling | softmax [8,0,0,0]=[.999,0,0,0], p(1-p)=.001; [1,0,0,0]=[.475,.175,.175,.175] | python3
aiq-attention-scaling | QK-norm used by ViT-22B, Gemma 3, Qwen3 | memory of model reports; MEDIUM confidence
aiq-attention-scaling | muP scales attention logits by 1/d instead of 1/sqrt(d) | memory of Yang et al.; MEDIUM confidence
aiq-multi-head | params same: h·(d·d/h)=d²; n² FLOPs same | arithmetic
aiq-multi-head | many heads prunable with little loss, few critical (induction heads) | pruning literature (Voita, Michel) in general terms
aiq-multi-head | Llama-3 8B: 32 q heads, 8 KV heads, 128 head dim, 32 layers; KV 128 KiB/token; 8K -> 1 GiB; MHA 4x | python3 + published config
aiq-masked-cross-attention | cross-attention in Whisper decoder, Stable Diffusion text conditioning | standard knowledge
aiq-transformer-block | PaLM parallel block ~15% faster training at scale | PaLM paper, from memory; MEDIUM confidence
aiq-ffn-role | FFN 8d² vs attention 4d² -> 2/3; Llama-7B per layer 202.4M, FFN 135.3M (66.8%) | python3
aiq-ffn-role | FFN as key-value memory | Geva et al. finding, described without citation
aiq-ffn-role | loss insensitive to d_ff/d_model over a wide range | Kaplan et al. scaling paper; stated qualitatively
aiq-swiglu | h=11008 = round(8/3·4096=10923) up to multiple of 256; 3·4096·11008=135.3M vs 2·4096·16384=134.2M | python3
aiq-swiglu | Llama-3 8B FFN dim 14336 = 3.5d | published config
aiq-swiglu | SwiGLU paper gives empirical not theoretical justification | Shazeer 2020
aiq-residual | 0.9^80 = 2.2e-4 | python3
aiq-residual | GPT-2 scales residual projection init by 1/sqrt(N) | GPT-2 paper
aiq-residual | middle/late layers can often be pruned with small perplexity cost | layer-pruning literature, stated generally; MEDIUM confidence
aiq-pre-vs-post-norm | post-norm large gradients near output at init needs warmup | Xiong et al. 2020 finding
aiq-pre-vs-post-norm | Gemma 2 uses pre+post norm around sublayers; DeepNorm trains 1000-layer models | model report / DeepNet paper; MEDIUM confidence
aiq-batchnorm-vs-layernorm | ViT and ConvNeXt use LayerNorm | architectures, standard
aiq-rmsnorm | RMSNorm paper reports 7%-64% speedup for the norm in its experiments | RMSNorm abstract; stated as norm-only speedup
aiq-rmsnorm | tanh(alpha·x) replacement for norm (2025) | "Transformers without Normalization" (DyT); MEDIUM confidence
aiq-why-positional-encoding | NoPE decoder-only models learn position via causal mask | Kazemnejad et al. 2023, stated qualitatively
aiq-pe-types | sinusoidal wavelengths 2π≈6.3 to 10000·2π≈62832 | python3
aiq-pe-types | sinusoidal extrapolates poorly in practice | ALiBi paper experiments, qualitative
aiq-absolute-vs-relative | T5 relative bias = per-head learned bias over bucketed distance | T5 paper
aiq-rope-rotation | cos 30°=.866 example; d=128: θ63=1.15e-4, period ≈54.4K tokens | python3
aiq-alibi | slopes 1/2..1/256 for 8 heads; penalties at distance 20 (slope 1/2)=10, 4096 (1/256)=16; e^-10=4.5e-5, e^-16=1.1e-7 | python3, ALiBi paper
aiq-alibi | FlashAttention supports ALiBi slopes | FlashAttention API
aiq-weight-tying | Llama-3 vocab 128,256 × 4096 = 525M; two copies 1.05B = 13% of 8.03B | python3
aiq-weight-tying | Llama 3.2 1B/3B tie embeddings, Gemma ties, GPT-2 ties, PaLM shares | model reports from memory; MEDIUM confidence (Llama 3.2)
aiq-weight-tying | d=2048 1B model: embedding 263M ≈ one fifth | python3 (fraction vs ~1.24B assumed)
aiq-param-count | Llama-7B 6,738,415,616 params; 12Ld²+2Vd = 6.70B; Llama-3 8B 8,030,261,248 | python3, matches published 6.7B/8.03B
aiq-param-count | 16 bytes/param Adam mixed precision (2+2+4+4+4) | ZeRO paper accounting
aiq-param-count | Mixtral 8x7B 46.7B total, 12.9B active | Mixtral paper
aiq-architecture-types | BERT masks 15% of tokens | BERT paper
aiq-decoder-only-won | 1/0.15 = 6.7× fewer targets | python3
aiq-decoder-only-won | zero-shot after pretraining: decoder-only best; after multitask finetune: enc-dec best | Wang et al. 2022 architecture/objective study; MEDIUM confidence
aiq-when-encoder-models | 7B/110M = 64× per-token FLOPs | python3
aiq-when-encoder-models | ModernBERT (2024): RoPE, gated FFN, 8K context | model release; MEDIUM confidence
aiq-llama-recipe | KV per token 128 KiB, 8K = 1 GiB | python3
aiq-llama-recipe | Gemma 3 mixes local and global attention layers | model report; MEDIUM confidence
aiq-llama-versions | version table (sizes, tokens, context, GQA, vocab, base 500000) | Llama 1/2/3/3.1 releases
aiq-llama-versions | 143 and 1,875 tokens/param; 94× of 20 | python3
aiq-llama-versions | Llama 3.2 added 1B/3B; Llama 4 uses MoE | releases; stated without figures
aiq-mistral-vs-llama | 32×4096=131,072 theoretical reach; rolling buffer 4096×128 KiB = 512 MiB | python3, Mistral 7B paper
aiq-mistral-vs-llama | later Mistral models dropped sliding window | v0.2 onward config; MEDIUM confidence
aiq-multi-token-prediction | Meta tried n=1..8, 4 heads best on code; up to 3× faster inference w/ 4-token | Gloeckle et al. 2024 abstract; book said "typically 8" (corrected); MEDIUM confidence
aiq-multi-token-prediction | DeepSeek-V3 MTP depth 1; 85–90% acceptance of 2nd token | DeepSeek-V3 report; MEDIUM confidence
aiq-multi-token-prediction | small models gain nothing/worse | MTP paper, qualitative
aiq-scaling-sizing | C=6ND; N=sqrt(C/120)=70.1B for 5.9e23; 15T/8B=1875; 7.2e23; T>3D | python3
aiq-scaling-sizing | d/L = 128, 102, 130 (405B: 126 layers, d 16384); d=(N·128/12)^(1/3)=4211 for 7B | python3 + published configs
aiq-scaling-sizing | Gopher 280B trained on ~300B tokens; Chinchilla 1.4T = 4.7× (book said 4×) | Chinchilla paper

## verification pass
aiq-multi-token-prediction | 4-token prediction up to 3x faster inference (abstract confirmed); 13B +12% HumanEval, +17% MBPP; "increasingly useful at larger sizes" | arXiv 2404.19737 abstract. n=1..8 / 4 best on code from the paper body, memory, kept as "通常最好"
aiq-multi-token-prediction | DeepSeek-V3 MTP depth 1, 2nd-token acceptance 85-90%, shared embedding/output head | DeepSeek-V3 report, memory (consistent with report text)
aiq-decoder-only-won | CORRECTED: zero-shot after pretraining only: causal decoder-only best; best overall = MLM-pretrained + multitask finetuned with non-causal visibility; >5B params, >170B tokens | arXiv 2204.05832 abstract
aiq-when-encoder-models | ModernBERT: 8192 ctx, RoPE, GeGLU, every third layer global else local 128 | HF ModernBERT blog
aiq-mistral-vs-llama | Mistral-7B-Instruct-v0.2 config: sliding_window null, 32768 ctx | HF config
aiq-llama-recipe | Gemma 3: 5 local : 1 global layers, local window 1024 | Gemma 3 report (search)
aiq-weight-tying | Llama 3.2 1B/3B tie embeddings (1B config true; 3B per torchtune default and NVIDIA table) | search; PaLM/Gemma/GPT-2 from memory, confident
aiq-qkv-separate | Reformer shared-QK confirmed from memory (needed so LSH buckets queries and keys together) | memory, high confidence
aiq-attention-scaling | QK-norm in ViT-22B, Gemma 3, Qwen3; muP attention scale 1/d | memory, high confidence; muP rationale reworded
aiq-transformer-block | PaLM parallel: ~15% faster at scale, no loss at 62B, small loss at 8B | PaLM paper, memory
