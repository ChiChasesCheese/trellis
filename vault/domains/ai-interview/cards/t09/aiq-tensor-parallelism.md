---
id: aiq-tensor-parallelism
node: t09.tensor-parallelism
type: qa
step: 1
tags: [面试题, aiei::9.21]
---
## Q
**Tensor parallelism · 层内切分**｜面试题 · 必会

tensor parallelism 怎么工作？为什么通常只在一个节点内用？

## A
**一句话：** 把层里的大矩阵切到多张卡上同时算：FFN 的第一个矩阵按列切、第二个按行切，中间不用通信，只在层尾做一次 all-reduce 求和。每层 forward 两次 all-reduce（attention 一次、FFN 一次），backward 再两次。

```mermaid
flowchart TD
  A[输入 X 复制到每卡] --> B[GPU0 算 XA0 再 B0]
  A --> C[GPU1 算 XA1 再 B1]
  B --> D[all-reduce 求和]
  C --> D
  D --> E[得到完整输出 Z]
```

- **FFN：** Z = GeLU(X·A)·B。A 按列切成 [A₀ A₁]，每卡算 GeLU(X·Aᵢ)（元素级激活，列切后互不依赖），B 按行切成 [B₀; B₁]，每卡算出一份部分和，加起来才是 Z。
- **attention：** 各卡负责一部分 head：Q、K、V 投影按列切，输出投影按行切，同样一次 all-reduce。
- **每卡权重 ÷ t**，部分 activation 也 ÷ t。

**为什么留在节点内（假设：h=8,192，80 层，每个 micro-batch 8,192 token，BF16，t=8）：** 每次 all-reduce 的张量是 8,192×8,192×2 B = 134 MB，每卡发送约 235 MB；每层 4 次（forward 2 + backward 2）约 0.94 GB，80 层约 75 GB/步。NVLink 450 GB/s 下约 0.17 s，而每层计算约 10 ms 对应通信约 2 ms，可以重叠；换成 50 GB/s 的跨节点网络，每层通信约 19 ms，超过计算本身。

**Staff 层：**
- 通信发生在关键路径上（下一步要等结果），而 DDP 的梯度通信可以和 backward 重叠，这是 tensor 并行对带宽极其敏感的原因。
- 并行度受 head 数和 KV head 数限制：GQA 里 KV head 只有 8 个时，t > 8 要复制 KV head，浪费显存；常见做法 t ≤ 8（一个节点的卡数）。
- tensor 并行只切矩阵乘；LayerNorm、dropout 在每卡上仍是完整副本，要和 sequence parallelism 一起用才能把这部分 activation 也切开。
