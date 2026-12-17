---
slug: concatenated-words
---
## Q
**LC 472 连接词**｜Hard

从不重复的 `words` 中找出所有由数组里至少两个较短单词拼成的单词。

## A
**一句话。** 字典树优化 DP：对每个单词做一次单词拆分（Word Break），`dfs(i)` 是 `w[:i]` 能否拆成若干词，但不许整词算一块；词典是全体 `words`，建成字典树后从可达的 `j` 沿树走，失配即停，路上遇到词尾就置 `f[i + 1]`。

**① 记忆化搜索。**

```python
def find_all_concatenated_words(words):
    seen = set(words)            # 词典
    def ok(w):
        n = len(w)
        @cache
        def dfs(i):              # w[:i] 能否拆成若干词
            if i == 0:
                return True      # 空串：零个词
            # 最后一块 w[j:i] 是词；整词本身不算一块
            return any(dfs(j) and w[j:i] in seen
                       for j in range(i) if j or i < n)
        return dfs(n)
    return [w for w in words if ok(w)]
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口 `f[0] = True`，`i` 从小到大填；每个 `i` 枚举所有 `j` 并切片，`O(L²)` 次切片比较。

```python
def find_all_concatenated_words(words):
    seen = set(words)
    def ok(w):
        n = len(w)
        f = [True] + [False] * n     # 出口 dfs(0) = True
        for i in range(1, n + 1):
            f[i] = any(f[j] and w[j:i] in seen
                       for j in range(i) if j or i < n)
        return f[n]
    return [w for w in words if ok(w)]
```

**③ 字典树优化。** 词典建成前缀树；不再枚举 `j` 再切片，而是从每个可达的 `j`（`f[j]` 为真）沿树往下走，失配立刻停，遇到词尾就置 `f[i + 1]`。

```python
def find_all_concatenated_words(words):
    trie = {}                    # 嵌套字典，"#" 标词尾
    for w in words:
        node = trie
        for c in w:
            node = node.setdefault(c, {})
        node["#"] = 1
    def ok(w):
        n = len(w)
        f = [True] + [False] * n     # f[i]：w[:i] 能拆成若干词
        for j in range(n):
            node = trie if f[j] else {}   # 不可达的 j 直接失配
            for i in range(j, n):    # 从 j 沿树走，失配即停
                node = node.get(w[i])
                if node is None:
                    break
                if "#" in node and (j or i < n - 1):
                    f[i + 1] = True  # 整词本身不算一块
        return f[n]
    return [w for w in words if ok(w)]
```

**复杂度。** 时间 ① ② `O(Σ L³)`（`L` 为单词长度，每个切片 `O(L)`），③ `O(Σ L²)`；空间 `O(Σ L)`。

**易错点。**
- 忘了排除整词：每个词都能拆成它自己，结果变成全部 `words`，`["a","aa"]` 得 `["a","aa"]`，应为 `["aa"]`。
- 把「至少两个词」当成「两个不同的词」：`["a","aa"]` 里 `"aa"` = `"a"+"a"` 也是连接词。
- ③ 断路后写 `continue`：`node` 已是 `None`，下一轮 `AttributeError`，应 `break`。

**追问。**
- 怎么还原拆分方式？：`f` 同时记前驱 `prev[i] = j`，回溯。

**同模式。** LC 139 单词拆分、LC 140 单词拆分 II、LC 208 实现前缀树、LC 1048 最长字符串链
