---
id: aie-search-baseline-75min
node: t03.retrieval-evaluation-recall-k-precision-mrr-ndcg
type: qa
step: 3
tags: [面试题]
---
## Q
**改进基线搜索引擎 · 75 分钟的做法**｜面试题 · 必会

给你一个现成的 baseline 搜索引擎和一批 query，75 分钟内改进它的 recall 和 reranking，结果由程序自动打分。你怎么安排？

## A
**一句话：** 先写评测脚本并记下 baseline 数字，读失败样本分类，先改召回再加精排，每次只改一样，最后留时间写数字。

```mermaid
flowchart TD
  A["评测脚本 + baseline"] --> B["读失败 分类"]
  B --> C["改召回"]
  C --> D["重跑 记表"]
  D --> E["加 rerank"]
  E --> F["重跑 写报告"]
```

**时间（75 分钟）：**

| 分钟 | 做什么 |
|---|---|
| 0–15 | 评测脚本：recall@k、NDCG@k，按 query 输出；跑 baseline |
| 15–25 | 读 20 条 recall 为 0 的 query，标失败类型 |
| 25–55 | 召回：每类失败一个改动，一次一个 |
| 55–65 | rerank 只重排前 k 个 |
| 65–75 | 汇总表，写做了什么、没做什么 |

**每次改动记一行（下面是示例数字，不是实测）：**

| 改动 | recall@50 | NDCG@10 | 延迟 |
|---|---|---|---|
| baseline | 0.62 | 0.41 | 20 ms |
| 修分词、小写、词干 | 0.71 | 0.46 | 20 ms |
| + embedding 与 BM25 按名次融合 | 0.80 | 0.51 | 45 ms |
| + 对前 50 个 rerank | 0.80 | 0.58 | 145 ms |

**为什么召回在前：** rerank 只能重排已经取回的 50 个，recall@50 是它的天花板。上表最后一步 recall 没变、NDCG 涨了，正说明 rerank 动的只是名次。

**Staff 层：**
- **别在打分的 query 上调参。** 把 query 切成调参半和留出半，留出半只在最后跑一次；程序打分用的是你没见过的 query，只在可见 query 上涨的分会掉回去。
- **留出半多大才看得出差距：** 100 条、得分 0.6 时标准误 √(0.6×0.4/100) ≈ 4.9 个点；2 个点的提升看不出来，看逐 query 的赢输。
- **rerank 的账：** 假设每对 2 ms、50 对，就是 100 ms，延迟从 45 涨到 145 ms；写进表里，让人自己判断值不值。

<details class="pt" markdown="1"><summary>追问</summary>

- **recall 涨了 NDCG 跌了？** 候选变多，rerank 把好结果挤下去了，或者标注只认旧排序。分开报：召回阶段看 recall@k，最终列表看 NDCG@k；再看逐 query 的赢输，别只看均值。
- **没有相关性标注怎么办？** 从日志里挑 50–100 条 query 手标 top 结果；或用模型打相关性，再抽一部分自己核对，一致才用。
- **指标要几条 query 才可信？** 先定要分辨的最小差距，再用标准误反推条数。

</details>
