# verify t07 (30 cards checked; all numbers recomputed with python3 / by hand)

card id | problem | fix
aiq-decoder-only-won | wrong fact: Wang et al. best-after-finetune was MLM-pretrained non-causal models, not "encoder-decoder" only | rewritten with scale and both conditions
aiq-architecture-types | wrong fact: Whisper listed under "restore erased spans" pretraining | removed from table, kept in use list
aiq-rmsnorm | wrong fact: bf16 x² "overflows" (fp16 does; bf16 loses precision) | fixed; softened "no measurable drop"; deleted 追问 that repeated BatchNorm card
aiq-pre-vs-post-norm | BERT-large is 24 layers; quality claim stated as fact; Norm undefined | 6 to 24; "commonly said"; one-clause definition
aiq-transformer-block | PaLM parallel: quality claim too loose | 62B no loss, 8B small loss
aiq-attention-scaling | muP reason misstated; one-hot undefined | reworded; defined
aiq-scaling-sizing | MoE sentence direction unclear | restated via C=6·N_active·D
aiq-self-attention-steps | first card of leaf lacked plain intro; pointer "下一个 leaf 展开"; unscaled scores in example | added plain paragraph (dot product, softmax, Wq/Wk/Wv, example), removed pointer
aiq-pe-types | pointer "见 ALiBi 一张"; ALiBi decline reason stated as fact | removed; "generally believed"
aiq-masked-cross-attention | encoder/decoder undefined; no diagram | one-clause definition + cross-attention diagram
aiq-residual | GPT-2 1/√N was per residual layer; no diagram | fixed; added identity-path diagram
aiq-multi-head | tensor parallel / all-reduce undefined | defined
aiq-absolute-vs-relative | attention sink undefined | defined
aiq-rope-rotation | symbol d clashed with dimension | L
aiq-when-encoder-models | 64x is "nearly two orders" | fixed; ModernBERT local/global added
aiq-llama-recipe | KV arithmetic repeated third time; Gemma 3 vague | shortened ratio; 5:1, window 1024
aiq-mistral-vs-llama | "later models" vague | v0.2 onward, sliding_window null
aiq-multi-token-prediction | "identical output" only true for greedy | "same distribution"
Merged: none.

Claims weakened/removed: PaLM quality "almost unchanged"; post-norm "better quality" now "commonly said"; ALiBi decline reason "generally believed"; RMSNorm "no measurable drop".
Unresolved: Meta "n=1..8, 4 best" not in abstract (kept from memory, MEDIUM); Llama 3.2 3B tie only via secondary sources.
