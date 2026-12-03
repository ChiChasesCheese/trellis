---
slug: valid-palindrome-iii
---
## Q
**LC 1216 验证回文串 III**｜Hard

给字符串 `s` 和整数 `k`，判断最多删去 `k` 个字符能否变成回文串。

## A
**一句话。** 区间 DP：`dfs(i, j)` 是把 `s[i..j]` 变回文最少删几个，两端相同看内层，不同就删一端取小。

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

**复杂度。** 时间 `O(n²)`，空间 `O(n²)`。

**易错点。**
- 两端不同写成 `1 + dfs(i+1, j-1)`：一次删掉两端，`"abc"`、`k = 1` 会得 `True`，应为 `False`。
- 漏掉 `i >= j`：`"ab"` 的 `dfs(1, 1)` 走相等分支读 `s[2]`，`IndexError`。
- 漏掉 `@cache`：同一区间反复展开成指数级，实际只有 `O(n²)` 个状态。

**追问。**
- 还有别的写法吗？：自底向上填 `dp[i][j]`，`i` 倒序、`j` 正序；`dp[i]` 只依赖下一行，可压到 `O(n)`。
- 要输出删了哪些字符？：记录每个状态的决策，从 `(0, n-1)` 倒推。

**同模式。** LC 516 最长回文子序列、LC 1312 让字符串成为回文串的最少插入次数、LC 647 回文子串
