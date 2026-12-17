---
id: aiq-base-vs-instruct
node: t02.base-model-instruction-tuned-model
type: qa
step: 1
tags: [面试题, aiei::2.24]
---
## Q
**Base vs instruction-tuned · 什么时候用哪个**｜面试题 · 必会

Base model 和 instruction-tuned model 有什么区别？什么时候选 base？

## A
**一句话：** Base 是预训练的原始产物，只会**续写**；instruction-tuned 在指令-回答对上继续训练过，通常还做过 preference alignment，会把 prompt 当任务。大多数应用用 instruct；只有要自己做大规模训练、或需要原始分布时才选 base。

| | Base | Instruct |
|---|---|---|
| 输入「总结这篇文章」 | 可能接着写更多指令 | 直接给摘要 |
| 输出分布 | 宽，接近训练语料 | 窄，偏向「有用助手」的风格 |
| 概率校准 | 较好 | 较差（过度自信） |
| 谁能拿到 | 只有 open-weight 家族 | 所有模型 |

```mermaid
flowchart TD
  A[要选哪个] --> B{要自己训练吗}
  B -->|数据多 差异大| C[Base]
  B -->|数据少| D[Instruct]
  A --> E{要原始分布吗}
  E -->|是| C
  E -->|否| D
```

**该选 base 的情形：**
- **数据量大、目标行为和 chat 差得远：** 例如从头做自己的 chat 格式、领域大规模 continued pretraining、特殊输出格式。Instruct 的「助手人格」会和目标打架。
- **要概率而不是文字：** 用 few-shot 续写加 logprobs 做分类或打分，base 的概率比 instruct 的更可信。
- **要多样性：** 生成合成数据、创作候选。Alignment 之后输出会收窄（mode collapse），base 采样更分散。

**Staff 层：**
- **「数据少就用 base」是错的：** 微调数据只有几百到几千条时，从 instruct 出发通常更好，因为它已经会遵循指令，你只需要把风格和领域对齐。数据到几十万条、行为差异大时，base 才占优势。
- **直接对 base 用 chat 模板或对 instruct 不用模板，都会掉质量：** 每个 instruct 模型有自己训练时的 chat template，推理时必须一致。
- **闭源没得选：** GPT、Claude、Gemini 只有 post-trained 版本。需要 base 就只能用 open-weight。
