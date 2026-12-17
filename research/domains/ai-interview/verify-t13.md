# verify t13 (card id | problem | fix)
aiq-top-p-min-p | tokens "the、a、my" appear from nowhere | replaced by "前 3 个"
aiq-top-p-min-p | "min-p stabler at high temperature" stated as fact; independent re-analysis finds the gain small and conditional | rewritten as reasoning plus disputed evidence, advice to test on own eval
aiq-70b-single-a100 | W8A8 leaves ~5 GB KV = 3.7 x 4K sequences, card said "一两条" | "约 3 条"; W8A8 defined in table
aiq-ptq-vs-qat | scale overhead "4.15-4.25" not matched to group size (128 -> 4.125, 64 -> 4.25) | stated per group size, zero-point extra
aiq-fp8-vs-int8 | FP8 tensor cores credited to "H100 and later" only (Ada has them) | wording corrected
aiq-w4a16-vs-w8a8 | B~78 model checked: correct as ideal roofline (valid for 39<B<156) but dequant cost, KV and activation traffic ignored | kept 78, labelled it an idealised upper bound, said real crossover is lower and why
aiq-speculative-decoding | "verify is as cheap as one" lacked the reason | added: spare compute while bandwidth-bound
aiq-speculative-when | "each round only 2-3 more tokens (about 3.4)" self-inconsistent | 3.4 tokens per round (gamma 4, alpha 0.8) vs 5x step cost
aiq-speculative-variants | EAGLE "3-4x" unsourced scope | EAGLE-2 3.05-4.26x, EAGLE-3 up to 6.5x, single request, benchmark-specific
aiq-chunked-prefill | hardware assumption not stated up front; 220 tokens described as chunk size though it is the step total | assumption line (2xA100 TP, 624 TFLOPS peak, 50%), 312T*0.1/(2*70B)=223 total tokens incl. decode
aiq-on-device | 50 GB/s bare; KV read ignored in speed ceiling; INT4 size ignores scales | labelled assumption with range, KV read noted, size 1.7-2 GB
aiq-tp-vs-pp-inference | all-reduce undefined | one-clause gloss
aiq-gqa | tensor parallelism used before defined | one-clause gloss
aiq-decode-biggest-lever | GQA and speculative decoding used before defined | one-clause glosses
aiq-mqa-mla | RoPE undefined | glossed
Checked unchanged (recomputed): temperature table, 33.5 MB / 35 / 17.5 / 10.4 ms, 320 KiB/token, 1.34 / 43 / 344 GB, 0.7 / 21 ms, 7B KV 512/128/16 KiB, 2,000-token prefill 1.8 s, 5.2 MB block, 1.84 s 4K prefill on 2xA100, 36% utilisation, MoE coverage 3/40/87%, Little's law 125, spec-decoding tokens 1.94/3.36/4.10 and speedups, 29 ms vs 143 ms, 4.6 PFLOPs / 14.7 s / 0.92 s / 150 steps, transfer 3/27/107 ms, routing 3.7/4.0, DeepSeek-V3 70 KB vs 320 KiB (4.66x), Llama 3.2 3B KV 112 KiB, 0.94 GB at 8K.
Weakened/removed claims: min-p high-temperature advantage (now disputed); EAGLE "3-4x" made batch-1 and per-version; phone bandwidth flagged as assumption.
Checked: no card mentions FlashAttention (moved to t14).
Unresolved: GQA 5% / mean-pooling and DeepSeek-V3 config rest on recalled primary sources (not re-fetched); "TP degree must divide KV heads" simplified (replication allowed above it, card says so).
