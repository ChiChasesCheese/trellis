---
id: aiq-ring-vs-parallelism
node: t14.ring-attention-sequence-parallelism
type: qa
step: 2
tags: [面试题, aiei::14.25]
---
## Q
**Ring attention · 和其它并行策略比**｜面试题 · 追问

Ring attention 和 tensor parallelism、pipeline parallelism 是什么关系？分布式长上下文 serving 还有哪些替代方案，怎么选？

## A
**一句话：** 三者切的维度不同、可以叠加：tensor parallelism（TP）切每层的权重矩阵，pipeline parallelism（PP）切层，sequence / context parallelism（SP/CP，ring attention 是其中一种）切序列。只有 SP 会随序列长度扩展 KV cache 的容量。

| 策略 | 切什么 | 对长序列 |
|---|---|---|
| TP | 层内权重 | KV 只按 KV head 数切 |
| PP | 层 | 每段仍要处理整条序列 |
| SP | 序列 | KV 和 attention 都均摊 |

```mermaid
flowchart TD
  A[一条超长序列] --> B{KV 放得下单卡吗}
  B -->|放得下| C[TP 加 Flash]
  B -->|放不下| D[序列并行]
  D --> E[ring 环形传 KV]
  D --> F[all-gather KV]
  D --> G[Ulysses 按 head 切]
```

**TP 对 KV 的限制：** KV cache 按 KV head 切，GQA 只有 8 个 KV head 时，TP 超过 8 就只能复制，不能再省。所以 TP 管不了 1M token 的 KV。

**序列并行的几种做法：**
- **Ring：** 环形传 K/V 块，通信和计算重叠；可扩展到很多卡，但实现复杂，需要处理 causal 的负载不均。
- **All-gather 式 context parallelism：** 每张卡先把所有 K、V 收齐，再算本地 Q 段。GQA 的 KV 小，all-gather 的通信量不大，实现简单；Llama 3 的长上下文训练就是这样做的。缺点是每张卡要暂存完整 KV，显存没有被摊薄。
- **Ulysses（all-to-all）：** 先按序列切，再用 all-to-all 换成按 head 切，每张卡对完整序列算一部分 head。通信量小，但并行度受 head 数限制（GQA 时受 KV head 数限制），不能无限扩。

**其它手段（不算 SP）：**
- **Chunked prefill：** 同一张卡上分块算 prefill，是调度手段，让 decode 不被打断，不降低 KV 显存。
- **Prefill / decode 分离：** 把计算密集的 prefill 和带宽密集的 decode 放到不同机器；prefill 机可用 ring 或 CP。
- **KV offloading：** 把 KV 挪到 CPU 内存或 NVMe，按需取回，不要多卡通信，代价是延迟。

**Staff 层：**
- 选型看 SLA：实时、低延迟，用 ring 或 CP 加高速互联（NVLink）；批处理、吞吐优先，用 chunked + 分离更省钱。
- 拓扑决定能否用：SP 的通信在卡间，跨机慢；TP 通信最频繁，放在机内 NVLink；ring 的通信可以和计算重叠，更能容忍跨机。
- 可以先问「真的需要这么长吗」：多数应用把 128K 压到 RAG 加缓存就解决，SP 只留给整份长文必须一次看完的场景。
