---
id: aiq-hybrid-parallelism
node: t09.hybrid-parallelism
type: qa
step: 1
tags: [面试题, aiei::9.23]
---
## Q
**Hybrid parallelism · 组合方式与通信难点**｜面试题 · 必会

大模型训练怎么把多种并行组合起来？sequence parallelism 和 context parallelism 在哪里用？会遇到哪些通信问题？

## A
**一句话：** 按通信的频繁程度摆放：最频繁的 tensor 并行放在同一节点内（NVLink），pipeline 并行跨节点（只传段边界激活），数据并行最外层（只在 step 末同步梯度）。几个并行度相乘等于总卡数。

例：175B 模型（96 层）、1,024 张卡、每节点 8 卡：TP=8（节点内）× PP=16（每段 6 层，跨节点）× DP=8 = 1,024。

```mermaid
flowchart TD
  A[1024 张卡] --> B[DP 8 路 复制]
  B --> C[每副本 PP 16 段]
  C --> D[每段 TP 8 卡 同节点]
  D --> E[NVLink 层内同步]
  C --> F[段间 点对点 跨节点]
  B --> G[梯度同步]
```

- **sequence parallelism（SP）：** 配合 tensor 并行，把 LayerNorm、dropout 这类在 TP 组里被重复存放的 activation 按序列维度切开。
- **context parallelism（CP）：** 序列长到连 attention 也装不下时，把整个序列切到多卡，卡间交换 K/V。
- **通信难点和对策：**

| 难点 | 对策 |
|---|---|
| 跨节点带宽低 | 把高频通信放在节点内；梯度分桶后与 backward 重叠 |
| 延迟累积 | 异步集合通信（async_op）、合并小消息 |
| straggler | 监控每 rank 时间，替换慢卡；同步点越多越吃亏 |
| 同步过于频繁 | 梯度累加，多个 micro-batch 同步一次 |

**Staff 层：**
- rank 的排布是性能的一部分：TP 维度必须是编号上最连续的卡（同节点相邻），DP 维度最外；排布错了，TP 的 all-reduce 会走跨节点网络，吞吐掉一半不奇怪。
- 优先级：先 FSDP/ZeRO，不够再加 TP（≤ 节点内卡数），再 PP；PP 的 bubble 靠 micro-batch 数压，所以 PP 和全局 batch 大小是耦合的。
- 更换集群规模要重新找配置：同一模型在 512 卡和 4,096 卡上的最优 TP/PP/DP 不同，要用 MFU 扫配置，而不是沿用。
