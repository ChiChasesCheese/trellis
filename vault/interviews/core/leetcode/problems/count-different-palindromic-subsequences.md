---
slug: count-different-palindromic-subsequences
---
## Q
**LC 730 统计不同回文子序列**｜Hard

字符串 `s` 只含 `a`、`b`、`c`、`d`。返回 `s` 中不同的非空回文子序列个数，对 `10^9 + 7` 取模（内容不同才算不同）。

## A
**一句话。** `dfs(i, j)` 是 `s[i..j]` 里不同的回文子序列数：对区间 `[i, j]` 枚举最外层字符 `c`：取 `c` 在区间内第一次和最后一次出现的位置，这样每种内容只数一次，`c` 本身、`cc` 以及 `c + 内层回文 + c` 都由此算出。

**① 记忆化搜索。**

```python
def count_pal_subseq(s):
    MOD = 10 ** 9 + 7
    pos = {c: [i for i, x in enumerate(s) if x == c]
           for c in "abcd"}
    @cache
    def dfs(i, j):               # s[i..j] 里不同的回文子序列数
        if i > j:
            return 0             # 空区间
        total = 0
        for c in "abcd":
            p = pos[c]
            a = bisect_left(p, i)
            b = bisect_right(p, j) - 1
            if a > b:
                continue         # 区间里没有 c
            total += 1           # 单个 c
            if b > a:            # 两端都取到 c
                total += 1 + dfs(p[a] + 1, p[b] - 1)   # cc / c 内层 c
        return total % MOD
    return dfs(0, len(s) - 1)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，区间 DP：内层区间 `[p[a] + 1, p[b] - 1]` 的左端点更大，所以 `i` 从大到小、`j` 从小到大填；`i > j` 的空区间格子一直是 `0`，就是出口。

```python
def count_pal_subseq(s):
    MOD = 10 ** 9 + 7
    n = len(s)
    pos = {c: [i for i, x in enumerate(s) if x == c]
           for c in "abcd"}
    f = [[0] * n for _ in range(n)]     # 出口 dfs(i, j) = 0（i > j）
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            total = 0
            for c in "abcd":
                p = pos[c]
                a = bisect_left(p, i)
                b = bisect_right(p, j) - 1
                if a > b:
                    continue         # 区间里没有 c
                total += 1           # 单个 c
                if b > a:            # 两端都取到 c
                    total += 1 + f[p[a] + 1][p[b] - 1]
            f[i][j] = total % MOD
    return f[0][n - 1]
```

**复杂度。** 状态 `O(n^2)`，每个状态 `O(log n)`，时间 `O(n^2 log n)`；空间 ① ② `O(n^2)`。

**易错点。**
- 取任意一对 `c` 而不是最外层的一对：同样的内容被重复计数。
- 漏掉 `cc`：当 `a < b` 时 `c + c`（内层为空）单独算 1 个，`c + X + c` 的 `X` 必须非空。
- 两个 `c` 紧挨着时内层区间为空：`dfs` 靠 `i > j` 的出口返回 `0`，② 靠 `i > j` 的格子保持初值 `0`，不用再单独判断。

**追问。**
- 为什么用「最外层 `c`」就不会重复？：任何回文子序列的两端字符固定后，取最靠外的一对位置能得到最大的内层区间，内层的所有可能都被包含，且不同内容互不重叠。
- 字母表更大怎么办？：每个状态枚举全部字母，复杂度乘以字母表大小。

**同模式。** LC 516 最长回文子序列、LC 940 不同的子序列 II、LC 647 回文子串、LC 115 不同的子序列
