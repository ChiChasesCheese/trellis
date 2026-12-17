---
id: aiq-context-length
node: t14.context-length-long-context-challenges
type: qa
step: 1
tags: [面试题, aiei::14.1]
---
## Q
**Context length · 是什么，为什么贵**｜面试题 · 必会

模型的 context length 是什么？它为什么是一个硬约束，把它从 8K 拉到 128K 要付出哪些代价？

## A
**一句话：** context length 是模型一次 forward 里最多能处理的 token 数，输入和输出共用这一个窗口。它在训练时定下，上线后固定；拉长它有三笔账：prefill（一次性把整段输入读完、建好 KV cache 的阶段）的计算、KV cache 的显存、长了以后还用不用得好。

```mermaid
flowchart TD
  A[窗口 = 输入 + 输出] --> B[system prompt]
  A --> C[历史与检索结果]
  A --> D[用户问题]
  A --> E[要生成的回答]
  A --> F[长度 n 越大]
  F --> G[prefill 算力 n²]
  F --> H[KV 显存 n]
  F --> I[质量不一定跟着涨]
```

**三笔账（8K → 128K，n 变 16 倍）：**

| 项目 | 随 n | 倍数 |
|---|---|---|
| 分数矩阵 | n² | 256 倍 |
| KV cache | n | 16 倍 |
| 质量 | 不单调 | 可能反而降 |

- 分数矩阵就是每个 head、每层的 n × n 个 attention 分数；4K 到 128K 是 1,024 倍（约 1.7×10¹⁰ 项）。
- KV cache 是每个已处理 token 在每层缓存的 K 和 V。70B 级 GQA 模型（80 层、8 个 KV head、head 维度 128、FP16）每 token 约 0.33 MB（GQA 即多个 query head 共用一组 K、V，KV head 少，缓存就小），128K 的一条序列约 43 GB，一张 80 GB 的卡装不下两条。
- 窗口放不下时，只能丢、截断或摘要，信息会在这一步丢掉。

**Staff 层：**
- attention 的 FLOPs 什么时候压过其余层？每 token 的 attention 代价约 4·n·d（d 是 hidden size），线性层（QKV/O 投影加 MLP）约为 2×参数。按 70B（d = 8,192）估，两者在 n 约 5 万到 10 万（后者对应 causal mask 平均只看一半）交汇；所以 128K 的 prefill 里 attention 约占总 FLOPs 的一半多（这里 2nd / 线性项 ≈ 1.25），而 4K–8K 时不到一成。
- 窗口是「可寻址」不是「可用」：有效长度几乎总比标称短，必须在自己的任务上测。
- 输出也占窗口，且 decode 每步都要读整份 KV：长输入的并发和 TPOT（每个输出 token 的耗时）都会被它吃掉，要把「输入长度分布」当容量规划的第一输入。
