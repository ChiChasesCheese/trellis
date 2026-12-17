---
slug: edit-distance
---
## Q
**LC 72 编辑距离**｜Medium

把 `word1` 变成 `word2`，每次可插入、删除或替换一个字符，求最少操作数。

## A
**一句话。** `dfs(i, j)` 是 `word1[:i]` 变成 `word2[:j]` 的最少操作：末尾相同直接去掉，不同就在替换、删除、插入里取最小再加 `1`。

**① 记忆化搜索。**

```python
def min_distance(word1, word2):
    @cache
    def dfs(i, j):                # word1[:i] 变成 word2[:j] 的最少操作数
        if i == 0:
            return j              # 空串变 word2[:j]：插 j 次
        if j == 0:
            return i              # word1[:i] 变空串：删 i 次
        if word1[i - 1] == word2[j - 1]:
            return dfs(i - 1, j - 1)                # 末尾相同，不用动
        return 1 + min(dfs(i - 1, j - 1),           # 替换
                       dfs(i - 1, j),               # 删除
                       dfs(i, j - 1))               # 插入
    return dfs(len(word1), len(word2))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，两个出口变成第 0 行、第 0 列。

```python
def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    f = [[0] * (n + 1) for _ in range(m + 1)]
    f[0] = list(range(n + 1))     # 出口 dfs(0, j) = j
    for i, x in enumerate(word1, 1):
        f[i][0] = i               # 出口 dfs(i, 0) = i
        for j, y in enumerate(word2, 1):
            if x == y:
                f[i][j] = f[i - 1][j - 1]
            else:
                f[i][j] = 1 + min(f[i - 1][j - 1], f[i - 1][j], f[i][j - 1])
    return f[m][n]
```

**③ 空间优化。** 压成一行，左上角用 `pre` 记住；每行开头先把第 0 列设成 `i`。

```python
def min_distance(word1, word2):
    f = list(range(len(word2) + 1))         # 第 0 行
    for i, x in enumerate(word1, 1):
        pre, f[0] = f[0], i       # pre：左上角；f[0]：本行第 0 列
        for j, y in enumerate(word2, 1):
            tmp = f[j]
            f[j] = pre if x == y else 1 + min(pre, f[j], f[j - 1])
            pre = tmp
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 第 0 行第 0 列没初始化：`("", "a")` 得 `0`，应为 `1`。
- `min` 漏一种转移：只取替换和删除，`("a", "ab")` 得 `2`，应为 `1`。
- 末尾相同时仍加 `1`：`("a", "a")` 得 `1`，应为 `0`，相同的末尾直接继承斜上方。
- ③ 每行忘了设 `f[0] = i`：第 0 列一直是 `0`，`("ab", "")` 得 `0`，应为 `2`。

**追问。**
- 只允许插入和删除（LC 583）？：答案是 `m + n - 2·LCS`。
- 三种操作代价不同？：转移里把 `1 +` 换成各自代价，边界同步乘代价。

**同模式。** LC 1143 最长公共子序列、LC 583 两个字符串的删除操作、LC 712 两个字符串的最小ASCII删除和、LC 97 交错字符串
