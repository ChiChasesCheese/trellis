---
id: aiq-dense-retrieval
node: t04.embedding-bm25-hybrid-re-ranking-hybrid-retrieva
type: qa
step: 1
tags: [讲解]
---
## Q
**Dense retrieval · 怎么工作、花多少**｜讲解 · 必会

embedding 检索（dense retrieval）具体怎么工作？为什么能在百万级向量里毫秒级查到？

## A
**一句话：** 一个 bi-encoder 把 query 和每个块各自编码成一个向量，查询时算 query 向量和块向量的相似度（cosine 或内积），取最大的 k 个。块向量离线算好，在线只编码 query。

- **精确搜索**要和每个向量比一次，N 个向量就是 N × 维度次乘加。百万级可以接受，亿级不行。
- **ANN（approximate nearest neighbor）** 用索引换速度，代价是偶尔漏掉真正最近的。最常用的是 HNSW：多层近邻图，从上层稀疏图往下贪心走，只看很少的节点。
- 两个旋钮：建图时每个节点连多少邻居（M），查询时搜多宽（efSearch）。越大 recall 越高，越慢、越占内存。

**内存估算：** 100 万块 × 1024 维 × FP32（4 B）≈ 4.1 GB；FP16 减半约 2.0 GB；再加图本身的开销。

**Staff 层：**
- 向量库的 recall 是**两层**的：embedding 模型能不能把相关块排在前面，加 ANN 有没有漏。评估 ANN 要对比精确搜索的 top-k 结果（ANN recall），和「答案是否在 top-k」分开看。
- 带 metadata 过滤的 ANN 是难点：先搜后过滤，可能 k 个全被过滤掉；先过滤再搜，图可能断开。选库时要看它怎么处理过滤。
- 维度和量化是成本旋钮：向量降到 256 维或 int8，存储和延迟降几倍，recall 掉多少要用 gold 集量，不要凭印象。
