---
id: aiq-ppo-memory
node: t11.ppo
type: qa
step: 2
tags: [讲解]
---
## Q
**PPO · 四个模型的显存账**｜讲解 · 追问

用 PPO 对一个 7B 模型做 RLHF，四个模型放下需要多少显存？哪些要优化器状态？

## A
**一句话：** 只有 policy 和 critic 要训练，要放权重、梯度和 Adam 状态，每个约 16 字节每参数；reference 和 reward model 只推理，约 2 字节每参数。7B 光这四份就约 250 GB，还没算激活和生成时的 KV cache。

**算法（混合精度训练，Adam）：**

```
训练中的模型：  bf16 权重 2 + bf16 梯度 2 + fp32 主权重 4 + Adam 一阶矩 4 + 二阶矩 4 = 16 B/参数
只推理的模型：  bf16 权重 2 B/参数
```

| 模型 | 状态 | 7B 的大小 |
|---|---|---|
| policy | 训练 | 7e9 × 16 = 112 GB |
| critic | 训练 | 112 GB |
| reference | 冻结 | 7e9 × 2 = 14 GB |
| reward model | 冻结 | 14 GB |
| 合计 | | 252 GB |

单卡 80 GB 放不下，必须把权重、梯度和优化器状态切开摊到多张卡上（ZeRO、FSDP 这类分片训练，或张量并行）。

**忽略了什么：** 激活值（可用 gradient checkpointing 换算力）、生成阶段的 KV cache、生成引擎和训练引擎各自的一份权重拷贝（rollout 常用 vLLM 一类的推理引擎，权重要在训练和推理间同步）。

**降低显存的做法：**
- critic 与 policy 共享主干，只多一个 value 头：省下一份 112 GB，代价是两个目标的梯度互相干扰。
- 用 LoRA（只训练挂在冻结权重旁的小矩阵）训 policy 和 critic：优化器状态几乎消失，reference 可以直接是「关掉 adapter 的 policy」，省一份权重。
- 去掉 critic（GRPO）或去掉 RL（DPO，只剩 policy 加 reference）。

**Staff 层：**
- 70B 时同一算法得 70e9 × 16 = 1.12 TB 一份，两份训练模型就是 2.24 TB 加 280 GB，单节点 8 卡放不下，必须多节点，通信成为瓶颈。
- 显存只是一面，另一面是 rollout 时间：生成要自回归逐 token 做，常占一次迭代的大部分墙钟时间，GPU 在训练和生成间来回切换会有空转。
