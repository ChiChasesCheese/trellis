---
id: aiq-fp8-vs-int8
node: t13.quantization-ptq-qat
type: qa
step: 3
tags: [讲解]
---
## Q
**FP8 · 与 INT8 的区别**｜讲解 · 追问

FP8 和 INT8 都是 8 位，为什么做 activation 量化时 FP8 往往更省事？A100 和 H100 对它们的支持有什么不同？

## A
**一句话：** INT8 把数轴均匀切成 256 格，范围由 scale 定死；FP8 是浮点，指数位让它在 0 附近细、在大值处粗，动态范围大得多。LLM 的 activation 有离群值（少数通道比其他大几十倍），浮点格式容忍得更好。

| 格式 | 位分配 | 特点 |
|---|---|---|
| INT8 | 8 位整数 | 均匀精度，范围靠 scale，离群值会挤压其他值的精度 |
| FP8 E4M3 | 4 位指数 + 3 位尾数 | 精度更高，最大约 448，用于权重和激活 |
| FP8 E5M2 | 5 位指数 + 2 位尾数 | 范围更大、精度更低，常用于梯度 |

**硬件：**
- A100：有 INT8 tensor core，没有 FP8，只能走 INT8 或 INT4。
- H100（以及 Ada 架构的卡如 L40S）及之后：有 FP8 tensor core，峰值算力约为 FP16 的 2 倍（989 → 约 1,979 TFLOPS 稠密）；FP8 常和 per-tensor 或 per-channel 的 scale 一起用，很多模型几乎不需要复杂的校准。

**Staff 层：**
- 在 H100 上，FP8（W8A8）通常是质量与速度最稳的起点：显存减半，prefill 和 decode 都受益，比 INT8 的 SmoothQuant 好调；INT4 weight-only 压得更狠，decode 在小 batch 时更快，但在大 batch、prefill 时 dequant 开销会显现。
- KV cache 也能存成 FP8，容量翻倍，是最便宜的并发提升之一；长上下文的检索类任务要单独验一遍。
- 「8 位量化质量不如整数稳」不成立：在 FP8 原生硬件上，FP8 和 INT8 质量相近，FP8 工程上更省事；A100 上没有这个选项，不用纠结。
