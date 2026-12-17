---
id: aiq-chunk-context
node: t04.chunking-chunk
type: qa
step: 2
tags: [面试题, aiei::4.7]
---
## Q
**Chunk 上下文 · parent-document 与 contextual retrieval**｜面试题 · 必会

有哪些让 chunk 带上下文的技术来改善检索？parent-document retrieval 和 contextual retrieval 各自解决什么，什么时候用？

## A
**一句话：** 好的「检索单元」和好的「生成单元」往往大小不同。**parent-document** 改变*返回什么*：小块检索，返回大块。**contextual retrieval** 改变*对什么做 embedding*：每块前面加一段说明它出自哪里。

```mermaid
flowchart TD
  A[child 小块 几句话] -->|embedding 匹配| B[命中]
  B --> C[返回 parent 整节]
  C --> D[进入 prompt]
```

| | parent-document | contextual retrieval |
|---|---|---|
| 改的是 | 返回的单元 | 被 embedding 的文本 |
| 做法 | child 入库检索，命中后换成 parent | 用 LLM 给每块生成一两句背景，拼在块前再 embedding |
| 解决 | 小块精确但答不完整 | 块脱离全文后指代不清 |
| 例子 | 法律条款、手册：一段话答不全 | 「收入增长 12%」，不知哪家公司哪一年 |
| 代价 | 存两层；prompt 变长 | 索引时每块多一次 LLM 调用 |

**Staff 层：**
- contextual retrieval 的索引成本：一篇 8,000 token 的文档切成 40 块，每次调用都要读全文，不缓存就是 40 × 8,000 = 32 万 input token；用 prompt caching 缓存全文，只重复算约 40 × 200 个块 token，主要成本降到约 1.6 万 token 加缓存读取的折扣。所以要把「全文放前面、块放后面」排好。
- 背景文本同时进 BM25 索引和 embedding，效果比只进 embedding 好：lexical 检索也因此能匹配到公司名、年份。
- parent 太大会把无关内容带进 prompt；常见做法是返回命中块前后各几块（window），或按预算截断，而不是整篇。
- 多个 child 命中同一个 parent 时要先去重，否则同一节在 prompt 里出现好几遍。
