---
slug: amazon-merge-strings-min-conflicts
---
## Q
**保序合并两串使相邻冲突最少**｜Medium

把字符串 `s`、`t` 交错合并成一个串（各自字符的相对顺序不变），合并串里相邻两字符相同算一次冲突，求最少冲突数。

## A
**一句话。** `dfs(i, j, k)` 是用完 `s[:i]`、`t[:j]` 且末字符来自 `s`（`k = 0`）或 `t`（`k = 1`）时的最少冲突：去掉末字符，回到前一个状态，两个末字符相同就加 1。

**① 记忆化搜索。**

```python
def min_conflicts(s, t):
    if not s and not t:
        return 0
    @cache
    def dfs(i, j, k):            # 用完 s[:i]、t[:j]，末字符来自 s(0) / t(1)
        if k == 0:
            if i == 0:
                return inf       # s 一个都没用，末字符不可能来自 s
            c, i = s[i - 1], i - 1    # 去掉末字符 c，剩 s[:i]、t[:j]
        else:
            if j == 0:
                return inf
            c, j = t[j - 1], j - 1
        if i == 0 and j == 0:
            return 0             # c 是合并串的第一个字符，没有前驱
        res = inf
        if i > 0:                # 前一个字符来自 s
            res = min(res, dfs(i, j, 0) + (s[i - 1] == c))
        if j > 0:                # 前一个字符来自 t
            res = min(res, dfs(i, j, 1) + (t[j - 1] == c))
        return res
    return min(dfs(len(s), len(t), 0), dfs(len(s), len(t), 1))
```

**② 递推。** `dfs(i, j, k)` 换成 `f[i][j][k]`，出口变成「只用了一个字符」的两格，`i`、`j` 从小到大填。

```python
def min_conflicts(s, t):
    m, n = len(s), len(t)
    if m + n == 0:
        return 0
    f = [[[inf] * 2 for _ in range(n + 1)] for _ in range(m + 1)]
    if m:
        f[1][0][0] = 0           # 出口 dfs(1, 0, 0) = 0
    if n:
        f[0][1][1] = 0           # 出口 dfs(0, 1, 1) = 0
    for i in range(m + 1):
        for j in range(n + 1):
            if i > 0:            # k = 0：末字符是 s[i - 1]
                c = s[i - 1]
                if i > 1:        # 前一个也来自 s：s[i - 2]
                    f[i][j][0] = min(f[i][j][0], f[i - 1][j][0] + (s[i - 2] == c))
                if j > 0:        # 前一个来自 t：t[j - 1]
                    f[i][j][0] = min(f[i][j][0], f[i - 1][j][1] + (t[j - 1] == c))
            if j > 0:            # k = 1：末字符是 t[j - 1]
                c = t[j - 1]
                if j > 1:
                    f[i][j][1] = min(f[i][j][1], f[i][j - 1][1] + (t[j - 2] == c))
                if i > 0:
                    f[i][j][1] = min(f[i][j][1], f[i][j - 1][0] + (s[i - 1] == c))
    return min(f[m][n])
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`。

**易错点。**
- 状态只有 `(i, j)`：不知道末字符是谁，判断不了下一步冲不冲突。
- 第一个字符也去比前一个：它没有前驱，要单独当出口（① 的 `i == 0 and j == 0`，② 的两个初值）。
- ① 漏了 `@cache`：同一个 `(i, j, k)` 被反复算，`s`、`t` 各 `12` 个字符时 `dfs` 被调用 `10400598` 次，加了 `@cache` 只执行 `312` 次。
- 提交时 ① 的递归深度是 `m + n`：超过 `1000` 个字符要用 ②。

**追问。**
- 「冲突」没说清？：先问是相邻相同、与模板串同位不同，还是逆序对；只要代价只看上一个字符，就是这个 DP。
- 要输出合并串？：每格记下是从哪个状态转来的，从 `(m, n)` 倒推。

**同模式。** LC 97 交错字符串、LC 1143 最长公共子序列、LC 72 编辑距离
