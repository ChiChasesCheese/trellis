---
slug: valid-palindrome-iii
---
## Q
**LC 1216 验证回文串 III**｜Hard

给字符串 `s` 和整数 `k`，判断最多删去 `k` 个字符能否变成回文串。

## A
**一句话。** 区间 DP：`dfs(i, j)` 是把 `s[i..j]` 变回文最少删几个，两端相同看内层，不同就删一端取小。

**① 记忆化搜索。**

```python
def is_valid_palindrome(s, k):
    @cache
    def dfs(i, j):               # s[i..j] 变回文最少删几个
        if i >= j:
            return 0             # 空串或单个字符
        if s[i] == s[j]:         # 两端相同：看内层
            return dfs(i + 1, j - 1)
        return 1 + min(dfs(i + 1, j), dfs(i, j - 1))   # 删一端
    return dfs(0, len(s) - 1) <= k
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，`i >= j` 的格子保持 `0`；`(i, j)` 读 `(i+1, j-1)`、`(i+1, j)`、`(i, j-1)`，所以 `i` 从大到小、`j` 从小到大填。

```python
def is_valid_palindrome(s, k):
    n = len(s)
    f = [[0] * n for _ in range(n)]      # 出口 dfs(i, j) = 0（i >= j）
    for i in range(n - 1, -1, -1):
        for j in range(i + 1, n):
            if s[i] == s[j]:
                f[i][j] = f[i + 1][j - 1]
            else:
                f[i][j] = 1 + min(f[i + 1][j], f[i][j - 1])
    return f[0][n - 1] <= k
```

**③ 空间优化。** 只读上一行和本行左边，压成一行；左上角 `f[i+1][j-1]` 在被覆盖前用 `pre` 记住。

```python
def is_valid_palindrome(s, k):
    n = len(s)
    f = [0] * n                          # f[j]：当前行的 f[i][j]
    for i in range(n - 1, -1, -1):
        pre = 0                          # f[i+1][j-1]；j = i + 1 时是 f[i+1][i] = 0
        for j in range(i + 1, n):
            tmp = f[j]                   # f[i+1][j]，下一格的左上角
            if s[i] == s[j]:
                f[j] = pre
            else:
                f[j] = 1 + min(f[j], f[j - 1])
            pre = tmp
    return f[n - 1] <= k
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 两端不同写成 `1 + dfs(i+1, j-1)`：一次删掉两端，`"abc"`、`k = 1` 会得 `True`，应为 `False`。
- ① 漏掉 `i >= j`：`"ab"` 的 `dfs(1, 1)` 走相等分支读 `s[2]`，`IndexError`。
- ① 漏掉 `@cache`：同一区间反复展开成指数级，实际只有 `O(n²)` 个状态。
- ③ 用 `f[j - 1]` 代替 `pre` 当左上角：它已经是本行的值，`"mbadm"`、`k = 2` 得 `False`，应为 `True`。

**追问。**
- 要输出删了哪些字符？：记录每个状态的决策，从 `(0, n-1)` 倒推。

**同模式。** LC 516 最长回文子序列、LC 1312 让字符串成为回文串的最少插入次数、LC 647 回文子串
