---
id: aiq-6nd-flops
node: t02.nd-training-flops-estimate
type: qa
step: 1
tags: [面试题, aiei::2.10]
---
## Q
**训练算力估算 · 6ND**｜面试题 · 必会

怎么估算训练一个模型需要多少算力？现场估一下在 16,000 张 H100 上训练一个 405B 模型、15.6T token 要多久。

## A
**一句话：** 稠密 transformer 的训练算力约为 **C ≈ 6·N·D** FLOPs（N 是参数量，D 是训练 token 数）。再除以集群的**实际**吞吐（峰值 × 利用率）就得到时间。

**6 从哪来：**

- 前向：每个 token、每个参数一次乘加，即 2 FLOPs，合计 2N。
- 反向：要算对激活和对权重两组梯度，约为前向的 2 倍，合计 4N。
- 每 token 共 6N，D 个 token 就是 6·N·D。

```mermaid
flowchart TD
  A[C = 6·N·D] --> B[除以 GPU 数]
  B --> C[除以单卡峰值]
  C --> D[除以利用率 MFU]
  D --> E[得到秒数]
```

**现场算（假设写明）：**

```
C = 6 × 405e9 × 15.6e12 ≈ 3.8e25
peak 989e12 × MFU 0.4 ≈ 400e12
16384 × 400e12 = 6.6e18 FLOPs/s
t = 3.8e25 / 6.6e18 ≈ 5.8e6 s ≈ 67 d
```

假设：H100 BF16 稠密峰值约 989 TFLOPs，MFU 取 40%；MFU 50% 则约 54 天。

MFU（model FLOPs utilization）= 模型有效 FLOPs ÷ 硬件峰值。大规模训练通常落在 35–50%。

**这个估算忽略了什么（Staff 层）：**
- **注意力项：** 长上下文时，每 token 还要加约 12·层数·d_model·上下文长度 的 FLOPs，序列越长占比越大；上式在短上下文下准。
- **Activation recomputation：** 为省显存重算前向，实际约 8·N·D。
- **MoE 用 active 参数：** N 取每 token 实际用到的参数，不是总参数。DeepSeek-V3 的 37B active 对应的算力远小于 671B 总量的稠密模型。
- **故障与重启：** 万卡集群的有效训练时间低于上面算出的纯计算时间。
- **用法：** 听到「X 张 GPU 训 Y 天」，用它反推 MFU；MFU 高于 60% 或低于 20% 都值得追问。
