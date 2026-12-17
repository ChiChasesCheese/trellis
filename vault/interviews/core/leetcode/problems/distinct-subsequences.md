---
slug: distinct-subsequences
---
## Q
**LC 115 不同的子序列**｜Hard

统计字符串 `s` 的子序列中 `t` 出现的次数（下标不同算不同方案）。

## A
**一句话。** `dfs(i, j)` 是 `s[:i]` 的子序列中 `t[:j]` 的出现次数：`s[i - 1]` 不用，就是 `dfs(i - 1, j)`；相等时再加上「用它配 `t[j - 1]`」的 `dfs(i - 1, j - 1)`。

**① 记忆化搜索。**

```python
def num_distinct(s, t):
    @cache
    def dfs(i, j):               # s[:i] 的子序列中 t[:j] 出现的次数
        if j == 0:
            return 1             # 空串 t：恰一种取法（一个都不选）
        if i == 0:
            return 0             # s 用完了，t 还有剩
        res = dfs(i - 1, j)      # 不用 s[i - 1]
        if s[i - 1] == t[j - 1]:
            res += dfs(i - 1, j - 1)    # 用 s[i - 1] 配 t[j - 1]
        return res
    return dfs(len(s), len(t))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 列全为 `1`、第 0 行其余为 `0`，`i`、`j` 从小到大填。

```python
def num_distinct(s, t):
    m, n = len(s), len(t)
    f = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        f[i][0] = 1              # 出口 dfs(i, 0) = 1
    for i, x in enumerate(s, 1):
        for j, y in enumerate(t, 1):
            f[i][j] = f[i - 1][j]            # 不用 x
            if x == y:
                f[i][j] += f[i - 1][j - 1]   # 用 x 配 y
    return f[m][n]
```

**③ 空间优化。** 每格只读上一行的同列和左一列，压成一行；`j` 倒序，这样 `f[j - 1]` 还是上一行的值。

```python
def num_distinct(s, t):
    f = [1] + [0] * len(t)       # f[j]：上一行 f[i - 1][j]
    for x in s:
        for j in range(len(t), 0, -1):    # 倒序：f[j - 1] 还没被本行改过
            if x == t[j - 1]:
                f[j] += f[j - 1]
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 只置 `f[0][0] = 1`：第 `0` 列每行都要是 `1`，`("babgbag","bag")` 得 `3`，应为 `5`。
- 相等时丢掉「不用」那一项：`("rabbbit","rabbit")` 得 `1`，应为 `3`。
- ② 相等时加同行的 `f[i][j - 1]` 而不是 `f[i - 1][j - 1]`：`s[i - 1]` 被重复使用，`("a","aa")` 得 `1`，应为 `0`。
- ③ 的 `j` 正序：同一个字符被用两次，`("a","aa")` 得 `1`，应为 `0`。
- ① 递归深度是 `m`：`s` 有 `1000` 个字符时 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 怎么输出方案？：从 `(m, n)` 回溯，`f[i][j] > f[i - 1][j]` 说明有用到 `s[i - 1]` 的方案。

**同模式。** LC 392 判断子序列、LC 1143 最长公共子序列、LC 72 编辑距离、LC 97 交错字符串
