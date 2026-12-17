---
id: aiq-transformer-layer-types
node: t06.transformer-transformer-layer-types
type: qa
step: 1
tags: [面试题, aiei::6.3]
---
## Q
**Transformer layers · 各层类型与职责**｜面试题 · 必会

Transformer LLM 里有哪几种层？各自负责什么？参数主要在哪？

## A
**一句话：** 一个 token 先经 embedding 变成向量，然后重复经过 N 个 block（每个含 attention、FFN、normalization），最后用输出投影得到词表上每个 token 的原始分数 logits。

```mermaid
flowchart TD
  A[token ID] --> B[Embedding 查表]
  B --> C[Attention 混合上下文]
  C --> D[FFN 逐位置变换]
  D --> E{还有 block?}
  E -->|是| C
  E -->|否| F[输出投影得 logits]
```

| 层 | 作用 |
|---|---|
| Embedding | 按 token ID 查表，得到 d 维向量，没有矩阵乘 |
| 位置信息 | attention 本身不知道顺序，要注入位置，现多用 RoPE（按位置旋转 Q 和 K） |
| Attention | 每个 token 按相关度加权读取前面 token 的信息 |
| FFN | 两层 MLP，对每个位置独立计算，先升维到约 4d 再降回 d |
| Norm | 把每个 token 的向量缩放到稳定范围 |
| 输出投影 | d 维变成词表大小 V 的 logits |

**参数量算一遍（d = 4096，FFN 升到 4d，不用 gated）：**
- Attention 四个矩阵 Q、K、V、O：4d² ≈ 67M
- FFN 两个矩阵：2×d×4d = 8d² ≈ 134M
- 所以一个 block 里 FFN 约占 2/3，attention 约占 1/3
- 词表 V = 128,000：embedding 矩阵 128,000×4096 ≈ 524M，输出投影同样大

**Staff 层：**
- **Weight tying：** 输出投影复用 embedding 矩阵，省下一份 V×d。小模型省得显著（参数少，embedding 占比高），大模型占比小，现在多数大模型不 tie。
- 用了 GQA（多个 query head 共享一组 K、V）时，K、V 矩阵变小，attention 参数低于 4d²；上面的 1/3 是上限估计。
- 推理时 embedding 和 FFN 是读权重的 memory-bound 操作，attention 还要读 KV cache，各自的瓶颈不同。
