---
slug: coin-change-ii
---
## Q
**LC 518 零钱兑换 II**｜Medium

给不同面额的硬币 `coins`（每种无限个）和金额 `amount`，求凑成该金额的组合数。

## A
**一句话。** 完全背包数组合：`dfs(i, j)` 是只用前 `i` 种硬币凑 `j` 元的组合数，`dfs(i, j - c)` 的 `i` 不变表示同一种可重复用；按种类顺序加，不会数出排列。

**① 记忆化搜索。**

```python
def change(amount, coins):
    @cache
    def dfs(i, j):               # 只用前 i 种硬币凑 j 元的组合数
        if i == 0:
            return 1 if j == 0 else 0      # 没有硬币：只凑得出 0 元，一种
        c = coins[i - 1]
        res = dfs(i - 1, j)                # 不用第 i 种
        if j >= c:
            res += dfs(i, j - c)           # 再用一枚：i 不变；按种类顺序，不会数出排列
        return res
    return dfs(len(coins), amount)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行：只有 `f[0][0] = 1`。

```python
def change(amount, coins):
    n = len(coins)
    f = [[0] * (amount + 1) for _ in range(n + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1
    for i, c in enumerate(coins, 1):
        for j in range(amount + 1):
            f[i][j] = f[i - 1][j]            # 不用第 i 种
            if j >= c:
                f[i][j] += f[i][j - c]       # 再用一枚：读本行
    return f[n][amount]
```

**③ 空间优化。** 压成一行，`j` 正序：算 `f[j]` 时 `f[j - c]` 已经是本行的值，所以同一种硬币能重复用。

```python
def change(amount, coins):
    f = [1] + [0] * amount
    for c in coins:
        for j in range(c, amount + 1):     # 正序：同一种可重复用
            f[j] += f[j - c]
    return f[amount]
```

**复杂度。** 时间 `O(n·amount)`；空间 ① ② `O(n·amount)`，③ `O(amount)`。

**易错点。**
- 转移读上一行 `f[i - 1][j - c]`，或 ③ 里 `j` 倒序：变成 0-1 背包，`(5,[1,2,5])` 得 `1`，应为 `4`。
- `f[0][0]` 没置 `1`：`(0,[7])` 得 `0`，应为 `1`，整张表恒为 `0`。
- ② 漏掉 `j >= c`：`j - c` 成了负下标，`(1,[3])` 抛 `IndexError`，应得 `0`。

**追问。**
- 数排列而不是组合（LC 377）？：③ 里外层金额、内层硬币，两层循环互换。

**同模式。** LC 322 零钱兑换、LC 377 组合总和 IV、LC 279 完全平方数、LC 494 目标和
