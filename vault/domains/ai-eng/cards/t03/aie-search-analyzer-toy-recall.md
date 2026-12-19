---
id: aie-search-analyzer-toy-recall
node: t03.retrieval-evaluation-recall-k-precision-mrr-ndcg
type: qa
step: 5
tags: [面试题]
---
## Q
**Analyzer 改动 · 用一个小实验量出 recall 涨在哪一步**｜面试题 · 必会

关键词 baseline 的 analyzer（索引和查询时把文本切成 token 并规整的规则）有好几处可改。怎么证明每一处改动各自值多少 recall？

## A
**一句话：** 每次只开一个选项，在同一批 query 和文档上重算 recall，涨幅就归给那一项。

4 篇文档、4 条 query，第 i 条 query 只该命中第 i 篇：

```python
import re
SYN = {"leaping": "jump", "leap": "jump"}

def stem(t):  # foxes -> fox, pipelines -> pipeline
    return t[:-2] if t.endswith("xes") else t[:-1] if t.endswith("s") else t

def analyze(text, lower=False, split=False, do_stem=False, syn=False):
    toks = re.split(r"\W+" if split else r"\s+", text.strip())
    toks = [t.lower() if lower else t for t in toks if t]
    if do_stem:
        toks = [stem(t) for t in toks]
    if syn:  # leaping, leap -> jump
        toks = [SYN.get(t, t) for t in toks]
    return toks

DOCS = ["Machine-Learning basics", "Quick foxes", "ML pipelines", "Leaping cats"]
QUERIES = ["machine learning", "fox", "pipeline", "jump"]  # query i wants DOCS[i]

def recall(**kw):  # a hit = query and its document share a token
    hits = [set(analyze(q, **kw)) & set(analyze(d, **kw)) for q, d in zip(QUERIES, DOCS)]
    return sum(map(bool, hits)) / len(hits)
```

| analyzer | recall |
|---|---|
| 只按空格切 | 0.00 |
| + 小写、按非字母数字切 | 0.25 |
| + stem | 0.75 |
| + 同义词 | 1.00 |

**Staff 层：**
- 涨 recall 要同时看 precision：上面的 `stem` 会把 `bus` 切成 `bu`，所以每开一项，都抽样看新增命中里有多少是误并。
- 同义词表只写失败样本里反复出现的词对，一条条补；整本词典灌进去，表越大越容易误并。
