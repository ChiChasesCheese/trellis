---
id: aiq-clm
node: t06.clm-mlm
type: qa
step: 1
tags: [面试题, aiei::6.6]
---
## Q
**CLM · causal language modeling**｜面试题 · 必会

Causal language modeling 是怎么变成一个自监督目标的？训练时怎么保证模型看不到“未来”？

## A
**一句话：** 给定一段文本 x₁…x_T，让模型在每个位置 t 根据 x₁…x_t 预测 x_{t+1}。**答案就是文本里的下一个 token，不用人标注。** 一篇 1000 token 的文档提供 999 个预测任务，而且这些任务在一次 forward 里**同时算完**。

```mermaid
flowchart TD
  A[文本 x1 到 xT] --> B[输入 x1 到 xT-1]
  A --> C[目标 x2 到 xT]
  B --> D[带 mask 的模型]
  D --> E[每个位置的下一 token 分布]
  E --> F[和目标算 loss]
```

**具体例子：** “我 爱 吃 苹果”，四个 token，产生三条训练样本：
- 看到 `我` → 目标 `爱`
- 看到 `我 爱` → 目标 `吃`
- 看到 `我 爱 吃` → 目标 `苹果`

**Causal mask：** attention 的得分矩阵里，位置 t 对 t 之后的位置打分设为 −∞，softmax 后权重为 0。三个样本因此能一次算完而互不泄漏答案。训练时每个位置都用**真实的前缀**（teacher forcing），推理时用自己刚生成的 token。

**Staff 层：**
- 每个 token 都是训练信号，数据利用率 100%；MLM 只有约 15% 的位置有 loss。
- 训练与推理的差异（exposure bias）：训练见到的前缀永远是真的，推理里前缀带自己的错误。实践里靠规模、后面的 SFT/RL 缓解，不靠修改预训练目标。
- 把多篇文档拼成一个定长序列（packing）提高利用率时，要用 attention mask 阻止跨文档互相看见，否则前一篇文档会污染后一篇的预测。
- Loss 里通常含 EOS（结束符）这一类 token，模型靠它学会何时停。
