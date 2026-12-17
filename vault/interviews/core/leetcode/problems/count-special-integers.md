---
slug: count-special-integers
---
## Q
**LC 2376 统计特殊整数**｜Hard

如果一个正整数的十进制表示中每个数位都不重复，它就是特殊整数。给正整数 `n`，返回 `[1, n]` 中特殊整数的个数。

## A
**一句话。** 数位 DP：`dfs(i, mask, limit, started)` 是从第 `i` 位起往后填的方案数，从高位到低位逐位填数，用位掩码记已用过的数字，用「是否贴着上界」和「是否已开始填数」处理上界与前导零。

**图解。** 每一位只看三个状态：用过哪些数字、前面是否一直等于 `n` 的前缀（限制）、是否已经放过非零数字。

```mermaid
flowchart TB
    s["第 i 位"] -->|"跳过这一位 · 前导零"| s1["第 i+1 位 · 未开始"]
    s -->|"填 d ∉ mask"| s2["第 i+1 位 · 已开始"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class s2 hot
```

```python
def count_special_numbers(n):
    s = list(map(int, str(n)))
    L = len(s)
    @cache
    def dfs(i, mask, limit, started):   # 从第 i 位起往后填
        if i == L:
            return int(started)       # 至少填过一位才是正整数
        res = 0
        if not started:               # 这一位继续留空（前导零）
            res = dfs(i + 1, mask, False, False)
        up = s[i] if limit else 9
        for d in range(0 if started else 1, up + 1):
            if mask >> d & 1:
                continue              # 数字已用过
            res += dfs(i + 1, mask | 1 << d,
                       limit and d == up, True)
        return res
    return dfs(0, 0, True, False)
```

**复杂度。** 状态 `O(L · 2^10)`，每个状态枚举 10 个数字：时间 `O(L · 2^10 · 10)`，空间 `O(L · 2^10)`。

**易错点。**
- 前导零当作已用数字 `0`：会把 `0` 记进 `mask`，之后无法再填 `0`，`n = 100` 得 `72`，应为 `90`。
- 不区分「已开始」：全空串也被算成一个数，`n = 10` 得 `11`，应为 `10`。
- 跳过前导零时 `limit` 传 `True`：这时高位还是空，没有被 `n` 的前缀限制住，后面各位应自由取到 `9`；传 `True` 时 `n = 100` 得 `0`，应为 `90`。

**追问。**
- 也可以用组合数学吗？：位数比 `n` 少的直接用排列数，位数相同的逐位处理前缀，思路与数位 DP 对应。
- 去掉 `mask` 可以做什么题？：LC 233 数字 1 的个数、LC 600、LC 2719 数位和，换成各自需要的状态。

**同模式。** LC 902 最大为 N 的数字组合、LC 788 旋转数字、LC 357 统计各位数字都不同的数字个数、LC 600 不含连续1的非负整数、LC 233 数字 1 的个数、LC 2719 统计整数数目
