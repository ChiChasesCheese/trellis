---
slug: minimum-insertion-steps-to-make-a-string-palindrome
---
## Q
**LC 1312 让字符串成为回文串的最少插入次数**｜Hard

每步可在字符串 `s` 的任意位置插入任意字符。求使 `s` 成为回文串的最少插入次数。

## A
**一句话。** 区间 DP：`dfs(i, j)` 是把 `s[i..j]` 变回文的最少插入数，两端相等就缩进去，不等则在某一端补一个对应字符再算剩下的。

**① 记忆化搜索。**

```python
def min_insertions(s):
    @cache
    def dfs(i, j):               # s[i..j] 变回文的最少插入数
        if i >= j:
            return 0             # 空串或单字符已是回文
        if s[i] == s[j]:
            return dfs(i + 1, j - 1)     # 两端相同，不用插
        return min(dfs(i + 1, j), dfs(i, j - 1)) + 1   # 给一端补一个对应字符
    return dfs(0, len(s) - 1)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，`i >= j` 的格子保持 `0`；`(i, j)` 读 `(i+1, j-1)`、`(i+1, j)`、`(i, j-1)`，所以 `i` 从大到小、`j` 从小到大填。

```python
def min_insertions(s):
    n = len(s)
    f = [[0] * n for _ in range(n)]      # 出口 dfs(i, j) = 0（i >= j）
    for i in range(n - 1, -1, -1):
        for j in range(i + 1, n):
            if s[i] == s[j]:
                f[i][j] = f[i + 1][j - 1]
            else:
                f[i][j] = min(f[i + 1][j], f[i][j - 1]) + 1
    return f[0][n - 1]
```

**③ 空间优化。** 只读上一行和本行左边，压成一行；左上角 `f[i+1][j-1]` 在被覆盖前用 `pre` 记住。

```python
def min_insertions(s):
    n = len(s)
    f = [0] * n                          # f[j]：当前行的 f[i][j]
    for i in range(n - 1, -1, -1):
        pre = 0                          # f[i+1][j-1]；j = i + 1 时是 f[i+1][i] = 0
        for j in range(i + 1, n):
            tmp = f[j]                   # f[i+1][j]，下一格的左上角
            if s[i] == s[j]:
                f[j] = pre
            else:
                f[j] = min(f[j], f[j - 1]) + 1
            pre = tmp
    return f[n - 1]
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 两端不等时只试一边：补在左边或右边都可能，要取两者的最小值；只取 `dfs(i + 1, j) + 1`，`"aab"` 得 `2`，应为 `1`。
- ① 边界写成 `i == j`：`i > j` 也会出现（如 `dfs(i+1, j-1)` 越过），`"aa"` 会读到 `s[2]` 报 `IndexError`，用 `i >= j`。
- 用 `LCS(s, s)` 当最长回文子序列：它恒等于 `n`，应是 `s` 与其反转串的 LCS。
- ③ 用 `f[j - 1]` 代替 `pre` 当左上角：它已经是本行的值，`"mbadm"` 得 `3`，应为 `2`。

**追问。**
- 为什么等于 `n - 最长回文子序列`？：保留的最长回文子序列不用动，其余每个字符各需要补一个对称字符。
- 想要具体插入后的串？：沿着 `f` 的决策回溯，相等取一对，不等则补在代价小的一侧。

**同模式。** LC 516 最长回文子序列、LC 1143 最长公共子序列、LC 132 分割回文串 II、LC 5 最长回文子串
