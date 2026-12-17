---
id: aiq-tp-vs-pp-inference
node: t13.continuous-batching
type: qa
step: 2
tags: [讲解]
---
## Q
**Multi-GPU 推理 · tensor parallelism 与 pipeline parallelism**｜讲解 · 必会

一个模型一张卡放不下时，推理里怎么切到多张卡？tensor parallelism 和 pipeline parallelism 对延迟和吞吐的影响有什么不同？

## A
**一句话：** tensor parallelism（TP）把每一层的权重矩阵按列或行切到多张卡，所有卡一起算每一个 token，再通信合并；pipeline parallelism（PP）把连续的若干层分给不同的卡，token 依次流过各卡。TP 降单条请求延迟，PP 主要为了装下模型和跨节点。

```mermaid
flowchart TD
  A[一层的权重] --> B[TP 切到 4 张卡]
  B --> C[各卡算一部分]
  C --> D[all-reduce 合并]
  E[80 层] --> F[PP 每卡 20 层]
  F --> G[激活传给下一张卡]
```

| | TP | PP |
|---|---|---|
| 切法 | 层内切矩阵 | 层间切段 |
| 通信 | 每层 2 次 all-reduce（各卡把部分结果求和并同步），频繁 | 只在段边界传激活，少 |
| 延迟 | 降：每卡读的权重变少 | 不降：一个 token 仍要串行过所有段 |
| 适用 | 单节点内（NVLink） | 跨节点 |

**算一下：** 70B FP16 做 TP2，每卡读 70 GB，decode 下限约 35 ms；TP4 约 17.5 ms，但通信开销占比上升。80 层、每层 2 次 all-reduce，每个 token 要 160 次小消息通信，这类小消息受延迟而不是带宽支配，所以 NVLink 内可以，跨节点走 InfiniBand 或以太网就拖垮 TPOT。

**Staff 层：**
- TP 度数要整除 KV head 数：8 个 KV head 最多切 8 路；再大就要复制 KV，浪费显存。
- 能放进一张卡时，别为了「更快」硬上 TP：多出的通信可能抵消收益。反过来，TP 把权重分摊以后每卡能留出更多显存给 KV cache，所以 TP2 在 KV 容量上的收益常大于延迟收益。
- PP 在 decode 时有 bubble：小 batch 时某些卡空等。需要用多个 micro-batch 填满，这对低并发不友好。
- 单节点 8 卡内做 TP，更大的模型用 TP × PP；MoE 模型再加 expert parallelism。
