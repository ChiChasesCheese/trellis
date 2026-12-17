---
id: aiq-pe-types
node: t07.positional-encoding
type: qa
step: 2
tags: [面试题, aiei::7.14]
---
## Q
**Positional encoding · 有哪几类、各加在哪**｜面试题 · 必会

常见的 positional encoding 有哪几类？分别加在模型的哪个位置？

## A
**一句话：** 两大类：**加在输入上**（sinusoidal、learned absolute，只在第一层加一次）和**进到 attention 里**（relative bias、RoPE、ALiBi，每一层都参与）。

```mermaid
flowchart TD
  P[位置编码] --> I[加在输入 一次]
  P --> A[进 attention 每层]
  I --> S[sinusoidal 固定]
  I --> L[learned 可学]
  A --> R[relative bias]
  A --> RO[RoPE 旋转 q k]
  A --> AL[ALiBi 距离惩罚]
```

| 方法 | 做法 | 超出训练长度 | 谁在用 |
|---|---|---|---|
| Sinusoidal | 固定的 sin/cos 向量加到 embedding | 能算出来，效果差 | 原始 Transformer |
| Learned | 每个位置一行可学向量 | 没有对应的行 | BERT、GPT-2 |
| Relative bias | 按距离给分数加可学偏置 | 取决于分桶 | T5 |
| RoPE | 按位置旋转 q 和 k | 要改频率才行 | LLaMA、Mistral、Qwen 等 |
| ALiBi | 分数减去 斜率 × 距离 | 外推较好 | MPT、BLOOM |

**Sinusoidal 的公式：** 第 pos 个位置、第 2i 和 2i+1 维：

```
PE(pos, 2i)   = sin( pos / 10000^(2i/d) )
PE(pos, 2i+1) = cos( pos / 10000^(2i/d) )
```

低维转得快（波长约 2π ≈ 6 个位置），高维转得慢（波长到 10000·2π ≈ 6 万个位置），像一个多进制的计数器，每个位置都有独一无二的向量。

**「在输入加一次」和「每层都加」的差别：** 输入加一次，位置信号要靠残差流一路带到深层，层数多了会被稀释、被别的内容覆盖；每层都进 attention 的方法，每次打分都能直接用到位置。

**Staff 层：**
- 常见说法「sinusoidal 可以外推」只对了一半：能算出更长位置的向量，不等于模型会用；实验里它超出训练长度很快就退化，和 learned 差距不大。
- 选型现实：新训练的 decoder-only 模型默认 RoPE + 之后用插值扩上下文；ALiBi 在 2023 年后新模型里已经少见，一般认为原因是远距离检索能力偏弱。
- T5 的 relative bias 是每个 head 一张可学表，把距离分桶（近处细、远处粗），不用每对 token 存一个独立参数。
