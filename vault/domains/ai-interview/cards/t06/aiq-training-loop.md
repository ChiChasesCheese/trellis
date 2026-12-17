---
id: aiq-training-loop
node: t06.llm-training-loop
type: qa
step: 1
tags: [面试题, aiei::6.20]
---
## Q
**Training loop · 从数据到收敛的完整流程**｜面试题 · 必会

讲一遍 LLM 预训练的完整流程：从数据到收敛，每一段最容易出什么问题？

## A
**一句话：** 一步训练 = 取 batch → forward → loss → backward → clip → 优化器更新，重复上百万次，同时按 schedule 调学习率、定期存 checkpoint、盯曲线。

```mermaid
flowchart TD
  A[取一个 batch] --> B[forward 得 logits]
  B --> C[算 loss]
  C --> D[backward 得梯度]
  D --> E[clip 全局范数到 1.0]
  E --> F[AdamW 更新]
  F --> G[记录 loss 和范数]
  G --> A
```

**开始前：** 数据清洗（去重、过滤低质量、去隐私信息），BPE（反复合并高频字符对）tokenizer 切成 token，拼成定长序列；初始化权重；配置 AdamW（β₁ 0.9，β₂ 0.95，weight decay 0.1）和 warmup 加 cosine 的 schedule。

**每段的典型故障：**

| 阶段 | 症状 | 常见原因 |
|---|---|---|
| 数据 | loss 突然跳、重复文本 | 脏数据、重复、顺序问题 |
| 初始化 | 第 1 步 loss 远高于 ln V | 初始化或 label 错位 |
| 优化 | loss 尖峰、NaN | lr 过大、无 clipping、数值溢出 |
| 评估 | 训练降、验证升 | 重复数据或泄漏 |

**收敛怎么看：** 训练 loss 带噪声地平滑下降，验证 loss（perplexity）同步下降，gradient 范数稳定。没有“收敛到某个最小值”这回事：预训练在预算内按 scaling law 预计的 loss 停下，不是等 loss 不再降。

**算一下规模（假设）：** 8B 参数、15T token，训练算力约 6ND = 6 × 8e9 × 15e12 = 7.2e23 FLOPs。按 H100 的 BF16 稠密峰值约 989 TFLOPs、实际利用率（MFU，实际算力占峰值的比例）40% 算，每卡约 4e14 FLOPs/s，需要约 50 万 GPU 小时。忽略了 attention 的额外计算、重算、故障和重启，实际更高。Batch 4M token 时共约 375 万步。

**Staff 层：**
- 一张卡放不下时的并行：data parallel 每卡一份完整模型、处理不同 batch，gradient 用 all-reduce（所有卡求平均并同步）；tensor parallel 把单层的矩阵切到多卡；pipeline parallel 把不同层放到不同卡；ZeRO（零冗余优化）把优化器状态等分片。
- Checkpoint 要存权重、优化器状态、schedule 步数和 **dataloader 位置**，否则恢复后会重复或漏掉数据；每参数约 12 字节（FP32 主权重加 m、v），8B 约 96 GB。
- 循环里每个监控量都对应一类故障：loss 尖峰看数据和 lr，gradient 范数看 clipping，吞吐（tokens/s）看硬件和通信，lr 曲线看 schedule。
- 后训练（SFT、对齐）用小得多的学习率和 1–3 个 epoch，目标是改变行为，不是继续学知识，过度训练会遗忘预训练知识。
