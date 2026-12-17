---
slug: longest-palindromic-subsequence
---
## Q
**LC 516 最长回文子序列**｜Medium

求字符串 `s` 中最长回文子序列（不要求连续）的长度。

## A
**一句话。** 区间 DP：`dfs(i, j)` 是 `s[i..j]` 的最长回文子序列长度，两端相同则包住内层加 `2`，不同则丢掉一端取较大。

**① 记忆化搜索。**

```python
def longest_palindrome_subseq(s):
    @cache
    def dfs(i, j):               # s[i..j] 的最长回文子序列长度
        if i > j:
            return 0             # 空串
        if i == j:
            return 1             # 单个字符
        if s[i] == s[j]:         # 两端相同：包住内层
            return dfs(i + 1, j - 1) + 2
        return max(dfs(i + 1, j), dfs(i, j - 1))   # 丢一端
    return dfs(0, len(s) - 1)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，`i > j` 的格子保持 `0`，对角线 `f[i][i] = 1`；`(i, j)` 读 `(i+1, j-1)`、`(i+1, j)`、`(i, j-1)`，所以 `i` 从大到小、`j` 从小到大填。

```python
def longest_palindrome_subseq(s):
    n = len(s)
    f = [[0] * n for _ in range(n)]      # 出口 dfs(i, j) = 0（i > j）
    for i in range(n - 1, -1, -1):
        f[i][i] = 1                      # 出口 dfs(i, i) = 1
        for j in range(i + 1, n):
            if s[i] == s[j]:
                f[i][j] = f[i + 1][j - 1] + 2
            else:
                f[i][j] = max(f[i + 1][j], f[i][j - 1])
    return f[0][n - 1]
```

**③ 空间优化。** 只读上一行（`i + 1`）和本行左边，压成一行；左上角 `f[i+1][j-1]` 在被覆盖前用 `pre` 记住。

```python
def longest_palindrome_subseq(s):
    n = len(s)
    f = [0] * n                          # f[j]：当前行的 f[i][j]
    for i in range(n - 1, -1, -1):
        f[i] = 1
        pre = 0                          # f[i+1][j-1]；j = i + 1 时是 f[i+1][i] = 0
        for j in range(i + 1, n):
            tmp = f[j]                   # f[i+1][j]，下一格的左上角
            if s[i] == s[j]:
                f[j] = pre + 2
            else:
                f[j] = max(f[j], f[j - 1])
            pre = tmp
    return f[n - 1]
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 当成回文子串（要连续）：`"bbbab"` 得 `3`，应为 `4`。
- ① 漏掉 `i == j`：`"a"` 的 `dfs(0, 0)` 走相等分支得 `2`，应为 `1`。
- ① 漏掉 `i > j`：`"aa"` 的 `dfs(1, 0)` 继续往下读 `s[2]`，`IndexError`。
- ③ 用 `f[j - 1]` 代替 `pre` 当左上角：`"cbbd"` 得 `3`，应为 `2`。
- ① 递归深度：`n = 2000` 的随机字符串会让 `dfs` 报 `RecursionError`，提交时用 ②。

**追问。**
- 能换成别的问题吗？：等于 `s` 与 `s[::-1]` 的最长公共子序列（LC 1143）。
- 让串变回文的最少插入数？：`n - LPS`（LC 1312）。

**同模式。** LC 5 最长回文子串、LC 1143 最长公共子序列、LC 1312 让字符串成为回文串的最少插入次数、LC 730 统计不同回文子序列
