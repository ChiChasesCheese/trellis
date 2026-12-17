---
id: aiq-sft-objective
node: t10.sft-objective-loss-masking
type: qa
step: 1
tags: [面试题, aiei::10.17]
---
## Q
**SFT · 训练目标**｜面试题 · 必会

SFT 的训练目标（loss）是什么？它和预训练的区别在哪？

## A
**一句话：** 还是 next-token 的 cross-entropy（交叉熵：模型给正确 token 的概率取负对数），只是只在回答部分上算：最大化"给定 prompt 时，理想回答出现的概率"。

```
L(θ) = − Σₜ log p_θ( yₜ | x, y₍<t₎ )      t 遍历回答 y 的每个 token
x = prompt（指令加上下文），y = 目标回答
```

- 每个 token 都是一次 |V| 类分类（|V| 是词表大小），teacher forcing：预测 yₜ 时输入的是真实的前 t−1 个回答 token，不是模型自己生成的。
- 梯度来自"正确 token 的概率应该更高"，没有"回答好不好"的概念，所以 SFT 学到的是模仿，不是优化质量。

**和预训练的区别：** 公式相同，区别在数据（成对样本而不是原始文本）和哪些位置算损失（只算回答）。

**Staff 层：**
- 损失怎么平均是一个隐含选择：按 token 平均时，长回答的 token 多，权重大；按样本平均则每条样本权重相等。换聚合方式会改变模型的长度偏好。梯度累积时若每个 micro-batch 各自平均再平均，和真正的大 batch 不等价（有训练框架出过这个 bug），要按全局 token 数归一化。
- 因为只是模仿，训练数据里的错误和啰嗦都会被学走；"loss 降了"只说明模仿得更像，不说明任务做得更好。
- 模仿的缺点（暴露偏差：训练时看真实前缀，推理时看自己生成的前缀，错误会累积）是后面接 preference 训练的一个动机。

<details class="pt" markdown="1"><summary>追问</summary>

- **怎么看 SFT 的 loss 曲线？** 通常头几十步快速下降，之后平缓；训练 loss 继续降而验证 loss 回升就是过拟合开始。验证 loss 是健康信号，选 checkpoint 看目标任务指标。

</details>
