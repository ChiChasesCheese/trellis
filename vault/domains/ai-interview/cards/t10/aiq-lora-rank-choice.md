---
id: aiq-lora-rank-choice
node: t10.lora-rank-lora-hyperparameters
type: qa
step: 2
tags: [面试题, aiei::10.13]
---
## Q
**LoRA · rank 和覆盖层怎么选**｜面试题 · 必会

LoRA 的 rank 和 layer coverage 怎么选？效果不够时先加 rank 吗？

## A
**一句话：** 按"目标行为离底座有多远"选：风格和语气小 rank 就够（4 到 16），新格式或结构化输出要更高（16 到 64）。效果不够时**先确认 target modules 覆盖了所有线性层（含 MLP），再加 rank**，不要只盯着 rank。

| 任务 | rank | 覆盖 |
|---|---|---|
| 语气、公司口吻 | 8 到 16 | 全部线性层 |
| 稳定输出 JSON、多步模板 | 16 到 64 | 全部线性层 |
| function call 参数 | 16 到 64 | 全部线性层 |
| 新领域、新术语 | 64 以上或转 full | 所有线性层 |

```mermaid
flowchart TD
  A[效果不够] --> B{训练 loss 也降不下去}
  B -->|是 欠拟合| C[扩大挂载范围]
  C --> D[再加 rank]
  B -->|否 过拟合| E[减 rank 加数据]
  D --> F[仍到顶 考虑 full]
```

**先诊断是欠拟合还是过拟合：**
- 训练 loss 降不下去：容量不足，扩大覆盖、加 rank。
- 训练 loss 很低、验证和 eval 差：过拟合，应该减 rank、加 dropout、加数据，加容量反而更糟。
- 两者都好但 eval 不好：是数据或评测的问题，不是 LoRA 的问题。

**层覆盖：** 默认所有层。预算紧只挂一部分层时，不一定要挂靠近输出的层，要用 eval 比较；"只挂后面几层"能省显存，但学难行为时容易欠拟合。

**Staff 层：**
- 同样的参数预算，把 r 摊开给更多矩阵通常比集中在 attention 里加 rank 更好：2025 年的系统对比（Thinking Machines）里，只挂 attention、rank 256 的 LoRA 仍不如只挂 MLP、rank 128 的（参数量相当），在 MLP 之外再加 attention 也没有额外收益。
- 实测办法：在 r = 8、16、64 三点，各挂 attention 和全部线性层两种配置，共六次训练，画 eval 对 adapter 参数量的曲线，选拐点。
- Rank 加倍，adapter 参数、梯度和优化器显存加倍，但相对底座仍很小（r = 16 时全线性层约 0.6%），所以成本通常不是限制，数据量才是。
