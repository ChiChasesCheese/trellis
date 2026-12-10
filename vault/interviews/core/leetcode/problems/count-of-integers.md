---
slug: count-of-integers
---
## Q
**LC 2719 统计整数数目**｜Hard

给两个数字字符串 `num1`、`num2`（长度最多 22）和整数 `min_sum`、`max_sum`。统计满足 `num1 <= x <= num2` 且数位和在 `[min_sum, max_sum]` 内的整数 `x` 个数，结果对 `10^9 + 7` 取模。

## A
**一句话。** 数位 DP（digit DP）：状态只需要「当前位、已累计的数位和、是否贴着上界」，区间答案是 `f(num2) - f(num1) + [num1 本身合法]`。

```python
def count_of_integers(num1, num2, min_sum, max_sum):
    MOD = 10**9 + 7

    def count_le(s):                # 统计 [0, s] 中数位和合法的个数
        @cache
        def dfs(i, total, is_limit):
            if total > max_sum:     # 数位和只增不减，超了直接剪枝
                return 0
            if i == len(s):
                return int(total >= min_sum)
            hi = int(s[i]) if is_limit else 9
            res = 0
            for d in range(hi + 1):
                # 前导零不影响数位和，不用单独记「是否已开始」
                nxt = is_limit and d == hi
                res += dfs(i + 1, total + d, nxt)
            return res % MOD
        return dfs(0, 0, True)

    # num1 - 1 不好直接算：多减了 num1，再按需补回
    ok = min_sum <= sum(map(int, num1)) <= max_sum
    return (count_le(num2) - count_le(num1) + ok) % MOD
```

**复杂度。** 时间 `O(L · min(max_sum, 9L) · 10)`，`L` 为位数；空间 `O(L · max_sum)`。

**易错点。**
- 把 `f(num1 - 1)` 当成 `f(num1)` 用，会漏掉 `num1` 本身：`num1="1", num2="5", min_sum=1, max_sum=5` 应得 `5`。
- 最后的减法在取模后可能为负，要再 `% MOD`；Python 的 `%` 已保证非负。

**追问。**
- 为什么不需要 `mask` 和「是否已开始」？：只统计数位和，前导零加 0 不改变状态；数字不能重复的题才要区分。
- 数位和上限很大怎么办？：`total` 超过 `max_sum` 就返回 0，状态数被 `max_sum` 封顶。

**同模式。** LC 2376 统计特殊整数、LC 233 数字 1 的个数、LC 902 最大为 N 的数字组合、LC 357 统计各位数字都不同的数字个数
