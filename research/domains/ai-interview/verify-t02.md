# verify t02 (16 cards)

card id | problem | fix
aiq-kaplan-scaling | Kaplan-vs-Chinchilla reconciliation was loose (learning-rate schedule claimed) | rewritten to what the papers found: non-embedding parameter counting plus small scale (Pearce and Song); last-layer compute cost, warmup length, scale-dependent optimizer tuning (Porian et al.)
aiq-compute-optimal-overtraining | follow-up said "more sensitive to quantization and fine-tuning" without basis | now: longer pretraining makes the model more sensitive to parameter changes incl. fine-tuning (Springer et al. 2025, "catastrophic overtraining", OLMo-1B 3T vs 2.3T); quantization loss growing with tokens stated separately (Kumar et al. 2024 precision scaling laws, from memory)
aiq-open-weight-vs-open-source | table said strict open-source publishes training data | OSAID requires data information (not the data), code, parameters, plus four freedoms; table and Staff line fixed
aiq-open-weight-vs-open-source | Phi listed as publishing base checkpoints | removed (not sure)
aiq-open-weight-vs-open-source | Llama licence and gpt-oss vague | stated: Llama 3 700M MAU clause, derived models named starting with "Llama"; gpt-oss-120b/20b, Aug 2025, MoE reasoning, Apache 2.0 (web-checked)
aiq-chinchilla | "见 overtraining" pointer; 6ND used without gloss | pointer replaced by a one-clause definition; formula annotated "每 token 约 6N FLOPs"
aiq-6nd-flops | "active 参数" undefined | one-clause definition
Others (checked, no change): 6ND 3.79e25, 67 d / 54 d at 50% MFU; $0.42 and $2.08 per M token; 1,875 tokens/param = 94x; 7.2e23 vs 1.6e24; GPT-3 mix epochs 3 and 0.44; Kaplan exponents 0.076/0.095/0.050, 0.73/0.27; Mixtral 46.7B/12.9B; memory arithmetic.

Weakened or removed: Phi base checkpoints (removed); Kaplan-Chinchilla "learning-rate schedule" cause (removed); quantization claim now separate and unnamed; gpt-oss base-checkpoint status not asserted (search could not confirm); Wikipedia epochs left at "约 3" (paper: 3.4).
Merged: none. Order: no change needed.
