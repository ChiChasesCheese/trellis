---
id: aiq-rmsnorm
node: t07.layernorm-rmsnorm-batchnorm-normalization
type: qa
step: 2
tags: [面试题, aiei::7.12]
---
## Q
**RMSNorm · 与 LayerNorm、BatchNorm 对比**｜面试题 · 必会

RMSNorm、LayerNorm、BatchNorm 怎么比？为什么现代 LLM 都换成了 RMSNorm？

## A
**一句话：** RMSNorm 是 LayerNorm 去掉「减均值」和「加 β」，只做缩放：除以向量的均方根。少一步计算和 d 个参数，质量几乎不变，所以 LLaMA、Mistral、Gemma、Qwen 都用它。

```
LayerNorm:  y = γ ⊙ (x − mean(x)) / √(var(x) + ε) + β
RMSNorm:    y = γ ⊙ x / √(mean(x²) + ε)
```

| | BatchNorm | LayerNorm | RMSNorm |
|---|---|---|---|
| 统计沿 | batch | 特征 | 特征 |
| 减均值 | 是 | 是 | 否 |
| 参数 | γ β | γ β | 只有 γ |
| 依赖 batch | 是 | 否 | 否 |

**为什么能去掉减均值：** 经验结论是起作用的是**重新缩放**（让向量的尺度稳定），不是**重新居中**。去掉居中后，论文和后续实践里质量几乎不降，省下一次 reduction（对一整行求和）和一次减法。

**速度：** RMSNorm 论文在自己的实验里测到 norm 本身快 7%–64%（取决于模型和实现）。但 LLM 里 norm 只占一步时间的很小一部分，端到端收益远小于这个数字；主要吸引力是简单、没有 β、不容易出数值问题。

**没有归一化行不行：** 不行。激活的尺度会随层数漂移，梯度爆炸或消失，学习率和初始化要调得极其精细。深层 transformer 里 norm 不是可选项。

**Staff 层：**
- 实现上平方和要用 fp32 累加：fp16 做 x² 容易溢出，bf16 的尾数短、累加会丢精度，算完再 cast 回去。norm 常常和残差相加融合成一个 kernel（fused add + RMSNorm），因为它受显存带宽限制，不是算力限制。
- **QK-norm** 就是对 q、k 各做一次 RMSNorm，用来压 attention logit，是大模型稳定训练的常见补丁。
- 有人尝试完全去掉 norm：2025 年的工作用逐元素的 tanh(α·x) 替换它，在不少设置下持平；主流 LLM 仍然用 RMSNorm。
