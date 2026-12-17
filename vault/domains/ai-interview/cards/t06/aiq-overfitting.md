---
id: aiq-overfitting
node: t06.overfitting-regularization
type: qa
step: 1
tags: [面试题, aiei::6.17]
---
## Q
**Overfitting · 诊断与预防**｜面试题 · 必会

什么是 overfitting？在深度学习里怎么预防？LLM 预训练和微调的情况一样吗？

## A
**一句话：** Overfitting 是模型记住了训练集的细节和噪声，**训练 loss 低、验证 loss 高**。Underfitting 相反：两者都高。

```mermaid
flowchart TD
  A[比较训练与验证 loss] --> B{训练 loss 高?}
  B -->|是| C[欠拟合 加容量或训练更久]
  B -->|否| D{验证明显更高?}
  D -->|是| E[过拟合 正则或加数据]
  D -->|否| F[拟合健康]
```

**例子：** 训练 loss 1.8、验证 loss 2.4，差 0.6，且验证 loss 已经开始回升，是过拟合信号。训练 2.6、验证 2.7，两者都高且接近，是欠拟合。

**预防手段：**
- 更多数据、去重：最有效。
- Dropout：训练时随机把一部分输出置 0。
- Weight decay：惩罚过大的权重。
- Early stopping：验证 loss 开始上升就停。
- 微调时：用小学习率（1e-5 到 5e-5 量级），用 LoRA 只训练少量参数，限制 epoch 数。

**LLM 的情况分两段：**
- **预训练：** 数据是万亿 token，大多数训练不到 1 个 epoch（每条数据只见一次），经典过拟合很少见。真正的问题是**重复数据导致 memorization**（背下原文，有隐私和版权风险），所以要去重。
- **微调：** 数据只有几千到几百万条，跑 2–3 个 epoch 就可能背样本，过拟合是现实风险，要盯验证集。

**Staff 层：**
- 数据不够时重复使用并非立刻有害：data-constrained scaling 的实验发现，约 4 个 epoch 以内的重复，loss 与同量新数据几乎一样，之后收益才明显衰减。
- 验证集要和训练集真正独立（同源文档切分、去重后再划），否则验证 loss 也会偏低，掩盖过拟合。
- 微调后验证 loss 最低的 checkpoint 不一定是任务指标最好的：loss 降到最低后，模型可能变得过度自信，要同时看任务指标。
- Memorization 的衡量：给模型训练文本的前缀，看它能否逐字续写后文；重复次数越多，逐字复现率越高。
