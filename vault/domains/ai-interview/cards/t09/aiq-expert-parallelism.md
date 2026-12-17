---
id: aiq-expert-parallelism
node: t09.expert-parallelism
type: qa
step: 1
tags: [面试题, aiei::9.27]
---
## Q
**Expert parallelism · 与 DP/TP 的区别、capacity 与 all-to-all**｜面试题 · 必会

expert parallelism 和数据并行、tensor 并行有什么区别？capacity 和通信怎么处理？

## A
**一句话：** 把 expert 分到不同的卡上，每个 token 要被送到持有它所选 expert 的那张卡去算再送回来，通信是 all-to-all（每卡给每个其他卡发不同的数据）。它和 DP、TP 的本质区别：通信量取决于路由结果，不固定，也最难隐藏。

```mermaid
flowchart TD
  A[token 过 router] --> B[按目标 expert 分组]
  B --> C[超过容量的 token 丢弃]
  B --> D[all-to-all 发出]
  D --> E[同卡专家计算]
  E --> F[all-to-all 发回]
  F --> G[按权重合并]
```

| | 同步什么 | 通信量 |
|---|---|---|
| 数据并行 | 梯度 | 固定，随参数量 |
| tensor 并行 | 层内部分和 | 固定，随 token×隐藏维度 |
| expert 并行 | token 本身 | 随路由变，不固定 |

**capacity：** 每个 expert 每批最多收 C = cf × k × T / E 个 token。例：T=4,096，E=8，top-1，均匀时每个 expert 512；cf=1.25 → 640。超出的丢弃（只走残差）、溢出到次选 expert，或交给 shared expert。cf 大 → 丢得少、显存和算力浪费多；cf 小 → 高效但丢 token。

**通信量（假设）：** 每卡 4,096 个 token，top-2，h=4,096，BF16，8 卡：每次 all-to-all 每卡发 4,096×2×4,096×2 B × 7/8 ≈ 59 MB；每层 forward 两次（分发+合并）、backward 两次，32 层约 7.5 GB/步；在 50 GB/s 的跨节点链路上约 0.15 s。

**优化手段：** 通信与计算重叠（先算同卡上的 expert，同时传远端）；分层路由（先节点内再跨节点，如限制每个 token 最多去 4 个节点）；按目的卡打包再发；按路由统计摆放 expert；shared expert 和 attention 做并行重叠。

**Staff 层：**
- 注意力和 router 是 dense 的，在 EP 组内是数据并行（每卡处理不同 token）；expert 的梯度只在持有同一个 expert 的副本间 all-reduce。EP 和 DP 共用同一组卡，是常见的错配来源。
- 现代做法倾向于**不丢 token**（dropless）：用块稀疏矩阵乘（如 MegaBlocks）处理不等长的 expert 批，省掉 capacity 填充和丢弃，代价是实现复杂、通信量仍随路由变。
- 一个 expert 过热会把整层变慢：看每层的 all-to-all 耗时和各卡到达时间；它们的离散度是比平均 MFU 更早的告警。
