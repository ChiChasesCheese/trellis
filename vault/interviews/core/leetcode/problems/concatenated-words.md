---
slug: concatenated-words
---
## Q
**LC 472 连接词**｜Hard

从不重复的 `words` 中找出所有由数组里至少两个较短单词拼成的单词。

## A
**一句话。** 对每个单词做一次单词拆分（Word Break）DP，词典是全体 `words` 建成的字典树：从可达的 `j` 沿树走，失配即停，路上遇到词尾就置 `f[i + 1]`，但不许整词算一块。

```python
def find_all_concatenated_words(words):
    trie = {}                     # 嵌套字典，"#" 标词尾
    for w in words:
        node = trie
        for c in w:
            node = node.setdefault(c, {})
        node["#"] = 1

    def ok(w):
        n = len(w)
        f = [True] + [False] * n  # f[i]：w[:i] 能拆成若干词
        for j in range(n):
            node = trie if f[j] else {}  # 不可达的 j 直接失配
            for i in range(j, n):  # 从 j 沿树走，失配即停
                node = node.get(w[i])
                if node is None:
                    break
                if "#" in node and (j or i < n - 1):
                    f[i + 1] = True    # 整词本身不算一块
        return f[n]

    return [w for w in words if ok(w)]
```

**复杂度。** 时间 `O(Σ L²)`，空间 `O(Σ L)`（`L` 为单词长度）。

**易错点。**
- 忘了排除整词：每个词都能拆成它自己，结果变成全部 `words`。
- 把「至少两个词」当成「两个不同的词」：`["a","aa"]` 里 `"aa"` = `"a"+"a"` 也是连接词。
- 断路后写 `continue`：`node` 已是 `None`，下一轮 `AttributeError`，应 `break`。

**追问。**
- 怎么还原拆分方式？：`f` 同时记前驱 `prev[i] = j`，回溯。
- 还有别的写法吗？：词放进集合，对 `j < i` 枚举切片 `w[j:i]` 判断是否在集合，更短，每个词 `O(L³)`。

**同模式。** LC 139 单词拆分、LC 140 单词拆分 II、LC 208 实现前缀树、LC 1048 最长字符串链
