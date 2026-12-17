---
id: aiq-calibration-ece
node: t05.calibration-ece
type: qa
step: 1
tags: [面试题, aiei::5.2]
---
## Q
**Calibration · ECE**｜面试题 · 必会

怎么量化「模型的把握和它的正确率是否一致」？LLM 的 calibration 有什么特点？

## A
**一句话：** 用 Expected Calibration Error：把预测按 conf 分桶，每个桶里比较平均 conf 和实际准确率，按桶大小加权求平均差距。0 表示完全校准。

```
ECE = Σ_b (|B_b|/n) · |acc_b − conf_b|
```

b 是桶，|B_b| 是桶内条数，n 是总条数。

```mermaid
flowchart TD
  A[每条预测带 conf] --> B[按 conf 分桶]
  B --> C[桶内算准确率]
  B --> D[桶内算平均 conf]
  C --> E[取两者差的绝对值]
  D --> E
  E --> F[按桶大小加权求和]
```

**算一下：** 1000 条预测分 4 个桶（条数 / 平均 conf / 准确率）：200 / 0.55 / 0.52，300 / 0.75 / 0.66，300 / 0.90 / 0.72，200 / 0.98 / 0.85。ECE = 0.2×0.03 + 0.3×0.09 + 0.3×0.18 + 0.2×0.13 = 0.113。预测越自信差距越大：典型的**过度自信**。

**LLM 的特点：** base model 的 token 概率通常校准得不错；RLHF 之后明显变差，常见解释是人类偏好听起来笃定的回答，reward model 学到这点，policy（被训练的模型）就学会了「语气肯定」；这是解释而非定论。

**Staff 层：**
- **ECE 小不等于有用：** 一个永远报告「70%」的模型，只有总体准确率恰好是 70% 时 ECE 才为零（只有一个桶，|acc − 0.7| = 0）；准确率若是 60%，ECE 就是 0.1。即使为零，它也分不出哪些答案该信。要同时看**区分度**（AUROC：把握能否把对的和错的分开）和 Brier score。
- ECE 对分桶数和样本量敏感，每个桶样本太少时噪声很大；常用 10–15 个等宽桶或等样本桶，并报告置信区间。
- 把握从哪来是难点：开源模型可用选项 token 的概率；闭源 API 常只能让模型口头说「把握几成」（verbalized confidence），一般比 token 概率更不准。
- 补救：在留出集上做 **temperature scaling**（拟合一个标量 T 缩放 logits），不改变预测只改变把握，几乎免费。
