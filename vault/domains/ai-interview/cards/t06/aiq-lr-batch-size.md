---
id: aiq-lr-batch-size
node: t06.learning-rate-schedule-warmup-cosine-decay-lr-sc
type: qa
step: 2
tags: [面试题, aiei::9.13]
---
## Q
**LR 与 batch size · 缩放规则**｜面试题 · 追问

典型的 LLM 预训练学习率 schedule 是怎样的？batch size 变大时，学习率要怎么跟着调？

## A
**一句话：** Warmup（前 1–5% 的步数）加 cosine decay 到峰值的约 10%。Batch 变大 k 倍，gradient 噪声变小，可以用更大的学习率：SGD 常用**线性缩放**（lr × k），Adam 类优化器常用**平方根缩放**（lr × √k）；两者只是起点，峰值 lr 最终要靠小规模扫描定。

**数字例子：** batch 从 1024 序列增到 4096（k = 4）：
- 线性规则：lr × 4
- 平方根规则：lr × 2

**为什么能放大：** k 倍样本的平均让 gradient 方差降到约 1/k，同样的步长更“稳”，也可以走得更远。**到 critical batch size 之后失效：** 再增大 batch，每步的噪声已经很小，剩下的是 gradient 本身的曲率限制，多出的样本就浪费了，步数不再减少。

**怎么落地：**
1. 先按显存和吞吐定 batch size。
2. 用小模型或短训练扫几个峰值 lr，按规则外推到目标 batch。
3. 增大 batch、用大 lr 时，warmup 常要更长，因为大 lr 的初期风险更高。

**Staff 层：**
- 线性缩放规则来自 SGD 训练图像模型的实验，不是为 Adam 和 LLM 推导的，直接套用在 Adam 上经常偏大；平方根规则对 Adam 类有理论分析支持，但在 LLM 上仍只是起点。
- 模型更大时峰值 lr 通常更小，所以“大模型加大 batch”两个方向的调整会部分抵消，只能靠实验。
- Critical batch size 随训练推进会变大（后期 gradient 更小，噪声占比更高），所以有些训练会在中途增大 batch，而不是改学习率。
- 换算成 token：schedule 最好用 token 数而不是步数描述，这样改 batch 时不会让 warmup 和 decay 的位置错位。
