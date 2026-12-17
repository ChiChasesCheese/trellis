---
id: aiq-rag-triad
node: t04.rag-evaluation-triad
type: qa
step: 1
tags: [面试题, aiei::4.9]
---
## Q
**RAG evaluation · triad**｜面试题 · 必会

怎么评估一个 RAG 系统，而不只是「答案看起来还行」？

## A
**一句话：** 检索和生成会各自失败，所以分开量。三个维度：context relevance（取回的块相关吗）、groundedness（答案有证据支持吗）、answer relevance（答案回答了问题吗）。

```mermaid
flowchart TD
  Q[问题] --> C[检索的块]
  C --> A[答案]
  Q -. context relevance .-> C
  C -. groundedness .-> A
  Q -. answer relevance .-> A
```

| 现象 | 诊断 |
|---|---|
| context relevance 低 | 检索坏了：切块、embedding、过滤、缺 BM25 |
| 相关度高、groundedness 低 | 生成在编造：证据对了但没照着答 |
| groundedness 高、answer relevance 低 | 答了证据里有的，但没答问题；常见于检索偏题 |

**怎么打分：** context relevance 有标注就用 recall@k、MRR、NDCG，没有就用 LLM judge 逐块判断；groundedness 用 NLI 模型或 LLM judge 把答案拆成原子陈述，逐条在证据里核对；answer relevance 通常用 LLM judge。RAGAS 一类框架把这些打包好了。

**Staff 层：**
- 三个指标都靠 LLM judge 时，judge 本身要先校准：抽 100 条人工标注，看 judge 和人的一致率，再信它的分数。
- 只报平均数会骗人：按 query 类型、文档来源、语言、租户切片，往往是某一类系统性出错而均值看着正常。
- 还要有 **不该答** 的测试：知识库里没有答案的问题，正确行为是拒答。只测「有答案」的集合，会鼓励模型乱答。
- 线上用抽样加用户反馈（点踩、改写重问）补离线集，因为真实 query 分布会漂。
