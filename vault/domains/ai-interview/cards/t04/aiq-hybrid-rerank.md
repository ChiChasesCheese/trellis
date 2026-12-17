---
id: aiq-hybrid-rerank
node: t04.embedding-bm25-hybrid-re-ranking-hybrid-retrieva
type: qa
step: 3
tags: [面试题, aiei::4.6]
---
## Q
**Hybrid retrieval · re-ranking**｜面试题 · 必会

讲讲 hybrid retrieval 和 re-ranking。为什么企业 RAG 普遍用它们？什么时候 re-ranking 值得多花这笔成本？

## A
**一句话：** 两阶段：第一阶段用便宜的方法**多捞**（dense + BM25 融合，保证 recall），第二阶段用贵的模型**精排**（cross-encoder，保证 precision）。慢模型只看几十个候选，不用扫全库。

```mermaid
flowchart TD
  Q[query] --> D[dense top 50]
  Q --> B[BM25 top 50]
  D --> F[RRF 融合]
  B --> F
  F --> R[cross-encoder 精排]
  R --> K[取前 5 块]
```

**融合用 RRF（reciprocal rank fusion）：** 只看名次，不看分数，所以不用把 BM25 分数和 cosine 对齐：

`RRF(d) = Σ_ranker 1 / (60 + rank_ranker(d))`

例：文档 X 在 dense 排第 1、在 BM25 排第 3，得 1/61 + 1/63 ≈ 0.0323；文档 Y 两边都排第 2，得 2/62 ≈ 0.0323。常数 60 让「名次靠前」的差别变平缓，被两路同时看好的文档会浮上来。

**bi-encoder 与 cross-encoder：**
- bi-encoder 分别编码 query 和块，只能比向量，所以块向量能离线算好。
- cross-encoder 把 query 和块拼在一起过一次模型，直接输出相关分，能看到词与词之间的交互，所以准，但每个候选都要完整推理一次，不能预计算。

**什么时候值得：** 检索错误代价高（合规、医疗、客服）、语料大而杂、query 含糊时值得；语料小且干净，或延迟预算很紧时可以省。

**Staff 层：**
- 延迟账：50 个候选 × 约 300 token ≈ 1.5 万 token 要过 cross-encoder，批处理后在 GPU 上，小 reranker 通常几十毫秒，大模型可到几百毫秒，以自己的硬件实测为准。候选数 N 是旋钮，别默认取 100；用 gold 集画「N 和 recall / 延迟」曲线。
- 重排只改变候选的顺序，找不回第一阶段没捞到的文档，所以第一阶段的 recall@50 是整条链路的上限，先量它。
- re-ranker 也可以换成 LLM 打分，更准但贵很多、也更慢；先上专用 cross-encoder。
