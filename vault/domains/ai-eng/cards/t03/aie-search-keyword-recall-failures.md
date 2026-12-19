---
id: aie-search-keyword-recall-failures
node: t03.retrieval-evaluation-recall-k-precision-mrr-ndcg
type: qa
step: 4
tags: [考点]
---
## Q
**关键词检索 · 召回丢在哪几类**｜考点 · 必会

baseline 是个关键词搜索引擎，很多相关文档没被取回。读失败样本时，先怀疑哪几类？每类怎么修？

## A
**一句话：** 关键词搜索只比 token（分词后的最小匹配单位）是否相同，文档和 query 的 token 对不上就整篇丢掉。先查 analyzer（索引和查询时把文本切成 token 并规整的那一串规则）。

| 失败 | 例子 | 修法 |
|---|---|---|
| 分词 | `Machine-Learning` 当成一个词，query 是 machine learning | 按非字母数字切；中文用分词器或 n-gram |
| 大小写 | `Quick` 对不上 `quick` | 全转小写 |
| 词形 | foxes 对不上 fox | stemming（把词还原成词根） |
| 同义 | query 写 jump，文档写 leaping | synonym 表，把相关词归成一个 |
| 打错字 | `pipline` | 按编辑距离的模糊匹配 |
| 字段 | 答案在标题里，却只搜了正文 | 多字段，标题权重更高 |

**修法的代价：**
- stemming 会把不该合并的词合并，precision 下降；synonym 表过大同理。
- **索引和查询必须用同一套 analyzer**：query 字符串要过与索引相同的分词和规整规则（Elasticsearch 这类引擎都这样要求）。只改了一边，匹配反而全断。
- 改 analyzer 通常要重建索引，75 分钟里要算进去。

**Staff 层：**
- 每一步只修一类，recall 才能归因到那一类；先修大类：失败样本里占一半的那一类先动。
- 关键词的失败不靠 embedding 一刀切修掉：embedding 会淡化错误码、型号这类精确词，所以修完 analyzer 再并上 embedding，而不是替换。

<details class="pt" markdown="1"><summary>追问</summary>

- **同义词放索引时还是查询时？** 查询时展开，改表不用重建索引，代价是每条 query 变长；索引时展开相反。
- **怎么发现是分词问题？** 取一条 recall 为 0 的 query，打印它和相关文档各自的 token 列表，看有没有交集。

</details>
