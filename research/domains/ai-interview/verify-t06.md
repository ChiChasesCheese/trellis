# t06 verify
card id | problem | fix
aiq-norm-layers | repeats t07 aiq-rmsnorm, aiq-batchnorm-vs-layernorm, aiq-pre-vs-post-norm | deleted (moved to ~/.local/state/trellis-removed-t06)
aiq-optimizer-memory | same 16 B/param accounting and 7B=112 GB as t09 aiq-train-gpu-memory; also wrong "gradient FP32 = 20 B" (is 18) | deleted; one bullet kept on aiq-adam (m,v, master FP32 reason, LoRA)
aiq-cross-entropy | per-token loss / tokenizer bullet duplicates t05 aiq-perplexity | bullet removed
aiq-cross-entropy-perplexity | opened with the equivalent-options reading t05 already teaches; 2^3.32 imprecise | lead rephrased to the geometric-mean derivation; 3.318
aiq-backprop | checkpointing and +1/3 compute (owned by t09) | cut to one clause
aiq-gradient-descent | grad accumulation re-taught (t09); critical batch size used undefined | one clause each
aiq-gradient-clipping | loss scaling undefined | one-clause definition
aiq-adam | spike effect on v described as "pollution" (v rises, step shrinks) | rewritten; memory bullet extended
aiq-activation-functions | FFN undefined; "GELU vs SiLU below seed noise" unsourced; Gemma unqualified | defined FFN; softened; Gemma 1 and 2 only
aiq-universal-approximation | theorem missing bounded-domain condition | added
aiq-learning-paradigms | first card had no worked example; RLVR overclaim | added same-sentence four-signal example; softened
aiq-rl-in-pipeline | policy undefined; verifier "hard to game", RLVR "main source" overclaims | defined; softened
aiq-other-losses | distillation/RLHF used undefined; InfoNCE 2e-5 -> 1.8e-5; reconstruction row | clauses added, numbers fixed
aiq-lr-schedule / aiq-lr-batch-size | warmup 1-5% vs 1-10% inconsistent; scaling-rule attributions | unified 1-5%; sqrt rule marked as starting point; Chinchilla wording
aiq-weight-init | simulation numbers not reproducible; ReLU "amplitude" is variance | rerun numbers; wording
aiq-overfitting | paper-name/year citation | replaced by finding name
aiq-dropout-weight-decay | vague Staff bullet; AdamW bullet repeated | replaced
aiq-training-loop | pointer "见 AdamW 状态", 7B vs 8B mismatch, MFU undefined | fixed
aiq-neuron-layer | 6ND undefined | defined
aiq-clm | "下面的 MLM" pointer | removed

Weakened/removed: RLVR "main driver"; GELU-vs-SiLU seed noise; verifier "hard to game"; Gemma beyond v2; Muennighoff name and year.
Unresolved: validate reports duplicate id aiq-effective-context between t08 and t14 (not t06).
