---
slug: flip-string-to-monotone-increasing
---
## Q
**LC 926 将字符串翻转到单调递增**｜Medium

二进制串 `s` 每次可翻转任一位，求使它变成「若干 `0` 后跟若干 `1`」的最少翻转次数。

## A
**一句话。** `dfs(i)` 是把 `s[:i]` 变单调递增的最少翻转：末位是 `1` 直接沿用 `dfs(i - 1)`；末位是 `0`，取「把它翻成 `1`」`dfs(i - 1) + 1` 与「前面的 `1` 全翻成 `0`」`s[:i]` 里的 `1` 数，两者较小。

**① 记忆化搜索。**

```python
def min_flips_mono_incr(s):
    ones = list(accumulate(map(int, s), initial=0))   # ones[i]：s[:i] 里 1 的个数
    @cache
    def dfs(i):                  # 把 s[:i] 变单调递增的最少翻转
        if i == 0:
            return 0
        if s[i - 1] == "1":
            return dfs(i - 1)    # 追加 '1' 不破坏单调
        # 末位 0：翻成 1，或前面的 1 全翻成 0
        return min(dfs(i - 1) + 1, ones[i])
    return dfs(len(s))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0] = 0`，`i` 从小到大填。

```python
def min_flips_mono_incr(s):
    n = len(s)
    ones = list(accumulate(map(int, s), initial=0))
    f = [0] * (n + 1)            # 出口 dfs(0) = 0
    for i in range(1, n + 1):
        if s[i - 1] == "1":
            f[i] = f[i - 1]
        else:
            f[i] = min(f[i - 1] + 1, ones[i])
    return f[n]
```

**③ 空间优化。** `f[i]` 只读 `f[i - 1]`，`ones[i]` 只是到当前的 `1` 的个数，两个变量就够。

```python
def min_flips_mono_incr(s):
    ones = flips = 0             # ones：已见的 1；flips：f[i]
    for ch in s:
        if ch == "1":
            ones += 1
        else:                    # 翻成 1，或前面的 1 全翻成 0
            flips = min(flips + 1, ones)
    return flips
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 贪心「第一个 `1` 之后的 `0` 全翻」：`"100000"` 得 `5`，应为 `1`。
- ③ 里 `ones` 用整串的 `1` 个数：只能翻已出现的 `1`，要用扫描到当前的；`"011"` 得 `1`，应为 `0`。
- ① 在 `len(s)` 很大时递归过深：`s = "0" * 5000` 抛 `RecursionError`，提交用 ② 或 ③。

**追问。**
- 前缀和写法？：枚举分界点 `k`，代价是左边的 `1` 数加右边的 `0` 数，容易讲清分界点。
- 要返回翻转后的串？：先求最优分界点，再翻掉左边的 `1` 和右边的 `0`。

**同模式。** LC 1653 使字符串平衡的最少删除次数、LC 2483 商店的最少代价、LC 1888 使二进制字符串字符交替的最少反转次数
