---
slug: word-break
---
## Q
**LC 139 单词拆分**｜Medium

判断字符串 `s` 能否拆成若干字典单词（可重复使用）。

## A
**一句话。** 前缀 DP：`dfs(i)` 表示 `s[:i]` 能否拆成字典单词，当且仅当存在 `j` 使 `dfs(j)` 为真且最后一段 `s[j:i]` 在字典里。

**① 记忆化搜索。**

```python
def word_break(s, word_dict):
    words = set(word_dict)       # 集合查找 O(1)
    L = max(map(len, words))     # 最长单词：更远的切点不用看
    @cache
    def dfs(i):                  # s[:i] 能否拆成字典单词
        if i == 0:
            return True          # 空串：一个词都不用
        return any(dfs(j) and s[j:i] in words    # 最后一个词是 s[j:i]
                   for j in range(max(0, i - L), i))
    return dfs(len(s))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0] = True`，`i` 从小到大填。

```python
def word_break(s, word_dict):
    words = set(word_dict)
    L = max(map(len, words))
    f = [True] + [False] * len(s)    # 出口 dfs(0) = True
    for i in range(1, len(s) + 1):
        f[i] = any(f[j] and s[j:i] in words
                   for j in range(max(0, i - L), i))
    return f[-1]
```

**复杂度。** 时间 `O(n·L²)`（`L` 为最长单词），空间 `O(n)`。

**易错点。**
- `f[0]` 不设 `True`（① 里 `dfs(0)` 返回 `False`）：整张表全 `False`。
- 字典用 `list` 查找：每次 `O(|dict|)`，先转 `set`。
- 贪心遇词就切：`"aaaaaaa"`、`["aaaa","aaa"]` 先切 `aaa` 会失败，应为 `True`。

**追问。**
- 返回所有拆分（LC 140）？：从 0 起 DFS，`@cache` 记每个起点的后缀方案，方案数可能指数级。
- 字典很大或单词很长？：建 Trie，从每个起点沿 `s` 往下走，走不通就停。

**同模式。** LC 140 单词拆分 II、LC 91 解码方法、LC 279 完全平方数、LC 322 零钱兑换
