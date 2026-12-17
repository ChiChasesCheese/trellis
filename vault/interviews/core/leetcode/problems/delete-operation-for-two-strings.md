---
slug: delete-operation-for-two-strings
---
## Q
**LC 583 两个字符串的删除操作**｜Medium

给 `word1`、`word2`，每步可以删除其中一个字符串的一个字符，求使两个字符串相同所需的最少步数。

## A
**一句话。** 留下的必是公共子序列，留得越长删得越少，所以答案是 `m + n - 2·LCS`；`dfs(i, j)` 求 `word1[:i]` 与 `word2[:j]` 的 LCS：末尾相等就一起去掉再加一，不等就丢掉其中一个末尾取较大。

**① 记忆化搜索。**

```python
def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    @cache
    def dfs(i, j):               # word1[:i] 与 word2[:j] 的 LCS 长度
        if i == 0 or j == 0:
            return 0             # 有一个是空串
        if word1[i - 1] == word2[j - 1]:
            return dfs(i - 1, j - 1) + 1            # 末尾一起保留
        return max(dfs(i - 1, j), dfs(i, j - 1))    # 丢 word1 末尾或丢 word2 末尾
    return m + n - 2 * dfs(m, n)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行、第 0 列，`i`、`j` 从小到大填。

```python
def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    f = [[0] * (n + 1) for _ in range(m + 1)]      # 出口：第 0 行、第 0 列为 0
    for i, x in enumerate(word1, 1):
        for j, y in enumerate(word2, 1):
            if x == y:
                f[i][j] = f[i - 1][j - 1] + 1      # 一起保留
            else:
                f[i][j] = max(f[i - 1][j], f[i][j - 1])
    return m + n - 2 * f[m][n]
```

**③ 空间优化。** 每格只用到上一行和本行左边，压成一行；左上角在覆盖前用 `pre` 记住。

```python
def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    f = [0] * (n + 1)            # f[j]：还没覆盖时是上一行的值
    for x in word1:
        pre = 0                  # 左上角 f[i-1][j-1]
        for j, y in enumerate(word2, 1):
            tmp = f[j]           # 覆盖前存下：它是下一格的左上角
            f[j] = pre + 1 if x == y else max(f[j], f[j - 1])
            pre = tmp
    return m + n - 2 * f[n]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 只算 `m - LCS` 或 `n - LCS`：两边都要删，总数是两边各删 `len - LCS`。
- 把 LCS 当作最长公共子串：子序列不要求连续。
- 不等时只取左边或上边：两个都要比较，取较大者。
- ③ 漏了 `pre`、直接读 `f[j - 1]` 当左上角：它已经是本行的新值，`("a","aa")` 得 `-1`，应为 `1`。

**追问。**
- 直接做 DP 而不借 LCS？：`dp[i][j]` 为使前缀相同的最少删除数，相同取 `dp[i-1][j-1]`，不同取 `min(dp[i-1][j], dp[i][j-1]) + 1`。
- 想允许替换呢？：就是编辑距离，多一个 `dp[i-1][j-1] + 1` 的转移。

**同模式。** LC 1143 最长公共子序列、LC 72 编辑距离、LC 712 两个字符串的最小ASCII删除和、LC 1035 不相交的线
