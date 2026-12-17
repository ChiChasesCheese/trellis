---
id: aiq-ft-memory-budget
node: t10.full-fine-tuning-vs-peft
type: qa
step: 2
tags: [讲解]
---
## Q
**微调显存账 · 7B 和 70B 各要多少**｜讲解

full fine-tuning 和 LoRA 微调，7B 与 70B 模型训练时各需要多少显存？

## A
**一句话：** Full fine-tuning 约 16 字节/参数，7B 要 108 GB，70B 要 1.1 TB，都得多卡；LoRA 把大头（梯度和优化器状态）只留给 adapter，7B 约 14 GB，70B 约 141 GB。

**假设：** BF16 混合精度加 AdamW。每个被训练的参数占：BF16 权重 2 + BF16 梯度 2 + FP32 主权重 4 + Adam 的 m、v 各 4（共 8）= 16 字节。冻结参数只存 BF16 权重，2 字节。**不含 activation**（与 batch、序列长度、是否 gradient checkpointing 相关）、框架开销和碎片。

| 方案 | 7B（6.74B 参数） | 70B（68.98B 参数） |
|---|---|---|
| Full，16 B/参数 | 108 GB | 1,104 GB |
| LoRA，底座 BF16 | 13.5 + 0.64 = 14.1 GB | 138 + 3.3 = 141 GB |
| 单卡 80 GB | LoRA 可以，full 不行 | LoRA 要 2 张，full 要 14 张以上 |

LoRA（给冻结权重旁加一对小矩阵 B·A 的 PEFT 方法，rank 是这对矩阵的中间维度）的 adapter 部分按 rank 16、套在所有线性层上算：7B 约 40M 参数，70B 约 207M 参数，按 16 B/参数存（adapter 用 FP32 权重 4、梯度 4、Adam 8，共 16）。

**Full 怎么装下：** 把参数、梯度、优化器状态切到多卡（ZeRO 或 FSDP，把参数、梯度、优化器状态按卡分片的方案）。108 GB 切到 8 张卡，每张约 13.5 GB，再加 activation。

**Staff 层：**
- 7B LoRA 的 14 GB 里 13.5 GB 是冻结底座，adapter 的 0.64 GB 才是新增。底座本身再被量化成 4 bit，就是 QLoRA（4 bit 底座加 LoRA adapter）的思路。
- Activation 往往是 LoRA 训练的真正瓶颈：LoRA 不减少反向传播要保存的中间结果。长序列时要用 gradient checkpointing（反向时重算，省显存、多约三分之一计算）。
- 把这些数当作下限：实际要留 10% 到 20% 余量给碎片、通信缓冲和 CUDA context。
