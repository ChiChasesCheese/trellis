---
id: aiq-auto-cot
node: t03.chain-of-thought-prompting-auto-cot
type: qa
step: 2
tags: [面试题, aiei::3.12]
---
## Q
**Auto-CoT · 自动生成 CoT 示例**｜面试题 · 追问

手写高质量的 CoT 示例很费时间，能自动生成吗？要注意什么？

## A
**一句话：** 能。Auto-CoT 用 zero-shot CoT 给一批题目自动写出推理链，再把这些推理链当 few-shot 示例。关键是先**聚类**，每类取一个代表，保证示例多样。

```mermaid
flowchart TD
  A[题目池] --> B[Embedding 聚类]
  B --> C[每类取一个代表]
  C --> D[生成推理链]
  D --> E[过滤太长或有错的]
  E --> F[拼成示例 prompt]
```

**为什么要聚类：** 随机取的题常常相似，一旦其中一个推理链是错的，相似的题会一起被带偏；分散到不同类，错误不会集中。

**质量门：**
- 自动生成的推理链会含错，要过滤：太长、步骤太多、答案和标准答案不符的丢掉。
- 有标准答案的题，只保留得出正确答案的推理链（rejection sampling）。

**Staff 层：**
- 这个思想比 Auto-CoT 本身更重要：**用强模型生成示例或推理，给弱模型用**。现在更常见的是用大模型批量生成推理，再微调小模型，而不是每次都带着示例。
- 池子里要有标准答案或程序化的校验，不然你是在用错误数据教模型。
- 示例会随池子过期，要重跑并重新评测。

<details class="pt" markdown="1"><summary>追问</summary>

- **Contrastive CoT 是什么？** 示例里同时放正确和错误的推理，并标明哪个错、错在哪，让模型避开常见错误。了解即可，不如 Auto-CoT 常用。

</details>
