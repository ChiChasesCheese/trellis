---
id: aiq-prompt-tuning-vs-prompting
node: t10.prompt-tuning-prefix-tuning
type: qa
step: 1
tags: [面试题, aiei::10.6]
---
## Q
**Prompt tuning · 和 prompting 的区别、模型大小的影响**｜面试题 · 必会

prompt tuning 和普通的 instruction prompting、few-shot prompting 有什么区别？模型大小有影响吗？

## A
**一句话：** 普通 prompting 用人写的离散 token，不训练；prompt tuning 在输入 embedding 前面拼 k 个**可学习的连续向量**（soft prompt），冻结整个模型，只用梯度训这 k 个向量。模型越大，效果越接近 full fine-tuning；小模型上差距明显。

| | 手写 prompt | Prompt tuning |
|---|---|---|
| 形式 | 离散的词 | 连续向量，不对应任何词 |
| 怎么得到 | 人试写 | 梯度下降 |
| 可训练参数 | 0 | k × hidden |
| 每个任务存什么 | 一段文字 | 一个小张量 |

**算量（先说假设）：** 20 个 soft token，hidden = 4096：20 × 4096 = 81,920 个参数，约 160 KB（BF16）。7B 模型的 0.001%。

**为什么大模型更适合：** 只在输入层改动，容量极小，它靠"把冻结的模型引到正确的任务模式"起作用。大模型的内部表示更丰富、能力已经在里面，一个引导向量就够；小模型没有足够的现成能力，需要改内部权重。原始论文的结果是：随着模型从亿级涨到百亿级参数，soft prompt 与 full fine-tuning 的差距逐渐消失。

**限制：**
- 对大幅改变行为、深度领域适配的任务容量不够。
- 学到的向量不可读，不能像手写 prompt 那样直接改一句话来修 bug。
- 训练对初始化和学习率敏感：用真实词的 embedding 初始化通常比随机初始化稳。

**Staff 层：**
- 今天它在业界用得很少：LoRA 的效果更稳、对模型大小不挑，工具链也更成熟。知道它是为了解释"PEFT 的容量谱系"：prompt tuning（输入层）< prefix tuning（每层）< LoRA（权重增量）。
- 一个仍然成立的特点：同一个 batch 里可以混合不同任务的 soft prompt，不需要换模型；每个请求只多 k 个位置，对 KV cache 和延迟的影响小。
- 它占用上下文窗口：k 个 soft token 每个请求都要付 attention 和 KV cache 的位置。
