---
id: aiq-kv-cache-size
node: t13.kv-cache
type: qa
step: 1
tags: [面试题, aiei::13.5]
---
## Q
**KV cache · 有多大**｜面试题 · 必会

讲讲 KV cache。LLaMA-70B 跑 4K 上下文，一条序列的 KV cache 多大？一张 80 GB 的卡能同时跑几条？

## A
**一句话：** 每层 attention 里，每个旧 token 的 K、V 向量在后续每一步都不变，存下来就不用重算。代价是它随序列长度线性增长，而且 decode 每步都要整块读一遍，所以它通常是并发上限的来源，而不是权重。

**公式（每个 token）：** 2（K 和 V）× 层数 × KV head 数 × head 维度 × 每个数的字节数

LLaMA-70B：80 层、8 个 KV head（GQA）、head 维度 128、FP16：

| | 计算 | 结果 |
|---|---|---|
| 每 token | 2 × 80 × 8 × 128 × 2 B | **320 KiB** |
| 4K 序列 | × 4,096 | **1.34 GB** |
| 128K 序列 | × 131,072 | **43 GB** |
| 不用 GQA（64 个 KV head） | 4K 序列 × 8 | 10.7 GB |

**一张 80 GB 能跑几条：** 70B 的 FP16 权重要 140 GB，单卡放不下，先做 INT4 weight-only 量化到约 35 GB。再留约 5 GB 给 activation 和运行时，剩约 40 GB ÷ 1.34 GB ≈ **30 条 4K 序列**。换成 128K 上下文，一条序列就要 43 GB，一条都放不下。

**Staff 层：**
- 并发上限 ≈ （显存 − 权重 − 运行时）÷ 单条 KV。要提并发，可以动的是：KV head 数（GQA：多个 query head 共用一组 K、V）、KV 的精度（FP8 KV 减半）、平均上下文长度、碎片（PagedAttention：像操作系统分页一样按小块分配 KV 显存，不按最大长度预留）。
- 容量规划按 **p95 的总 token 长度**（prompt + 输出）算，不按平均值：少数长对话会把 batch 挤小，其余请求只能排队，TTFT 跟着涨。
- 这类估算先说出假设：权重精度、上下文长度、给运行时留多少。假设不同，答案能差好几倍。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么只缓存 K、V，不缓存 Q？** 新 token 的 query 只在当前这一步用一次；旧 token 的 K、V 后面每一步都要被新 query 查。
- **KV cache 能放 CPU 内存吗？** 能（offload），但 PCIe 带宽比 HBM 低一个数量级以上，只适合不活跃的会话，比如多轮对话之间的停顿。

</details>
