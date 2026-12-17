---
id: aiq-dropout-weight-decay
node: t06.overfitting-regularization
type: qa
step: 2
tags: [讲解]
---
## Q
**Dropout 与 weight decay · 各自怎么算**｜讲解 · 追问

Dropout 和 weight decay 的机制是什么？为什么现在的 LLM 预训练基本不用 dropout？

## A
**一句话：** Dropout 训练时随机丢掉一部分激活，逼模型不依赖单个 neuron；weight decay 每步把权重往 0 拉一点，偏好更小的权重、更简单的函数。

**Dropout 数字例子：** 丢弃率 p = 0.1，激活 [1, 2, 3, 4]。训练时随机把一个置 0，其余乘 1/(1−p) = 1.111 补回期望值，如 [1.11, 0, 3.33, 4.44]。**推理时关闭 dropout，不缩放**，因为训练时已经补过了（inverted dropout）。

**Weight decay 数字例子：** 在 loss 里加 `(λ/2)·‖θ‖²`，gradient 多出 `λθ`，普通 SGD 的更新变成 `θ ← θ(1 − ηλ) − η·g`。θ = 1，η = 0.1，λ = 0.01 时，每步先缩 0.1%。

**两者比较：**

| 项目 | Dropout | Weight decay |
|---|---|---|
| 作用对象 | 激活 | 权重 |
| 推理时 | 关闭 | 不涉及 |
| 现代预训练 | 通常设为 0 | 0.1 左右 |

**为什么预训练不用 dropout：** 训练不到 1 个 epoch，每个样本只见一次，没有“重复记忆”的机会，dropout 只会加噪声、拖慢收敛。微调时数据小，会重新用上，常用 0.1 以内。

**Staff 层：**
- Weight decay 在大规模预训练里仍保留，作用不仅是正则：它和学习率共同决定权重范数的平衡点，影响训练后期的稳定性。
- 不要把预训练里“dropout = 0”照搬到小数据微调：数据少、epoch 多时 dropout 仍是常用的正则。
