---
slug: search-suggestions-system
---
## Q
**LC 1268 搜索推荐系统**｜Medium

逐个输入 `searchWord` 的字母，每次推荐 `products` 中与当前前缀匹配、字典序最小的至多三个产品。

## A
**一句话。** 先排序再逐个插进字典树（trie），每个节点只存经过它的前三个词；输入一个字母就往下走一步，读该节点的列表。

```python
def suggested_products(products, searchWord):
    root = {}                     # 字符 -> 子节点；'$' 存经过此处的前三个词
    for w in sorted(products):    # 字典序插入，先到的就是最小的
        cur = root
        for c in w:
            cur = cur.setdefault(c, {})
            top = cur.setdefault('$', [])
            if len(top) < 3:
                top.append(w)
    ans, cur = [], root
    for c in searchWord:
        if cur is not None:
            cur = cur.get(c)      # 走不通就一直是 None
        ans.append(cur['$'] if cur is not None else [])   # 前缀断了之后，后面每一步都是空列表
    return ans
```

**复杂度。** 时间 排序 `O(n·L·log n)`，建树 `O(S)`，查询 `O(l)`，空间 `O(S)`（`S` 为全部产品的字符数，`l` 为 `searchWord` 长度）。

**易错点。**
- 没排序就插入：每个节点存的是输入顺序的前三个，不是字典序最小的。
- 走不通后不保持 `None`：`["mouse"]`、`"mxo"` 应得 `[["mouse"],[],[]]`，`x` 失败后还停在原节点，`o` 又走通，得 `[["mouse"],[],["mouse"]]`。
- 节点列表不限长度：每个节点存下所有词，空间退化，还要在读取时再截前三个。

**追问。**
- 还有别的写法吗？：排序后对每个前缀 `bisect_left` 找起点取三个，再用 `startswith` 过滤，不建树，更短，前缀变长时起点只会不减。
- 输入过程中可以退格？：保存路径节点栈，退格就弹栈。

**同模式。** LC 208 实现 Trie (前缀树)、LC 648 单词替换、LC 642 设计搜索自动补全系统、LC 14 最长公共前缀
