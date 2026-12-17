---
id: aiq-qlora-memory
node: t10.qlora
type: qa
step: 2
tags: [讲解]
---
## Q
**QLoRA 显存账 · 7B 和 70B 要多少**｜讲解

用 QLoRA 微调 7B 和 70B 模型，权重和优化器大约占多少显存？单卡放得下吗？

## A
**一句话：** 7B 约 4.5 GB，70B 约 40 GB（均不含 activation），所以 7B 能在消费级显卡上训，70B 一张 80 GB 卡能放下权重和优化器，剩余给 activation。

**假设：**
- 底座线性层用 NF4，加 double quantization：每参数 4 + 0.127 = 4.127 bit。
- embedding 和输出层（lm_head，两个都是 词表 × hidden）保持 BF16，不量化。
- adapter：rank 16、挂全部线性层，FP32 存权重、梯度和 Adam 状态，16 字节/参数（4 + 4 + 8）。
- 不含 activation、CUDA context 和碎片。

| 项目 | 7B | 70B |
|---|---|---|
| 总参数 | 6.74B | 68.98B |
| embedding 加 lm_head（BF16） | 0.52 GB | 1.05 GB |
| 其余底座（NF4 加 double quant） | 3.34 GB | 35.31 GB |
| adapter 加优化器 | 0.64 GB | 3.31 GB |
| 合计 | 4.50 GB | 39.67 GB |

**算法：**
- 7B：(6.74B − 2 × 32000 × 4096) = 6.48B，× 4.127 ÷ 8 = 3.34 GB；embedding 加 lm_head 为 2 × 131M × 2 B = 0.52 GB；adapter 40M × 16 B = 0.64 GB。
- 70B：(68.98B − 2 × 32000 × 8192) = 68.45B，× 4.127 ÷ 8 = 35.31 GB；embedding 加 lm_head 1.05 GB；adapter 207M × 16 B = 3.31 GB。
- 对比 BF16 的 LoRA：7B 为 14.1 GB，70B 为 141 GB，QLoRA 把底座部分压到约 1/4。

**Staff 层：**
- 没有 double quantization 时每参数 4.5 bit：70B 底座变成 38.5 GB，多出约 3.2 GB。
- 70B 在 80 GB 卡上剩下约 40 GB 给 activation：序列长度和 batch 一起增大时先爆的是 activation，要用 gradient checkpointing 和更小的 micro-batch。
- 48 GB 卡跑 70B 要更紧：上面的 39.67 GB 加 activation 很快逼近上限，要降 rank、缩短序列。
- 拿到实际数字要用 `torch.cuda.max_memory_allocated` 测，上面只是下限。
