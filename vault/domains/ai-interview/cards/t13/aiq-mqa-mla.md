---
id: aiq-mqa-mla
node: t13.mqa-gqa-mla
type: qa
step: 2
tags: [面试题, aiei::13.7]
---
## Q
**MQA 与 MLA · GQA 之外的选择**｜面试题 · 追问

除了 GQA，还有哪些办法缩小 KV cache？MQA 和 MLA 各自怎么做，代价是什么？

## A
**一句话：** MQA 把所有 query head 压到共用 1 组 K、V，cache 最小但质量有损。MLA（Multi-head Latent Attention，DeepSeek-V2 提出）不砍 head 数，而是把每个 token 的 K、V 压成一个低维 latent 向量，只缓存它，attention 时再用矩阵还原出各 head 的 K、V。

```mermaid
flowchart TD
  A[token 隐状态] --> B[下投影成 latent]
  B --> C[缓存 latent]
  C --> D[上投影还原 K]
  C --> E[上投影还原 V]
  D --> F[各 head attention]
  E --> F
```

| | 每层每 token 缓存 | 代价 |
|---|---|---|
| MHA | 2 × 头数 × 头维度 | 最大 |
| GQA | 2 × KV 头数 × 头维度 | 质量略降 |
| MQA | 2 × 头维度 | 质量降得更多 |
| MLA | 一个 latent（外加一小段位置编码） | 多出还原的计算，实现复杂 |

**一个量级对比：** DeepSeek-V3 每层每 token 缓存约 576 个数（512 维 latent + 64 维位置部分），61 层、FP16：61 × 576 × 2 B ≈ 70 KB，是 LLaMA-70B（GQA，320 KiB）的约 1/4.7，而 V3 的 query head 有 128 个，比 LLaMA-70B 的 64 个多。

**Staff 层：**
- MLA 的巧妙在于还原矩阵可以「吸收」进 query 和输出投影：decode 时直接在 latent 空间里算 attention，不用真的还原每个 head 的 K、V，所以多出的计算量不大。
- 位置编码是难点：RoPE（旋转位置编码）依赖位置，不能和还原矩阵合并，所以 MLA 把一小段带 RoPE 的维度单独存。
- MLA 要在预训练时就设计进架构。已有 GQA 或 MHA 模型想换成 MLA，需要继续训练，不是推理时能开的开关。
- 选型：自己训新模型且上下文很长，MLA 的缩减幅度最大；用现成开源模型，只能接受它的 KV head 数，缩 cache 靠 KV 量化和 paging。
