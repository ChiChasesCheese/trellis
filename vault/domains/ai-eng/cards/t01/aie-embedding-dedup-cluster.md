---
id: aie-embedding-dedup-cluster
node: t01.embedding
type: qa
step: 3
tags: [实践]
---
## Q
**Embedding 用在哪 · 去重相似错误、聚类**｜实践 · 必会

线上每天有几万条错误消息，写法不同但很多是同一个问题。怎么用 embedding 把它们归成组？这个办法在什么情况下会失败？

## A
**把每条消息变成向量，相似度超过阈值的连成一组；** 每条消息变成向量；意思相近的向量夹角小，余弦相似度高。相似度超过阈值的两条连成一对，连在一起的归成一组。

```python
import numpy as np

def dedup_groups(vecs: np.ndarray, threshold: float) -> list[list[int]]:
    v = vecs / np.linalg.norm(vecs, axis=1, keepdims=True)  # 单位化后，点积就是余弦相似度
    sim = v @ v.T
    parent = list(range(len(v)))
    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    for i, j in zip(*np.where(np.triu(sim, 1) >= threshold)):
        parent[find(i)] = find(j)                            # 相似度够高就并成一组
    groups: dict[int, list[int]] = {}
    for i in range(len(v)):
        groups.setdefault(find(i), []).append(i)
    return list(groups.values())
```

**阈值怎么定：** 不靠猜。人工标 100–200 对"是 / 不是同一个问题"，从高到低扫阈值，看每个阈值下误合并（把不同问题并成一组）和漏合并各多少，选业务能接受的点。

**聚类的三种办法：**
| 办法 | 特点 |
|---|---|
| k-means | 要先指定组数，组大小趋于相近；错误类型数量未知时不合适 |
| 阈值层次聚类 | 指定相似度阈值，组数自动出来；几千条还行，更大就慢 |
| 局部社区（高相似度的簇） | 为大数据集设计，设阈值和最小簇大小 |

**成本：** 两两比较是平方级。1 万条要 1 亿次比较；这段代码一次算出完整的 n×n 矩阵，1 万条用 float64 要 10,000×10,000×8 字节 = 800 MB，所以只适合几千条；更大要分块计算，或用近似最近邻先找候选对。

**什么时候会失败：**
- **精确标识符分不开。** 两条错误只差一个请求 ID、错误码或版本号，向量几乎一样，会被并成一组，但它们可能是不同问题。先把数字、ID、时间戳规范化掉再 embed，错误码单独用精确匹配做分组键；
- **否定。** "连接成功"和"连接未成功"向量很近；
- **换了 embedding 模型，向量空间就变了。** 旧向量和新向量不能比较，要整体重算；语料变化后聚类也要增量更新或定期重建。

**适用：** 用户问题找相近文档、相似错误或工单去重、聚类看有哪些主题。**不适用：** 找某个确切的请求 ID（用关键词或精确匹配）。

<details class="pt" markdown="1"><summary>出处</summary>

Sentence-Transformers 文档《Paraphrase Mining》《Clustering》（sbert.net，2026-12-15 读：成对相似度的平方级复杂度、k-means 与阈值层次聚类与局部社区聚类的区别）；阈值扫描与规范化为通用做法

</details>
