# claims t14 (card id | claim | basis)

aiq-context-length | 70B GQA (80 layers, 8 KV heads, d_head 128, FP16) = 327,680 B/token; 128K -> 42.9e9 B (~43 GB); 1M -> 328 GB | python3 recompute; config of Llama-2/3 70B
aiq-context-length | 4K -> 128K score matrix = 1,024x; 128K^2 = 1.7e10 | python3
aiq-context-length | attention FLOPs/token ~4nd vs linear layers ~2x params (Llama-70B: 1.71 GFLOPs/token/layer); crossover n ~52K (full) to ~104K (causal average) | python3 from d=8192, MLP 28672 (3 mats), GQA 8 KV heads; textbook FLOPs counting
aiq-lost-in-the-middle | U-shape in multi-doc QA, primacy/recency explanation | Liu et al. 2023 finding; the explanation is a hypothesis, worded "常见解释"
aiq-lost-in-the-middle | "even with noise docs, accuracy lower than relevant-only" | same study (multi-doc QA gold-only vs. distractors); no figure given
aiq-context-extension | Transformer-XL segment-level recurrence | original paper
aiq-long-context-pretraining | Llama 3: staged extension to 128K, ~800B tokens, RoPE base 500,000 (was 10,000 in Llama 2) | Llama 3 paper recall; LEAST SURE on 800B and staging detail
aiq-position-interpolation | PI: m' = m*L/L', ~1,000 steps fine-tune | PI paper (Chen et al. 2023) recall
aiq-ntk-yarn | NTK-aware base' = base*s^(d/(d-2)); d=128,s=4 -> 40,890 | python3; derivation: lowest freq scaled 1/s, highest unchanged
aiq-ntk-yarn | YaRN ramp: r=L/lambda; alpha=1, beta=32 for LLaMA; sqrt(1/t)=0.1 ln(s)+1 (s=4 -> 1.14, s=8 -> 1.21) | YaRN paper recall; python3 arithmetic; LEAST SURE on alpha/beta values
aiq-ntk-yarn | YaRN reaches 64K-128K with a few hundred steps | YaRN paper recall
aiq-sparse-attention | Mistral 7B window 4,096, 32 layers -> theoretical 131K receptive field | Mistral 7B paper; 32*4096=131,072
aiq-sparse-attention | Longformer = window+global; BigBird = window+global+random | papers
aiq-linearized-attention | n/d speedup: 128K/128 = 1000, 4K/128 = 32 | python3
aiq-low-rank-attention | Linformer K'=EK, E in k x n; non-causal / fixed-length / future leakage argument | derived from the definition (E mixes all positions)
aiq-mamba | Delta/B/C input-dependent, A fixed diagonal; Abar=exp(Delta A), Bbar~Delta B; Mamba-2 SSD with scalar A per head | Mamba / Mamba-2 papers recall
aiq-ssm-vs-transformer | Mamba-2.8B config d_model 2560, 64 layers, expand 2, N=16 -> state ~10.5 MB FP16; MHA 32-layer d=3072 KV 393,216 B/token, 4K -> 1.6 GB | python3; Mamba 2.8B config recall (LEAST SURE: exact config)
aiq-hybrid-why | Jamba block 1 attention : 7 Mamba, MoE every other layer | Jamba paper recall
aiq-jamba | 52B total / 12B active, 256K context, 32 layers = 4 blocks of 8, 8 KV heads x128 | Jamba paper recall; KV 4 layers*4096 B*262,144 = 4.29e9 B (4 GiB) vs 32-layer MHA 137 GB (128 GiB), ratio 32 | python3
aiq-jamba | 8-bit quantized fits a single 80 GB GPU for ~140K context | Jamba paper recall; worded "十几万" (LEAST SURE)
aiq-ring-attention | per-step FLOPs 4c^2 d, bytes sent 4c d_kv (FP16) -> c >= (F/B)(d_kv/d); H100 ~990 TFLOPs BF16, NVLink ~450 GB/s one way -> 2,198 tokens; IB 400Gb/s ~50 GB/s -> ~2e4 | python3; vendor specs
aiq-ring-vs-parallelism | Llama 3 long-context training uses all-gather based context parallelism (GQA makes KV small) | Llama 3 paper recall
aiq-ring-vs-parallelism | Ulysses: all-to-all, parallel degree limited by head count; TP beyond KV heads replicates KV | DeepSpeed-Ulysses paper; standard TP+GQA behavior
aiq-long-context-benchmarks | RULER: NIAH near-perfect, only about half of models claiming >=32K keep satisfactory performance at 32K | RULER abstract (Hsieh et al. 2024)
aiq-long-context-benchmarks | LongBench 21 datasets, 6 categories; LongBench v2 harder | LongBench papers
aiq-long-context-benchmarks | non-literal needle (no lexical overlap) drops faster than vanilla NIAH | NoLiMa finding, stated without figures
aiq-long-context-eval | Wilson 95% CI: p=0.9 n=50 -> 79-96%; n=200 -> 85-93% | python3
aiq-rag-vs-long-context | 200K prefill of 70B on 8xH100 at 40% MFU: 2*70e9*200e3/(8*989e12*0.4) = 8.8 s (linear part only) | python3
aiq-flashattention | 4,096^2 * 2 B = 33.5 MB per head per layer; HBM traffic O(n^2 d^2/M); FA-2 work partition, FA-3 Hopper async+FP8 | FA papers; python3

## verify pass
aiq-long-context-pretraining | Llama 3: 6-stage 8K->128K at end of pretraining, ~800B tokens; RoPE base 500,000 used from the start of pretraining (not changed at the long stage) | Llama 3 paper (arXiv 2407.21783) recall, checked consistent; card reworded
aiq-ntk-yarn | alpha=1, beta=32, sqrt(1/t)=0.1 ln s+1 confirmed (YaRN paper); logit factor 1/t = 1.30 at s=4; 400 steps for 64K, +200 for 128K | recall of YaRN paper; python3
aiq-ring-attention | c >= (F/B)(d_kv/d), 2,198 and 19,780 tokens | python3
