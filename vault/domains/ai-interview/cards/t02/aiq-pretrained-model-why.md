---
id: aiq-pretrained-model-why
node: t02.pretraining-foundation-model
type: qa
step: 1
tags: [面试题, aiei::2.1]
---
## Q
**Pretrained model · 是什么、为什么重要**｜面试题 · 必会

什么是 pretrained language model？为什么现在几乎所有应用都从它开始，而不是为每个任务单独训练一个模型？

## A
**一句话：** Pretrained model 是在海量无标注文本上，用 self-supervised 目标（预测下一个 token）训练出来的 transformer。训练一次、成本极高，权重却能复用到所有下游任务，所以后面的 fine-tuning、prompting、RAG 都是在摊薄这一次投入。

```mermaid
flowchart TD
  A[海量无标注文本] --> B[预测下一个 token]
  B --> C[Pretrained 权重]
  C --> D[Prompting]
  C --> E[Fine-tuning]
  C --> F[RAG 与 agent]
```

**Self-supervised：** 标签就是文本自己的下一个词，不需要人标注。损失是交叉熵：

```
L = −(1/T) · Σₜ log p(xₜ | x₁ … xₜ₋₁)
perplexity = exp(L)
```

Perplexity 可以读成「模型每一步平均在多少个等可能的词之间犹豫」。

**为什么重要，三点：**
- **知识：** 语法、事实、代码、推理套路都压进权重里，任何下游数据集都比不上这个量级。
- **复用：** 同一份权重靠 prompt 或少量数据就能做摘要、分类、翻译、代码。
- **涌现的 in-context learning：** 规模够大时，模型不改权重，只看 prompt 里的几个例子就能学会新任务。GPT-2 与 GPT-3 目标相同，GPT-3 才表现出这种能力，说明它来自规模，不来自目标函数。

**Staff 层：**
- **成本不对称：** GPT-3 的训练算力有第三方估算约 460 万美元（只算 GPU 时间，不含研发和失败的实验）。下游团队微调只花几千美元，prompting 近乎零。这条不对称决定了整个行业的分工。
- **知识冻结在权重里：** 有 knowledge cutoff，不能增量更新，也不能保证引用的出处。所以「时效性」「可追溯」这类需求要靠 RAG，不能靠换更大的模型。
- **Perplexity 只在同一 tokenizer、同一评测集上可比。** 不同 tokenizer 的模型要换成 bits per byte 才能比。

<details class="pt" markdown="1"><summary>追问</summary>

- **「预训练模型」和「训练好能用的模型」是一回事吗？** 不是。Base model 只会续写文本，不会听指令；能对话的版本还经过 instruction tuning 和 alignment。
- **预训练为什么不需要标注？** 文本天然带有监督信号：每个位置的下一个 token 就是标签，语料有多大，训练样本就有多少。

</details>
