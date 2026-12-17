---
id: aiq-latency-metrics
node: t13.inference-metrics-ttft-and-tpot
type: qa
step: 1
tags: [讲解]
---
## Q
**Inference metrics · TTFT、TPOT、throughput、goodput**｜讲解 · 必会

LLM 服务的延迟和容量用哪几个指标描述？一条请求的端到端时间怎么由它们拼出来？

## A
**一句话：** TTFT 是用户按下回车到看见第一个 token 的时间，由排队 + prefill 决定；TPOT 是之后每个 token 的间隔，由 decode 决定；throughput 是整个系统每秒生成的 token 总数；goodput 只算真正送到用户手里、且满足 SLO 的那部分。

```mermaid
flowchart TD
  A[请求到达] --> B[排队]
  B --> C[Prefill]
  C --> D[第 1 个 token]
  D --> E[Decode 逐 token]
  E --> F[结束]
```

端到端时间 ≈ TTFT + (输出 token 数 − 1) × TPOT。TTFT 对应 A 到 D，TPOT 对应 D 之后的每一步。

| 指标 | 衡量 | 交互场景的参考线 |
|---|---|---|
| TTFT | 响应快不快 | p95 小于 1 秒 |
| TPOT | 流式顺不顺 | 50–100 ms（每秒 10–20 token）顺，超过 200 ms 觉得卡 |
| throughput | 单位 GPU 的成本 | 越高越省钱 |
| goodput | 有效产出 | 被取消的请求、被丢弃的推测 token 不算 |

**Staff 层：**
- 看分位数，不看平均：p50 好看而 p99 很差，通常是长 prompt 堵队或 batch 被少数长序列占满。
- 延迟和吞吐是一对矛盾：batch 越大 throughput 越高，每步也越慢，TPOT 上升。容量规划是「在 TPOT、TTFT 的 SLO 下，每卡能撑多少并发」，不是单独追最高 throughput。
- 排障顺序：TTFT 高先分开量排队时间和 prefill 时间；TPOT 高先看 batch 大小和 KV 占用。长输出任务（写报告）更该看 TPOT，长输入任务（RAG、摘要）更该看 TTFT。
