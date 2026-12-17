---
id: aiq-collectives-cost
node: t09.parallelism-overview
type: qa
step: 2
tags: [讲解]
---
## Q
**集合通信 · all-reduce 等操作的代价**｜讲解 · 必会

all-reduce、all-gather、reduce-scatter、all-to-all 各做什么？一次通信要多久，怎么估？

## A
**一句话：** 它们是多卡间交换张量的标准操作。ring 算法下，带宽受限时每卡发送量只和数据大小有关、基本不随卡数增长：all-reduce 约 2S，all-gather 和 reduce-scatter 约 S，all-to-all 约 S（S 为每卡参与的数据量）。

| 操作 | 做什么 | 每卡发送量（N 卡） |
|---|---|---|
| all-reduce | 每卡的 S 逐元素求和，结果人人有一份 | 2(N−1)/N · S |
| reduce-scatter | 求和后每卡只拿 1/N 份 | (N−1)/N · S |
| all-gather | 每卡有 1/N 份，拼成完整的人人一份 | (N−1)/N · S |
| all-to-all | 每卡给每个其他卡发不同的数据 | (N−1)/N · S |

all-reduce = reduce-scatter + all-gather，这是 ZeRO 和 FSDP 的理论基础：分开做，两步中间就能插入「只更新自己那份」。

**估算（假设）：** 7B 模型的 BF16 梯度 S = 14 GB，8 卡。
- 每卡发送 2×7/8×14 = 24.5 GB。
- 节点内 NVLink（H100 约 450 GB/s 单向）：24.5 / 450 ≈ 54 ms。
- 跨节点 InfiniBand（每卡 400 Gb/s ≈ 50 GB/s）：24.5 / 50 ≈ 0.49 s，慢约 9 倍。
- 假设纯带宽受限，忽略延迟项和与计算的重叠。

**Staff 层：**
- 小消息被延迟支配，不是带宽：ring 每次 all-reduce 要 2(N−1) 步、每步付一次启动延迟 α，所以大 N 用树形或分层算法（先节点内再节点间）；NCCL 会自动选，但要检查实际用的算法。
- 通信能否隐藏取决于「通信时间 < 同时在算的那部分计算」：DDP 把梯度分桶、在 backward 的同时 all-reduce；FSDP 在算当前层时预取下一层的参数。
- all-to-all 的特点是量取决于路由而不是固定，且最难隐藏，MoE 训练的通信瓶颈多半在这里。
