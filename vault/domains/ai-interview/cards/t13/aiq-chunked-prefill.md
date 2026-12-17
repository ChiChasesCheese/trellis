---
id: aiq-chunked-prefill
node: t13.prefill-decode-disaggregation-chunked-prefill
type: qa
step: 1
tags: [面试题, aiei::13.18]
---
## Q
**Chunked prefill**｜面试题 · 必会

一个 32K token 的长 prompt 进来，其他用户的流式输出突然卡住好几秒。为什么？chunked prefill 怎么解决，代价是什么？

## A
**一句话：** 一个 batch 里 prefill 和 decode 在同一步里跑。32K 的 prefill 在这一步里要算很久，同 batch 的所有 decode 序列都在等，TPOT 就卡住。chunked prefill 把长 prompt 切成固定大小的块（如 512 或 2,048 个 token），每步只带一块，和别人的 decode 混在一起跑。

```mermaid
flowchart TD
  A[32K 长 prompt] --> B[切成若干块]
  B --> C[每步 1 块加 decode]
  C --> D[其他序列每步多等一块]
  C --> E[块都算完才产出首 token]
```

**算一下（假设：70B FP16 权重，2×A100 做 TP，两卡合计 624 TFLOPS 峰值，prefill 利用率 50%，即 312 TFLOPS）：** 32K prompt 的 prefill 约 2 × 70B × 32,768 = 4.6 PFLOPs，按 50% 利用率约 14.7 秒，这段时间其他请求全停。切成 2,048 的块，每块约 287 TFLOPs，约 0.92 秒，别人的 TPOT 在那一步变成近 1 秒；切成 512，每块约 0.23 秒。要让一步不超过 100 ms 的 TPOT 预算，这一步的 token 总数（prefill 块加各序列的 1 个 decode token）要小到约 220 个：312T × 0.1 s ÷ (2 × 70B) ≈ 223，32K prompt 就要约 150 步。

**代价：** 长请求自己的 TTFT 会变长（要等所有块都走完，而且每步和别人共享算力）；块越小，对别人的干扰越小，但 prefill 越慢，每块都要重新读一遍权重和已有的 KV，效率下降。

**Staff 层：**
- 核心是一个每步的 token 预算（token budget）：每步最多处理这么多 token（decode 每条占 1 个，剩下的额度给 prefill 块）。调预算就是在 TTFT 和 TPOT 之间移动旋钮：预算大，prefill 快、TPOT 抖；预算小，反过来。
- 块要大到让这一步的矩阵乘进入算力受限区（几百到几千个 token），这样把带宽受限的 decode 和算力受限的 prefill 混在一步里，两种资源都用上，利用率反而更高。
- 它还不能解决 prefill 总算力不够的问题；那是 disaggregation 或加卡的事。
