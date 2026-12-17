---
slug: distinct-subsequences-ii
---
## Q
**LC 940 不同的子序列 II**｜Hard

求字符串 `s` 的不同非空子序列个数，对 `10^9 + 7` 取余。

## A
**一句话。** `dfs(i)` 为前 `i` 个字符的不同子序列数（含空串）：`dfs(i - 1)` 里每个串接或不接 `s[i-1]`，翻倍，再减去该字符上次出现前造过的重复。

**① 记忆化搜索。**

```python
def distinct_subseq_ii(s):
    MOD = 10**9 + 7
    @cache
    def dfs(i):                   # s[:i] 的不同子序列数（含空串）
        if i == 0:
            return 1              # 只有空串
        res = 2 * dfs(i - 1)      # s[i-1] 接或不接
        j = s.rfind(s[i - 1], 0, i - 1)   # 这个字符上次出现的位置
        if j >= 0:                # 接 s[i-1] 的串里有一批已造过
            res -= dfs(j)         # 上次出现前的每个子序列接它，已算过
        return res % MOD
    return (dfs(len(s)) - 1) % MOD        # 去掉空串
```

**② 递推。** `dfs(i)` 换成 `dp[i]`，出口 `dp[0] = 1`，`i` 从小到大填；「上次出现的位置」不再每次回头找，而是边走边记在 `last` 里。

```python
def distinct_subseq_ii(s):
    MOD = 10**9 + 7
    dp = [1] * (len(s) + 1)       # 出口 dfs(0) = 1，含空串
    last = {}                     # 字符 -> 上次位置（从 1 起）
    for i, ch in enumerate(s, 1):
        dp[i] = 2 * dp[i - 1] % MOD
        if ch in last:            # 接 ch 的串里有一批已造过
            dp[i] = (dp[i] - dp[last[ch] - 1]) % MOD
        last[ch] = i
    return (dp[-1] - 1) % MOD     # 去掉空串
```

**③ 空间优化。** 只需要总数，不用整张 `dp`：改记「以每个字母结尾的不同子序列数」`f[c]`，读到 `c` 时所有已有子序列（和空串）后接 `c`，整体替换旧的 `f[c]`。

```python
def distinct_subseq_ii(s):
    MOD = 10**9 + 7
    f = [0] * 26                  # f[c]：以字母 c 结尾的不同子序列数
    for ch in s:
        c = ord(ch) - ord('a')
        f[c] = (sum(f) + 1) % MOD     # +1 是单独的 ch；替换而不是累加
    return sum(f) % MOD
```

**复杂度。** 时间 ① `O(n²)`（每个 `i` 一次 `rfind`），② `O(n)`，③ `O(26n)`；空间 ① ② `O(n)`，③ `O(26)`。

**易错点。**
- 不去重直接 `2^n - 1`：`"aba"` 得 `7`，应为 `6`。
- ② 下标差一：减的是 `dp[last[ch] - 1]`，写成 `dp[last[ch]]` 会让 `"aaa"` 得 `1`，应为 `3`。
- 忘了去掉空串：`"abc"` 得 `8`，应为 `7`。
- ③ 写成 `f[c] += sum(f) + 1`：旧的以 `c` 结尾的子序列被重复数，`"aaa"` 得 `7`，应为 `3`。
- ① 递归深度：`n = 2000`（题目上限）时 `dfs` 递归超过 1000 层，报 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 统计恰好等于目标串 `t` 的子序列个数（LC 115）？：二维 DP，`dp[i][j]` 是 `s[:i]` 里 `t[:j]` 的出现次数。

**同模式。** LC 115 不同的子序列、LC 1987 不同的好子序列数目、LC 730 统计不同回文子序列
