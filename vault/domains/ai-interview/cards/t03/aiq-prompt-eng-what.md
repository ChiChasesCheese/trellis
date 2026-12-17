---
id: aiq-prompt-eng-what
node: t03.prompt-engineering-context-engineering
type: qa
step: 1
tags: [面试题, aiei::3.1]
---
## Q
**Prompt engineering · 是什么，为什么是核心技能**｜面试题 · 必会

什么是 prompt engineering？为什么做 LLM 应用时它几乎总是第一步？现在大家为什么更常说 context engineering？

## A
**一句话：** Prompt engineering 是不改权重、只靠设计模型看到的输入来拿到想要的输出。它是最便宜、最快、最容易回滚的杠杆，所以总是第一步。Context engineering 是它的升级版：设计的对象从「一句话」变成模型每次请求看到的**全部信息**。

```mermaid
flowchart TD
  A[Prompting] --> B[改一个字符串]
  B --> C{够用?}
  C -->|缺知识| D[加 RAG]
  C -->|行为不稳| E[Fine-tuning]
  C -->|够了| F[上线]
```

| 杠杆 | 迭代周期 | 回滚 |
|---|---|---|
| Prompt | 分钟 | 改回字符串 |
| RAG | 天 | 换索引 |
| Fine-tune | 周 | 重训或换模型 |

**为什么叫 context engineering：** 模型看到的是一整个 context window：system prompt、示例、检索文档、工具定义、历史、输出格式，全部拼成一个 token 序列。问题从「这句话怎么写」变成「模型要做好这件事，需要看到什么、不该看到什么、各占多少 token」。

**Staff 层：**
- Prompt 是**行为的规格说明**，改一个词可能改变所有请求的输出，所以它要像代码一样进版本控制、有测试集，并且跟着模型版本重测。
- Prompt 的天花板：它给不了模型没有的知识，也难以让模型在所有输入上稳定地遵守同一个很细的行为。这时才轮到 RAG 和微调。
- 前沿模型越强，「话术技巧」的收益越小，信息的选择和组织（给什么、放哪、删什么）的收益越大。

<details class="pt" markdown="1"><summary>追问</summary>

- **Prompt engineering 会被模型变强淘汰吗？** 技巧类的（「深呼吸」「我给你小费」）会。规格类的（说清目标、约束、格式、边界）不会，因为模型无法猜出你的业务要求。

</details>
