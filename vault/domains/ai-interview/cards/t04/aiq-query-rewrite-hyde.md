---
id: aiq-query-rewrite-hyde
node: t04.self-rag-crag-query-reformulation-hyde
type: qa
step: 1
tags: [面试题, aiei::4.13]
---
## Q
**Query reformulation · HyDE**｜面试题 · 必会

什么是 query reformulation？HyDE 在其中处于什么位置？

## A
**一句话：** 用户的说法常常和文档的写法对不上，所以第一次检索不好时，改写 query 再查。**HyDE**（Hypothetical Document Embeddings）是其中一种特殊做法：让 LLM 先写一段「假想的答案」，用这段假答案去做 embedding 检索，而不是用原 query。

**常见的改写：**
- 补关键词、展开缩写。
- 把多意图的问题拆成几个子 query，分别检索再合并。
- 针对特定字段（时间、产品、文档类型）加过滤条件。
- 用对话历史把「它的价格呢」补全成独立的完整问题。

```mermaid
flowchart TD
  Q[如何修复 503] --> L[LLM 写假想答案]
  L --> E[对假答案做 embedding]
  E --> R[在向量库检索]
  R --> D[取回真实文档]
```

**为什么 HyDE 有效：** query 是问句，文档是陈述说明，两者在向量空间里并不贴近。假答案即使细节不对，措辞和结构像目标文档，embedding 就会更接近真正的文档。

**代价和风险：** 检索前多一次 LLM 调用，增加延迟和成本；假答案如果方向错了，会把检索带偏。query 本来就很清楚、领域术语一致时，直接 embedding 往往一样好。

**Staff 层：**
- HyDE 对**短、含糊、措辞和文档不一致**的 query 收益最大；对 ID、错误码这类精确串帮助不大，那是 BM25 的活。
- 改写的数量是成本旋钮：生成 3 个改写加原 query，4 路检索，再用 RRF 融合，延迟靠并行抵消，而 token 成本是 4 路检索加一次生成调用。
- 评测要看分桶：按 query 类型比较「有 / 无改写」的 recall@k，别用总体均值，改写常常让一部分变好、另一部分变差。
