---
slug: count-palindromic-subsequences
---
## Q
**LC 2484 统计回文子序列数目**｜Hard

数字字符串 `s`（长度 `≤ 10⁴`），求长度为 5 的回文子序列个数，`mod 1e9+7`。

## A
**一句话。** 枚举中间那个字符：长度 5 的回文是 `ab?ba`，左边数子序列 `ab` 的个数、右边数 `ba` 的个数，相乘累加；两位数字只有 100 种组合，前后缀各维护一张计数表。

```python
def count_palindromes(s):
    MOD = 10**9 + 7
    suf, suf2 = [0] * 10, [0] * 100   # 右侧：单个数字、数字对
    for d in map(int, reversed(s)):
        for e in range(10):
            suf2[d * 10 + e] += suf[e]    # d 在前、e 在后
        suf[d] += 1
    ans = 0
    pre, pre2 = [0] * 10, [0] * 100   # 左侧：单个数字、数字对
    for d in map(int, s):             # s[i] 当中间
        suf[d] -= 1                   # 先把 s[i] 移出右侧
        for e in range(10):
            suf2[d * 10 + e] -= suf[e]    # 撤销以 s[i] 开头的对
        for p in range(100):          # 左 ab 配右 ba
            ans += pre2[p] * suf2[p % 10 * 10 + p // 10]   # p % 10 * 10 + p // 10 把 ab 翻成 ba
        for e in range(10):
            pre2[e * 10 + d] += pre[e]    # e 在前、d 在后
        pre[d] += 1
    return ans % MOD
```

**复杂度。** 时间 `O(100n)`，空间 `O(100)`。

**易错点。**
- 移出 `s[i]` 的顺序：先 `suf[d] -= 1` 再撤销 `suf2`，否则 `(d, d)` 这一对会把 `s[i]` 自己也算进去。
- 右边配对方向：左边是 `ab`，右边要的是 `ba`，下标是 `b*10+a`，不是同一个 `p`。
- Java/C++ 里乘积会溢出：每步取模、用 64 位整数；Python 最后取模即可。

**追问。**
- 为什么不用通用的回文子序列 DP？：区间 DP 是 `O(n²)`，`n = 10⁴` 时 10⁸；长度固定为 5、字符只有 10 种，枚举中间加计数表是 `O(100n)`。
- 长度改成 7？：两侧各数长度 3 的子序列，状态变成 1000 种，做法不变。

**同模式。** LC 516 最长回文子序列、LC 730 统计不同回文子序列
