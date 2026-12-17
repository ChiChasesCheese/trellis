---
id: aiq-ttft-70b-2xa100
node: t13.inference-metrics-ttft-and-tpot
type: qa
step: 2
tags: [面试题, aiei::13.19]
---
## Q
**TTFT 排障**｜面试题 · 必会

70B 模型跑在 2×A100（80 GB）上。TTFT 3 秒，TPOT 40 ms，用户抱怨慢。你怎么办？

## A
**一句话：** TPOT 40 ms 已经贴着带宽下限，decode 没问题；要拆的是 TTFT = **排队时间 + prefill 时间**，先量出哪一段大，再对症下药。

**先用数字判断（面试时口算）：**

| 量 | 估算 | 结论 |
|---|---|---|
| decode 下限 | 每卡读 70 GB 权重 ÷ 2 TB/s ≈ 35 ms | 40 ms 正常 |
| prefill 4K prompt | 2 × 70B × 4,096 ≈ 570 TFLOPs，按 50% 利用率 ≈ 1.8 s | 3 s 说明 prompt 约 7K token，或者在排队 |
| 剩给 KV 的显存 | 160 − 140（FP16 权重）− 运行时 ≈ 15 GB ≈ 11 条 4K 序列 | 稍有并发就排队 |

**按测量结果走：**
1. **看指标：** 排队时长、等待中的请求数、prompt 长度 p50/p95、prefix cache 命中率（推理引擎都会暴露这些指标）。
2. **Prompt 长** → 开 prefix caching（共用的 system prompt、tool schema、few-shot 只算一次）；RAG 少召回几块、先 rerank 再截断。
3. **排队长** → 根因多半是 KV 显存只剩约 15 GB。W8A8（INT8）把权重压到约 70 GB，KV 空间多出约 70 GB；或者再加一组副本。chunked prefill 防止一个长 prompt 堵住其他请求。
4. **还不够** → prefill 和 decode 分到两组 GPU 上各自跑（disaggregation），互不抢算力，或者换更快的卡做 prefill。

**Staff 层：** 常听到「weight 量化解决不了 TTFT」，这只在 prefill 本身慢时成立。如果 TTFT 主要是排队，根因是 KV 显存不够，量化权重腾出显存正是解法。另外 A100 没有 FP8 tensor core，量化只能选 INT8 或 INT4。

**不先做：** speculative decoding。它只加速 decode，而 decode 本来就没问题。

<details class="pt" markdown="1"><summary>追问</summary>

- **怎么证明是排队而不是 prefill？** 低峰时单发同一个请求测 TTFT。低峰快、高峰慢，就是排队。
- **SLO 怎么定？** 交互场景常见的目标是 TTFT p95 小于 1 秒。按 SLO 反推副本数，不要按平均延迟估。

</details>
