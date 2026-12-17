---
id: aiq-kv-serving-management
node: t13.kv-cache-pagedattention-and-prefix-caching
type: qa
step: 1
tags: [面试题, aiei::13.8, aiei::14.18]
---
## Q
**KV cache · 服务时怎么管**｜面试题 · 必会

模型已经定了，服务端怎么管理 KV cache，让同一块显存多装并发？PagedAttention、prefix caching、KV 量化各解决什么？

## A
**一句话：** PagedAttention 解决「怎么分配」，prefix caching 解决「重复的前缀不要重算也不要重存」，KV 量化解决「每个数占多少字节」。

```mermaid
flowchart TD
  A[新请求] --> B[按块哈希查前缀]
  B -->|命中| C[共享已有块 跳过 prefill]
  B -->|未命中| D[分配新块并 prefill]
  C --> E[decode 按需追加块]
  D --> E
  E --> F[结束 引用计数归零后回收]
```

- **PagedAttention：** 以前每条请求预留一整块「最大长度」的连续显存，请求只生成 50 个 token 也占满，加上碎片，浪费常达 60–80%。它像操作系统分页：把 KV 切成固定大小的块（常见每块 16 个 token），每条序列有一张页表，把逻辑位置映射到物理块，用多少分多少。浪费降到只有每条序列最后一个块的零头。
- **Prefix caching：** system prompt、tool schema、few-shot 样例在大量请求里相同，算一次 KV 存起来，后来的请求只 prefill 新增部分。块是只读且带引用计数的，多条序列指向同一批物理块。
- **KV 量化：** 缓存是写一次、读很多次，INT8 或 FP8 存储让字节减半，同时降低每步的读取量。

**一个数：** 2,000 token 的共用前缀在 70B 上，prefill 要 2 × 70B × 2,000 = 280 TFLOPs，按 50% 利用率的 A100 约 1.8 秒；命中缓存就省掉这 1.8 秒。70B 的一个 16 token 块约 5.2 MB。

**Staff 层：**
- prefix 命中要求前缀逐 token 完全一致：把静态内容放前面（system、工具定义），变化的内容（用户输入、时间戳、请求 id）放最后。在 prompt 最前面塞一个时间戳，缓存命中率会变成 0。
- 要盯的指标：prefix 命中率、块利用率、被抢占（preempt）的请求数；显存满时调度器会把请求踢出去重算，TTFT 突然抖高就是这个原因。
- 其他策略：sliding window 保留最近 token，attention sinks 再保留开头几个 token；offload 把冷会话挪到 CPU，用传输延迟换容量。
