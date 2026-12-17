---
id: aiq-gradient-accumulation
node: t09.activation-checkpointing-gradient-accumulation
type: qa
step: 2
tags: [面试题, aiei::9.10]
---
## Q
**Gradient accumulation · 与 checkpointing、LR schedule 的关系**｜面试题 · 必会

gradient accumulation 怎么工作？它和 activation checkpointing 有什么区别？在训练循环和学习率调度里要注意什么？

## A
**一句话：** 跑 K 个 micro-batch，每个都 backward 但不更新，梯度累加，攒够 K 个再 step 一次，等效 K 倍的 batch。它解决「一个 batch 装不下」，checkpointing 解决「一个 micro-batch 的 activation 装不下」，两者互补。

```mermaid
flowchart TD
  A[取一个 micro-batch] --> B[前向反向 梯度累加]
  B --> C{攒够 K 个}
  C -- 否 --> A
  C -- 是 --> D[梯度同步一次]
  D --> E[clip 与更新]
  E --> F[清梯度 LR 前进一步]
  F --> A
```

有效 batch = micro-batch × K × 数据并行度。例：micro-batch 4 条、K=8、64 个数据并行 rank，全局 batch = 4×8×64 = 2,048 条；序列 4,096 时是 838 万 token/step。

| | 解决什么 | 代价 |
|---|---|---|
| checkpointing | activation 太大 | 约多 33% 算力 |
| accumulation | 单步 batch 太大 | 每次更新要跑 K 个 micro-batch，显存不增 |

**必须做对的三件事：**
- **loss 要除 K：** 每个 micro-batch 的 loss 乘 1/K，累加起来才等于大 batch 的平均。有 padding 时更严格：按「整个有效 batch 的 token 总数」归一，而不是每个 micro-batch 各自求平均。
- **只在最后一个 micro-batch 同步：** DDP（每卡一份完整模型的数据并行）里前 K−1 次用 `no_sync()`，否则每个 micro-batch 都做一次 all-reduce，通信量乘 K。FSDP（把权重和状态分片到各卡的数据并行）同理，有对应的开关。
- **LR schedule 按 optimizer step 数：** warmup 步数和总步数都以更新次数计；把 micro-batch 数当成 step 数，warmup 会被拉长 K 倍。

**Staff 层：**
- accumulation 不改变数学，但改变吞吐：K 越大每个 micro-batch 越小，GPU 利用率可能下降；有 pipeline parallelism（按层分段的流水线并行）时 micro-batch 本身就是填充 bubble 的单位，要和 K 一起算。
- 出现「loss 比预期低很多或梯度不动」，先查是不是每个 micro-batch 后都调了 zero_grad，或 loss 没除 K 导致梯度放大 K 倍而被 clip 吃掉。
