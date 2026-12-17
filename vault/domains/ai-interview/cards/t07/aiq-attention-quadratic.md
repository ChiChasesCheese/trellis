---
id: aiq-attention-quadratic
node: t07.transformer-rnn-cnn-transformer-advantages
type: qa
step: 2
tags: [面试题, aiei::7.2]
---
## Q
**Self-attention · O(n²) 为什么能接受**｜面试题 · 追问

Self-attention 的复杂度是 O(n²·d)（n 个 token 两两打分）。为什么这还能接受？到多长会真正成为瓶颈？

## A
**一句话：** 在几千 token 以内，大部分计算花在投影矩阵和 FFN 上，attention 只占一小部分。真正先出问题的是那个 n×n 矩阵占的**显存**，而 FlashAttention 已经解决了这一点。

**算一笔账（每层、n 个 token、模型维度 d）：**

| 部分 | FLOPs |
|---|---|
| QKV/O 投影 + FFN（FFN 是每个 token 单独过的两层全连接网络；合计约 12d² 个参数） | ≈ 24·n·d² |
| QKᵀ 和乘 V | ≈ 4·n²·d |
| 两者之比 | n ÷ 6d |

d = 4096、n = 4K 时，attention 只占投影和 FFN 的约 1/6。要到 n ≈ 6d ≈ **24K token**，两部分才一样大。

**到更长时怎么办：**
- **FlashAttention：** 分块计算，不把 n×n 矩阵写回 HBM（GPU 的主显存）。数学结果完全相同，显存从 O(n²) 降到 O(n)，但 FLOPs 还是 O(n²)。
- **Sliding window：** 每个 token 只看前面 w 个，复杂度 O(n·w)。代价是更远的信息只能靠多层逐层传递过去。
- **Sparse / linear attention、SSM（状态空间模型，如 Mamba，用固定大小的状态递推）：** 复杂度低于 n²，代价是精确检索远处信息的能力变弱。所以常和普通 attention 层混用（hybrid）。

**Staff 层：** 训练和 prefill（一次处理整个 prompt）时，n² 的计算量是问题所在；decode（逐个生成）时每步只算一个 query，attention 的计算是 O(n·d)，但要把整个 KV cache（存下已算过的 key 和 value）读一遍，瓶颈变成显存和带宽。所以讨论长上下文成本，要分清是 prefill 贵，还是 decode 时的 KV 贵。
