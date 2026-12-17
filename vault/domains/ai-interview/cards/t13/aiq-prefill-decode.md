---
id: aiq-prefill-decode
node: t13.prefill-decode
type: qa
step: 1
tags: [面试题, aiei::13.1, aiei::14.3]
---
## Q
**Prefill 与 decode**｜面试题 · 必会

用户给 LLM 发一条消息，服务端分哪两个阶段？各自受什么限制？上下文变长时，两段的开销各怎么涨？

## A
**一句话：** prefill 一次并行算完整段 prompt，受算力（FLOPs）限制；decode 每步只生成 1 个 token，却要把全部权重和 KV cache（之前每个 token 算出的 K、V 向量缓存）从显存读一遍，受内存带宽限制。

```mermaid
flowchart TD
  A[请求进队列] --> B[Prefill 整段并行]
  B --> C[写入 KV cache]
  C --> D[吐出第 1 个 token]
  D --> E[Decode 每步一个]
  E -->|读全部权重 + KV| E
  E --> F[遇到 stop 结束]
```

| | Prefill | Decode |
|---|---|---|
| 一次处理 | 整段 prompt（上千 token） | 每条序列 1 个 token |
| 瓶颈 | 算力 | 显存（HBM）带宽 |
| 对应指标 | TTFT（Time to First Token） | TPOT（Time per Output Token） |
| 上下文长度 L 变长 | 投影和 FFN 随 L 线性涨，attention 随 L² 涨 | 每步要读的 KV 随 L 线性涨 |

**Staff 层：**
- 两段的瓶颈不同，优化手段也不同：prefill 靠 prefix caching（共用前缀只算一次）和加算力；decode 靠 batching（读一次权重，同时服务多条序列）、weight 量化（读的字节变少）和减少 KV head。
- 长 prompt 主要拖慢 TTFT，长输出主要拖慢总耗时。排查延迟时先把 TTFT 和 TPOT 分开看。
