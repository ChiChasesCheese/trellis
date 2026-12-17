---
id: aiq-1000-users
node: t13.continuous-batching
type: qa
step: 4
tags: [面试题, aiei::13.15]
---
## Q
**1,000 个用户 · 系统层怎么优化**｜面试题 · 必会

模型已经部署，突然有 1,000 个用户同时用。你会按什么顺序做哪些系统层优化？先给出你怎么估算要多少张卡。

## A
**一句话：** 先估并发和 KV 显存，算出卡数；再按「提高每卡并发 → 压住延迟抖动 → 横向扩展」的顺序做：continuous batching、PagedAttention 加 prefix caching、量化权重和 KV，然后才是 chunked prefill、prefill/decode 分离。

**估算（先说假设）：** 1,000 是注册用户，不是同时在线。每人平均 2 分钟发一次请求，每条请求端到端 15 秒：
- 到达率 λ = 1,000 ÷ 120 ≈ 8.3 请求/秒。
- 同时在飞的请求 = λ × 时延 ≈ 8.3 × 15 ≈ 125（Little's law）。
- 每条平均 2K token 上下文，70B（GQA）KV 约 0.67 GB；INT4 权重后一张 80 GB 卡约留 40 GB，装 60 条左右，所以大约 2 张卡，再留 2 倍余量放高峰，约 4 张。

```mermaid
flowchart TD
  A[请求] --> B[网关 限流 优先级]
  B --> C[调度器 持续批处理]
  C --> D[KV 分页与前缀缓存]
  D --> E[量化模型 多卡 TP]
  C --> F[chunked prefill]
  E --> G[流式输出]
```

**顺序与理由：**
1. continuous batching：免费的几倍吞吐，现代框架默认有，先确认已开。
2. PagedAttention 和 prefix caching：每卡并发更高，共用 system prompt 的 prefill 不再重算。
3. 量化：权重 INT4 或 FP8 腾出显存给 KV；KV 存 FP8 容量翻倍。
4. chunked prefill 与调度：长 prompt 不堵 decode，设优先级、排队上限，满载时快速拒绝，而不是无限排队。
5. 规模再大再做 prefill/decode 分离，各自独立扩缩容。

**Staff 层：**
- 用 SLO 反推而不是用平均值：按 p95 的 TTFT、TPOT 目标和高峰并发定副本数；加自动扩缩容，但新副本加载 70 GB 权重要几十秒到几分钟，扩容有滞后，要留预热余量。
- 限流和降级也是优化：超过容量时按用户等级排队，或把部分请求路由到小模型，比所有人一起变慢好。
