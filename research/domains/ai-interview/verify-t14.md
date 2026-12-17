# verify t14

card id | problem | fix
aiq-long-context-pretraining | implied Llama 3 raised RoPE base at the long stage; it used 500,000 from the start of pretraining | reworded; stage wording clarified
aiq-ntk-yarn | 1.14 / 1.21 could be read as the logit factor (it is the square root) | stated sqrt(1/t), logit factor 1.30 at s=4
aiq-hybrid-why | RWKV decay "position only" is true only for v4/v5 (v6 is data-dependent); MoE undefined | scoped to early versions; MoE defined
aiq-context-length | "128K prefill is attention-dominated" overstated (2nd/linear = 1.25, about 56%); GQA, prefill, TPOT undefined at first card | reworded with number; three one-clause definitions added
aiq-long-context-benchmarks | LongBench length "一万多词" imprecise (EN ~6.7K words, ZH ~13K chars) | reworded
aiq-ring-attention | "实际常见 128K/卡" unsupported; ideal-peak caveat missing | removed, caveat on achieved FLOPs added

Checked and left unchanged (confirmed): 328 GB 1M KV (10^6 tokens x 327,680 B), Jamba 1:7, 52B/12B, 256K, 4 GiB KV and 140K single-80GB, Mamba-2.8B config (state 10.5 MB, ratio 153x), PI ~1,000 steps, Linformer non-causal argument, NTK base 40,890, Wilson CIs, chunked prefill (scheduling only, no KV saving), NoLiMa (stated without figures), ring-overlap formula, H100 NVLink 450 GB/s one-way / IB 50 GB/s.

Claims weakened: none removed; Llama 3 stage lengths stay "如" examples only.
