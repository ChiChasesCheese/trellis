---
slug: profitable-schemes
---
## Q
**LC 879 盈利计划**｜Hard

有 `n` 名成员，第 `i` 个计划需要 `group[i]` 人、产生 `profit[i]` 利润，每人只能参加一个计划。选若干计划，使总利润 `≥ minProfit` 且总人数 `≤ n`，求方案数（对 `1e9+7` 取模）。

## A
**一句话。** 0-1 背包，两维：`dfs(i, j, k)` 是前 `i` 个计划里选、用不超过 `j` 人、利润至少 `k` 的方案数；选第 `i` 个计划就把利润要求降 `p`，降到 `0` 为止，所以第三维不超过 `minProfit`。

**① 记忆化搜索。**

```python
def profitable_schemes(n, min_profit, group, profit):
    MOD = 10 ** 9 + 7
    @cache
    def dfs(i, j, k):            # 前 i 个计划里选，用不超过 j 人、利润至少 k 的方案数
        if i == 0:
            return 1 if k <= 0 else 0      # 一个都不选：利润 0，k <= 0 才够，空方案算一个
        g, p = group[i - 1], profit[i - 1]
        res = dfs(i - 1, j, k)             # 不选
        if j >= g:
            res += dfs(i - 1, j - g, max(k - p, 0))   # 选：人数少 g，利润要求降 p
        return res % MOD
    return dfs(len(group), n, min_profit)
```

**② 递推。** `dfs(i, j, k)` 换成 `f[i][j][k]`，出口变成第 0 层：`f[0][j][0] = 1`，其余为 `0`。

```python
def profitable_schemes(n, min_profit, group, profit):
    MOD = 10 ** 9 + 7
    L = len(group)
    f = [[[0] * (min_profit + 1) for _ in range(n + 1)]
         for _ in range(L + 1)]
    for j in range(n + 1):
        f[0][j][0] = 1           # 出口 dfs(0, j, 0) = 1
    for i, (g, p) in enumerate(zip(group, profit), 1):
        for j in range(n + 1):
            for k in range(min_profit + 1):
                f[i][j][k] = f[i - 1][j][k]                  # 不选
                if j >= g:
                    f[i][j][k] += f[i - 1][j - g][max(k - p, 0)]   # 选
                f[i][j][k] %= MOD
    return f[L][n][min_profit]
```

**③ 空间优化。** 压掉第一维，人数 `j` 倒序：读的 `f[j - g]` 行（`g >= 1`）还没被本轮改过，仍是上一层的值。

```python
def profitable_schemes(n, min_profit, group, profit):
    MOD = 10 ** 9 + 7
    f = [[0] * (min_profit + 1) for _ in range(n + 1)]
    for j in range(n + 1):
        f[j][0] = 1
    for g, p in zip(group, profit):
        for j in range(n, g - 1, -1):     # 人数倒序：每个计划只选一次
            for k in range(min_profit + 1):
                f[j][k] = (f[j][k] + f[j - g][max(k - p, 0)]) % MOD
    return f[n][min_profit]
```

**复杂度。** 时间 `O(len · n · minProfit)`；空间 ① ② `O(len · n · minProfit)`，③ `O(n · minProfit)`。

**易错点。**
- 利润要求不夹到 `0`：② 里 `k - p` 成了负下标，绕到表尾读错，`n=1, minProfit=1, group=[1], profit=[2]` 得 `0`，应为 `1`。
- ③ 里人数正序：同一个计划被重复选，`n=2, minProfit=1, group=[1], profit=[1]` 得 `2`，应为 `1`。

**追问。**
- 为什么 `f[0][j][0]` 全是 `1`？：什么都不选，利润 `0`，对「至少 `0`」成立，是一种方案；人数上限 `j` 随便。

**同模式。** LC 474 一和零、LC 494 目标和、LC 416 分割等和子集
