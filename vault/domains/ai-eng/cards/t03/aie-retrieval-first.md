---
id: aie-retrieval-first
node: t03.retrieval-evaluation-recall-k-precision-mrr-ndcg
type: qa
step: 6
tags: [考点]
---
## Q
**Retrieval evaluation · 先量检索，再改 prompt**｜考点 · 必会

一个会查旧 session 的 agent，回答质量差。团队的第一反应是改写作 prompt。为什么应该先看检索指标？

## A
**一句话：** 答案差只有两种原因：材料找错了，或者材料对但用错了。先量检索，才分得出是哪一种；材料找错时，改 prompt 没有用。

**top-1 和 recall@k 看的不是一回事：** top-1 看第一条对不对；MRR 看第一个正确结果排得多靠前；recall@k 看前 k 条覆盖了多少正确材料。只把一两条旧 session 放到人面前的工具，top-1 和 MRR 比 recall@20 重要。

**一组数字：SWE-ContextBench**（99 个有相关旧经验的任务，Claude Sonnet 4.5，预印本）：

| 条件 | 解决率 |
|---|---|
| 不用旧经验 | 26.26% |
| 直接给对的摘要 | 34.34% |
| agent 自己从旧摘要里挑 | 22.22% |

自己挑时 top-1 只有 34.34% 选对，所以比不用还低。（两个 34.34% 是不同的指标，碰巧相同：一个是选对率，一个是解决率。）

**用法：** 报错码、函数名、ticket 号这类字面量要配 keyword 检索。Anthropic 自测 top-20 漏检率（正确片段没进前 20 的比例）：原始 embedding 5.7%，加 Contextual Embeddings 3.7%，再加 Contextual BM25 2.9%，再加 rerank 1.9%。

**反方：** SWE-ContextBench 没有做显著性检验，几组只差 4 到 8 题，只能当方向看。Anthropic 的数字是自家测试，量的是 top-20，不能直接推到 top-1。

<details class="pt" markdown="1"><summary>出处</summary>

- https://hamel.dev/blog/posts/evals-faq/how-should-i-approach-evaluating-my-rag-system.html
- https://arxiv.org/html/2602.08316v3 （SWE-ContextBench）
- https://www.anthropic.com/engineering/contextual-retrieval

</details>
