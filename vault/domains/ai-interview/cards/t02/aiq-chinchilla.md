---
id: aiq-chinchilla
node: t02.scaling-laws-kaplan-chinchilla
type: qa
step: 2
tags: [面试题, aiei::2.8, aiei::9.17]
---
## Q
**Chinchilla · 改变了什么，scaling laws 怎么指导训练决策**｜面试题 · 必会

Chinchilla 的结论是什么，为什么说 GPT-3 训练不足？实际训练一个大模型之前，团队怎么用 scaling laws 做决策？

## A
**一句话：** Chinchilla（DeepMind，2022）发现算力固定时，参数和数据应该**同比例增长**，约每个参数配 20 个训练 token。按这个标准 GPT-3 严重欠训练，行业从此把更多预算转向数据。

```
L(N, D) = E + A/N^α + B/D^β
C ≈ 6·N·D   每 token 约 6N FLOPs
minimise L  →  D ≈ 20·N

E 是不可约的 loss 下限。
```

**数字：**

| 模型 | 参数 | Token | Token/参数 |
|---|---|---|---|
| GPT-3 | 175B | 300B | 1.7 |
| GPT-3 的最优 | 175B | 3.5T | 20 |
| Gopher | 280B | 300B | 1.1 |
| Chinchilla | 70B | 1.4T | 20 |

Chinchilla 用和 Gopher 大致相同的算力，参数小到四分之一，在多数 benchmark 上更好。小模型推理还便宜得多。

**训练前怎么用（决策流程）：**

```mermaid
flowchart TD
  A[确定算力预算 C] --> B[跑多组小规模训练]
  B --> C[拟合 loss 曲面]
  C --> D[求最优 N 与 D]
  D --> E[外推到目标规模]
  E --> F[中间规模验证]
```

1. 用一批小模型、不同 N 和 D 的组合，各训到收敛，记录 loss。
2. 拟合 L(N, D)，在 C = 6ND（算力 = 6 × 参数量 × token 数）约束下求最优配比。
3. 外推到目标算力，同时用中间规模的实际训练点检查外推有没有偏。

**Staff 层：**
- **20:1 是近似值，不是定律：** 它依赖数据质量、tokenizer、学习率调度、是否重复数据。数据质量更高时最优 token 数会变，必须用自己的配置重拟合。
- **预算只管训练，不管推理：** Chinchilla 最优点最小化的是**训练**算力下的 loss。要服务大量流量，应当训更小的模型更久（overtraining：训练 token 远超 20 倍参数）。
- **数据成为约束：** 20 tokens/参数意味着万亿级模型要几十万亿 token，高质量文本接近用尽，这是合成数据和多 epoch 重复的动机。

<details class="pt" markdown="1"><summary>追问</summary>

- **Scaling laws 在 fine-tuning 或 RL 阶段还成立吗？** 有研究给出微调的规律，但 post-training 的算力-收益曲线没有预训练那样稳定，更多靠经验调。

</details>
