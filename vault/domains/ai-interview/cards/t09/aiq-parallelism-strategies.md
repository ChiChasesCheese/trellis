---
id: aiq-parallelism-strategies
node: t09.parallelism-overview
type: qa
step: 1
tags: [面试题, aiei::9.18]
---
## Q
**并行策略 · 先问「什么放不下」**｜面试题 · 必会

多 GPU 训练有哪些并行策略？面对一个具体模型，你怎么选？

## A
**一句话：** 先问什么放不下、什么太慢。放得下就用数据并行（切 batch）；只是状态太大就把状态分片；单层算不下或太慢，用 tensor 并行（切层内的矩阵）；层数太多，用 pipeline 并行（按层分段）；MoE 再加 expert 并行（切专家）。

```mermaid
flowchart TD
  A{单卡放得下吗} -- 是 --> B[DDP 数据并行]
  A -- 否 --> C{只是状态太大吗}
  C -- 是 --> D[ZeRO 或 FSDP 分片]
  C -- 否 --> E{单层算不下吗}
  E -- 是 --> F[加 tensor 并行 节点内]
  E -- 否 --> G[加 pipeline 跨节点]
```

| 策略 | 切什么 | 通信 | 省什么 |
|---|---|---|---|
| 数据 | batch | 每步梯度 all-reduce | 提吞吐，不省显存 |
| ZeRO/FSDP | 模型状态 | 每层 gather 与 scatter | 状态显存 ÷ N |
| Tensor | 层内矩阵 | 每层 2 次 all-reduce | 权重与部分 activation ÷ t |
| Pipeline | 层 | 段边界点对点 | 权重 ÷ p |
| Expert | MoE 专家 | all-to-all | 专家权重 ÷ e |

通信频率决定摆放：越频繁、越大的通信，越要放在带宽高的地方（同一节点内的 NVLink）；少而小的通信（pipeline 段边界）可以跨节点。

**Staff 层：**
- 原则是「能少并行就少并行」：每多一个并行维度就多一种通信、一种 bug、一份调参。能用 FSDP 解决的不上 tensor/pipeline；ZeRO/FSDP 分片的是**状态**，不降低单层 activation 的峰值，所以单层算不下（如超长序列）才需要 tensor 或 context 并行。
- 并行度不是随便乘：数据并行度受 batch 限制（全局 batch 超过 critical batch size 后，增大 batch 只是浪费），这也是为什么超大集群必须引入 tensor/pipeline，而不是单纯加 DDP 副本。
- 评价一个配置用 MFU 和每步时间分解（计算、通信、bubble、空闲），而不是「卡数用满没有」。
