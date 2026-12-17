---
slug: numbers-at-most-n-given-digit-set
---
## Q
**LC 902 最大为 N 的数字组合**｜Hard

用有序数字集合 `digits`（每个可重复用）拼正整数，数出其中 `<= n` 的个数。

## A
**一句话。** 数位 DP：`dfs(i, is_limit, is_num)` 是从第 `i` 位起往后填的方案数，`is_limit` 表示前面都贴着 `n`，`is_num` 表示已开始填；没开始可以跳过（位数更少），取了更小的数字后面随便拼。

```python
def at_most_n_given_digit_set(digits, n):
    s = str(n)                    # digits 升序的字符串列表
    @cache
    def dfs(i, is_limit, is_num): # 从第 i 位起往后填；前面都贴着 n？已开始填？
        if i == len(s):
            return int(is_num)    # 至少填了一位才算一个数
        res = 0
        if not is_num:            # 可以跳过这一位：位数更少
            res = dfs(i + 1, False, False)
        up = s[i] if is_limit else "9"
        for d in digits:
            if d > up:
                break
            res += dfs(i + 1, is_limit and d == up, True)
        return res
    return dfs(0, True, False)
```

**复杂度。** 状态 `L × 2 × 2`，每个状态枚举 `d` 个数字：时间 `O(L·d)`，空间 `O(L)`。

**易错点。**
- 末尾返回 `1` 而不是 `int(is_num)`：`digits=["7"]`、`n=5` 得 `1`（算上空数），应为 `0`。
- 漏掉位数更少的数：`digits=["1","3","5","7"]`、`n=100` 时一、二位数共 `20` 个，就是全部答案，不允许跳过会得 `0`。
- `is_limit` 传错：必须是 `is_limit and d == up`，写成 `True` 则 `n=100` 同样的 `digits` 得 `4`，应为 `20`。

**追问。**
- 还有别的写法吗？：位数更少的数共 `Σ d^k`，位数相同的逐位贴着 `n`，用 `bisect_left` 数更小的数字乘 `d ** 剩余位数`，贴不住就提前返回，最后 `+ 1`（`n` 自己），是闭式，更短。
- `digits` 含 `'0'` 怎么办？：题目保证是 `1` 到 `9`；若含 `'0'`，没开始填时要跳过它（`if is_num or d != "0"`），否则 `["0","5"]`、`n = 10` 得 `4`，应为 `1`。
- 只要严格小于 `n`？：答案减 `1`（`n` 本身能被拼出时），或对 `n - 1` 计数。

**同模式。** LC 233 数字 1 的个数、LC 600 不含连续 1 的非负整数、LC 1012 至少有 1 位重复的数字、LC 2376 统计特殊整数
