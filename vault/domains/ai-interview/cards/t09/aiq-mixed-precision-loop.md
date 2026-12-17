---
id: aiq-mixed-precision-loop
node: t09.mixed-precision-fp16-bf16-loss-scaling
type: qa
step: 1
tags: [面试题, aiei::9.5]
---
## Q
**Mixed precision · 训练循环**｜面试题 · 必会

什么是 mixed-precision training？为什么对 LLM 重要？一个 iteration 里每一步用什么精度？

## A
**一句话：** 贵的运算（矩阵乘）用 16 位（BF16 或 FP16）算，换来约 2 倍以上的 tensor core 吞吐和一半的 activation 显存；参数更新、归约、loss 这类对精度敏感的部分留在 FP32。

```mermaid
flowchart TD
  A[FP32 master 权重] --> B[转成 BF16 副本]
  B --> C[前向 matmul 用 BF16]
  C --> D[loss 等用 FP32]
  D --> E[反向 得到 BF16 梯度]
  E --> F[梯度转 FP32]
  F --> G[优化器更新 master]
  G --> A
```

- **为什么 master 必须 FP32：** 一次更新的量通常很小。BF16 在 1.0 附近的间隔是 2⁻⁷ ≈ 0.0078，把 1e-3 的更新加到 1.0 上会被舍掉；FP16 间隔 2⁻¹⁰ ≈ 0.001，勉强留住一格。累积几千步的小更新如果不在 FP32 里积累，权重就停在原地。
- **autocast：** 框架按算子白名单自动选精度：matmul、卷积走 16 位；softmax、LayerNorm、交叉熵、大规模求和走 FP32。
- **FP16 才需要 loss scaling：** 梯度太小会下溢成 0；BF16 动态范围和 FP32 一样，不需要。
- 混合精度省的主要是 activation 显存和算力，模型状态仍约 16 字节/参数。

**Staff 层：**
- 2026 年大模型预训练的默认是 BF16 + FP32 master 和 FP32 的梯度归约（或 BF16 归约加 FP32 累加）；H100 起的卡支持 FP8（E4M3 / E5M2 两种格式），需要按张量或按块的缩放系数，已有公开的大规模 FP8 预训练（DeepSeek-V3）。FP8 的代价是要额外监控 amax 与溢出，收益是 matmul 吞吐再翻一倍。
- 梯度归约的精度是独立的选项：用 BF16 做 all-reduce 通信量减半，但数千卡求和时舍入误差会累积，大规模训练常把归约放在 FP32。
- 出现 NaN 先排查是不是精度：同一个 checkpoint、同一批数据，把可疑层的 autocast 关掉重跑一步，对得上就是该层数值范围问题。
