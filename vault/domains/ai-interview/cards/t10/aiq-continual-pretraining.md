---
id: aiq-continual-pretraining
node: t10.sft-continual-pretraining-what-sft-changes
type: qa
step: 2
tags: [面试题, aiei::10.5]
---
## Q
**Continual pretraining · 和 SFT 的区别**｜面试题 · 必会

什么是 continual pretraining（也叫 domain-adaptive pretraining）？它和 SFT 有什么区别，什么时候该用？

## A
**一句话：** Continual pretraining 在大批**无标注领域文本**上继续用预训练的 next-token 损失训练，目标是让模型**学到领域知识和语言**；SFT 用成对样本、只算回答的损失，目标是**教回答方式**。两者互补，顺序是先 continual pretraining，再 SFT。

```mermaid
flowchart TD
  A[通用预训练底座] --> B[继续预训练]
  B --> C[SFT]
  C --> D[可选 alignment]
```

| | Continual pretraining | SFT |
|---|---|---|
| 数据 | 领域原文，数十亿 token | 精选样本，百万 token 级 |
| 损失 | 所有 token | 回答 token |
| 学到 | 领域术语、事实、新语言或代码 | 指令遵循、格式、风格 |
| 风险 | 通用能力遗忘 | 过拟合、风格漂移 |

**什么时候值得：** 领域语料和通用语料差别很大（新语言、专业词汇、特殊代码库），底座对它的困惑度（perplexity，模型对文本的"意外程度"）高；只是格式和风格问题就不值得。

**算一笔账（假设 7B 模型、100 亿 token、A100 峰值 312 TFLOPs、利用率 40%、训练 FLOPs ≈ 6 × 参数 × token）：**
- 6 × 7×10⁹ × 10¹⁰ = 4.2×10²⁰ FLOPs，÷ (312×10¹² × 0.4) ≈ 3.4×10⁶ 秒，约 940 GPU 小时，8 卡约 5 天。
- 同一个 7B 做 SFT：1 万条 × 1,000 token × 3 个 epoch = 3×10⁷ token，FLOPs 约 1.3×10¹⁸，只有前者的 0.3%。
- 这笔账没算 activation 重算、数据加载和通信损耗。

**Staff 层：**
- 只喂领域数据会遗忘通用能力，常见做法是混入一部分通用数据（replay），学习率比原预训练峰值低，并有短 warmup。混多少没有通用数，要用通用 benchmark 和领域 eval 一起调。
- 它是全参数训练，显存约 16 字节/参数（含 AdamW 状态），7B 约 108 GB，要多卡切分。
- 如果只是想让模型"知道"一批会变的文档，别 continual pretraining，用 RAG。
