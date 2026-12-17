---
id: aiq-self-rag-crag
node: t04.self-rag-crag-query-reformulation-hyde
type: qa
step: 2
tags: [面试题, aiei::4.12]
---
## Q
**Self-RAG · CRAG**｜面试题 · 追问

Self-RAG 和 Corrective RAG（CRAG）是什么？它们怎么自我纠正检索？

## A
**一句话：** 都是在生成前后评估检索质量，区别在**判断放哪**：Self-RAG 把判断训练进模型内部；CRAG 用一个外部的轻量评估器。

**Self-RAG：** 训练模型输出特殊的 reflection token，在生成时自己决定：要不要检索（`[Retrieve]`）、取回的段落相关吗（`[IsRel]`）、自己的输出有证据支持吗（`[IsSup]`），还有整体回答有没有用（`[IsUse]`）。优点是组件少、集成紧；缺点是必须训练，不能只靠 prompt 套在现有模型上，且 token 要校准，否则过度检索或虚假自信。

**CRAG：** 外部评估器给每个取回的文档打分，按置信分走三条路：

```mermaid
flowchart TD
  Q[query] --> R[检索]
  R --> E[评估器打分]
  E -->|高| C[去掉无关句 再生成]
  E -->|低| W[网络搜索兜底]
  E -->|中| M[原结果加网络结果]
  C --> G[生成]
  W --> G
  M --> G
```

| | Self-RAG | CRAG |
|---|---|---|
| 判断在哪 | 模型内部（reflection token） | 外部评估器 |
| 要不要训练 | 要训练生成模型 | 只需要一个评估器 |
| 改现有系统 | 难 | 容易，加在检索和生成之间 |

**Staff 层：**
- 大多数团队不会训练 Self-RAG；工程上更常见的是把 CRAG 的思路用 prompt 实现：LLM judge 或小分类器给块打「相关 / 不相关 / 部分相关」，不相关就改写、换源或拒答。
- 评估器本身是新的故障点：它判断错（把相关块判成无关）会触发不必要的兜底。要在带标注的集合上单独量它的准确率和延迟。
- CRAG 的网络兜底会把不可信的外部内容引进来，要把它当不可信输入，进入 prompt 前过滤。
