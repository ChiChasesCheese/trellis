---
id: aiq-self-attention-steps
node: t07.self-attention-q-k-v-scaling
type: qa
step: 1
tags: [面试题, aiei::7.3]
---
## Q
**Self-attention · 一步一步怎么算**｜面试题 · 必会

从输入向量到输出向量，self-attention 一步步算了什么？每一步在做什么？

## A
**先说人话：** 输入 X 的每一行是一个 token 的向量（一串数字）。「相似度」用**点积**算：两个向量对应位置相乘再相加，方向越一致数越大。**softmax** 把一组任意分数变成加起来恰好为 1 的正数，分数越高占比越大。Wq、Wk、Wv 是训练学出来的三个矩阵，把同一个 token 向量变成三种用途不同的向量。比如读「小明把书给了他」，处理「他」时，模型要去前文找指代的人：这就是用「他」的 query 去匹配各个词的 key。

**一句话：** 每个 token 拿自己的 **query**（我在找什么）去和所有 token 的 **key**（我是什么）比相似度，得到一组权重；再用权重把所有 token 的 **value**（我带的内容）加权求和。输出就是「看过整句话之后」的新向量。

```mermaid
flowchart TD
  X[输入 X] --> P[乘 Wq Wk Wv]
  P --> S[Q 乘 K 转置 打分]
  S --> C[缩放 除以根号 dk]
  C --> M[softmax 成权重]
  M --> O[加权求和 V]
```

```
X: n×d（每行一个 token）   Wq, Wk: d×dk   Wv: d×dv
Q = X·Wq    K = X·Wk    V = X·Wv
Attention(X) = softmax( Q·Kᵀ / √dk ) · V
```

**一个 3 token 的例子：** 第 3 个 token 的 query 和三个 key 的点积（已除以 √dk）是 [2, 1, 0]。softmax 后权重约 [0.665, 0.245, 0.090]，输出 = 0.665·v₁ + 0.245·v₂ + 0.090·v₃。分数高的 token 贡献大，三个权重加起来恒为 1。

| 步骤 | 形状 | 含义 |
|---|---|---|
| 打分 | n×n | 第 i 行第 j 列：token i 对 token j 有多相关 |
| softmax | n×n | 按行归一化，每行是一个概率分布 |
| 加权 | n×dv | 每行是对所有 V 行的加权平均 |

**Staff 层：**
- 权重是**由输入内容现算的**，不是学出来的固定矩阵。MLP、CNN 的连接权重固定，attention 的「谁连谁」随每个输入变化，所以它能做检索式的操作。
- attention 是模型里**唯一让不同 token 交换信息**的地方；FFN、norm 都是逐 token 独立的。
- 参数量：Wq、Wk、Wv 加输出矩阵 Wo，共 4d²（多头时总量不变）。FLOPs 里 QKᵀ 和乘 V 各 2n²·d。
- decoder 里要在 softmax 前先把「未来位置」的分数设成 −∞，否则 token 能偷看答案。

<details class="pt" markdown="1"><summary>追问</summary>

- **打分一定要用点积吗？** 早期的 additive attention 用一个小网络给 q、k 打分，表达力更强，但每对 token 都要过一次网络，没法写成一个大矩阵乘；点积一次 matmul 就能算完整个 n×n，GPU 上快得多，所以被取代。

</details>
