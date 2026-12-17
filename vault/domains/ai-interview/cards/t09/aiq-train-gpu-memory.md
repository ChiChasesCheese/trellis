---
id: aiq-train-gpu-memory
node: t09.gpu-gpu-memory
type: qa
step: 1
tags: [面试题, aiei::9.8]
---
## Q
**训练显存 · 钱花在哪**｜面试题 · 必会

训练一个 7B 模型时 GPU 显存都用在哪？一张 80 GB 的卡训得下吗？

## A
**一句话：** 显存分四块：权重、梯度、optimizer 状态、activation（forward 时为 backward 保存的中间结果）。前三块只和参数量有关，混合精度下 Adam 约 **16 字节/参数**，7B 就是 112 GB，单卡 80 GB 光这三块就放不下。

假设：7B 参数，混合精度训练（BF16 计算 + FP32 master），优化器 AdamW。每个参数：

| 项目 | 字节 | 7B 合计 |
|---|---|---|
| BF16 权重 | 2 | 14 GB |
| BF16 梯度 | 2 | 14 GB |
| FP32 master 权重 | 4 | 28 GB |
| Adam 一阶动量 m（FP32） | 4 | 28 GB |
| Adam 二阶动量 v（FP32） | 4 | 28 GB |
| **合计** | **16** | **112 GB** |

- **纯 FP32 训练也是 16 字节：** 权重 4 + 梯度 4 + m 4 + v 4。所以混合精度省的不是模型状态，而是 activation 和算力；这是常见误解。
- **activation 另算：** 取决于 batch、序列长度、层数、隐藏维度和是否 checkpoint，可以和模型状态一样大甚至更大。
- 把状态分片到 8 卡（ZeRO：每卡只存 1/8 的 optimizer 状态、梯度或权重）：只分片 optimizer 状态，每卡 (4 + 12/8)×7B = 38.5 GB；三样全分片，每卡 16/8×7B = 14 GB。

**Staff 层：**
- 估算口诀：训练显存 ≈ 16 × 参数量（字节）+ activation + 碎片和通信 buffer（再留 10–20%）。推理只要权重，所以 70B 推理 BF16 要 140 GB，而训练光模型状态就是 1.12 TB。
- 8-bit optimizer、BF16 动量、不留 FP32 master 都能压到 8–10 字节/参数，但会增加数值风险，只有显存确实不够时才换，并要重新验证收敛。
- 显存不够时的排查顺序：先看是模型状态还是 activation 爆（OOM 发生在 forward 末尾多半是 activation，发生在 optimizer.step 首次多半是状态），再选 ZeRO 或 checkpointing。
