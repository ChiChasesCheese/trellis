---
slug: longest-ideal-subsequence
---
## Q
**LC 2370 最长理想子序列**｜Medium

小写字母字符串 `s` 和整数 `k`。"理想"子序列要求相邻两个字母在字母表中的位置之差的绝对值不超过 `k`。求最长理想子序列的长度。

## A
**一句话。** 按结尾字母做 DP：`dfs(i, c)` 表示 `s[:i]` 里以字母 `c` 结尾的最长理想子序列，`s[i-1]` 就是 `c` 时从 `dfs(i - 1, c - k .. c + k)` 取最大再加 `1`，否则等于 `dfs(i - 1, c)`。

**① 记忆化搜索。**

```python
def longest_ideal_string(s, k):
    @cache
    def dfs(i, c):                # s[:i] 里以字母 c 结尾的最长理想子序列
        if i == 0:
            return 0              # 空串：什么都没有
        if ord(s[i - 1]) - ord('a') != c:
            return dfs(i - 1, c)  # s[i-1] 不是 c，当不了结尾
        lo, hi = max(0, c - k), min(25, c + k)
        # 接在以相近字母结尾的后面
        return max(dfs(i - 1, d) for d in range(lo, hi + 1)) + 1
    return max(dfs(len(s), c) for c in range(26))
```

**② 递推。** `dfs(i, c)` 换成 `f[i][c]`，出口变成第 0 行全 `0`，`i` 从小到大填。

```python
def longest_ideal_string(s, k):
    f = [[0] * 26 for _ in range(len(s) + 1)]   # 出口 dfs(0, c) = 0
    for i, ch in enumerate(s, 1):
        c = ord(ch) - ord('a')
        lo, hi = max(0, c - k), min(25, c + k)
        f[i] = f[i - 1].copy()                  # 其余字母原样继承
        f[i][c] = max(f[i - 1][lo:hi + 1]) + 1  # 接在任一相近字母后面
    return max(f[-1])
```

**③ 空间优化。** 第 `i` 行只改 `f[c]` 一格、其余原样继承，所以一行就够，原地更新。

```python
def longest_ideal_string(s, k):
    f = [0] * 26                        # 以各字母结尾的最长长度
    for ch in s:
        c = ord(ch) - ord('a')
        lo, hi = max(0, c - k), min(25, c + k)
        f[c] = max(f[lo:hi + 1]) + 1    # 接在任一相近字母后面
    return max(f)
```

**复杂度。** 时间 `O(26n)`；空间 ① ② `O(26n)`，③ `O(26)`。

**易错点。**
- 窗口左端不夹到 `0`：`c - k` 为负，切片是空的，`"a"`、`k = 1` 时 `max` 报 `ValueError`，应得 `1`。
- ③ 写成 `f[c] += max(...) + 1` 累加：应当是赋值，`"aa"`、`k = 0` 得 `3`，应为 `2`。
- ① 递归深度：`n` 到 `10^5`，`dfs` 的层数等于 `n`，`n = 2000` 就超过 1000 层，报 `RecursionError`，提交时用 ③。

**追问。**
- 为什么 `k` 很大也不慢？：字母表只有 `26`，窗口最多 `26`。

**同模式。** LC 300 最长递增子序列、LC 1647 字符频次唯一的最小删除次数、LC 2423 删除字符使频率相同
