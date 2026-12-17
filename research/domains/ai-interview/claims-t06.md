# t06 claims (card id | claim | basis)
aiq-activation-functions | GELU(1)=0.841, SiLU(1)=0.731, GELU(-3)=-0.004, SiLU(-3)=-0.142; 0.25^10≈1e-6 | python computed
aiq-activation-functions | Llama SwiGLU; Gemma 1 and 2 use approximated GeGLU (Gemma 1 and 2 technical reports, web-checked); Gemma 3+ not claimed; gated FFN hidden ≈ 8d/3 keeps ~8d² params | checked
aiq-universal-approximation | XOR with h1=relu(x1+x2), h2=relu(x1+x2-1), y=h1-2h2 | hand-verified on 4 points
aiq-transformer-layer-types | d=4096: attn 4d²=67M, FFN 8d²=134M, V=128000 embedding 524M | python computed
aiq-learning-paradigms | RLVR softened to 'an important driver of reasoning gains' | no sourced share
aiq-mlm-vs-clm | BERT 80/10/10 masking rule; ~15% positions | BERT paper, from memory
aiq-cross-entropy | logits [3.2,1.1,0.4,-0.5,0.9] -> p_mat 0.764, loss 0.269; ln128000=11.76, ln32000=10.37 | python computed
aiq-cross-entropy-perplexity | exp(2.3)=9.97; 1% per 0.01 loss; 1e-6 token over N=1000 -> x1.014 | python computed
aiq-other-losses | KL(P||Q)=0.0851, KL(Q||P)=0.0920; InfoNCE tau=0.05 examples 1.8e-5 and 0.34 | python computed
aiq-gradient-descent | (θ-3)² trajectory 0,0.6,1.08,1.464; lr 1.1 diverges 6.6,-1.32,8.18 | python computed
aiq-backprop | x=1,w1=2,w2=3,t=1: dL/dw2=20, dL/dw1=30; checkpointing ≈ +1/3 compute | hand computed; 1/3 is the standard figure (extra forward on 3x)
aiq-sgd-momentum | beta 0.9 sequence 1,-0.1,0.91,-0.181; limit 10 | python computed
aiq-adam | first step update ≈ lr for any gradient scale | computed
aiq-adam | Lion one state, Muon orthogonalised matrix update | general knowledge, kept generic
aiq-adamw | decay ratio 1000x example; exp(-3)=0.05 over 1e5 steps at constant lr | python computed
aiq-adam | 16 B/param (2+2+4+4+4) in one bullet; full accounting lives in t09 | recipe dependent, stated
aiq-lr-schedule | cosine table values; WSD described generically; Chinchilla note that cosine cycle must match training length | python; Hoffmann 2022 (from memory)
aiq-lr-batch-size | linear scaling (Goyal 2017, SGD, ImageNet, with warmup); sqrt rule for Adam-type (SDE analysis, Malladi 2022); critical batch size grows during training (gradient noise scale, McCandlish 2018) | knowledge, stated as starting points
aiq-weight-init | simulated 10 layers n=1000: 1.08e10, 8.7e-11, 1.18; ReLU with 1/n -> 2^-10 | numpy run
aiq-weight-init | residual output scaled by 1/sqrt(2L) | GPT-2/nanoGPT convention
aiq-overfitting | repeating data up to ~4 epochs ≈ fresh data | Muennighoff et al 2023, from memory
aiq-rl-in-pipeline | GRPO removes the critic, not the reward source (book said it removes the reward model: corrected) | Shao 2024
aiq-training-loop | 6ND=7.2e23; 989 TFLOPs H100 BF16 dense peak, 40% MFU -> 5.06e5 GPU-h; 3.75M steps at 4M tokens | python; spec from memory
aiq-weight-init | numpy rerun seed 0: 9.75e9, 9.75e-11, 0.975; ReLU 1/n 9.77e-4 | rerun in verify
aiq-other-losses | InfoNCE example 1.84e-5 (was 2e-5) | rerun
