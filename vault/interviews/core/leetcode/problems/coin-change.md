---
slug: coin-change
---
## Q
**LC 322 零钱兑换**｜Medium

给面额数组 `coins`（每种数量无限）和金额 `amount`，求凑成 `amount` 的最少硬币数，凑不出返回 `-1`。

## A
**一句话。** 完全背包（unbounded knapsack）求最小值：`dfs(i, j)` 是只用前 `i` 种硬币凑 `j` 元的最少枚数，「再用一枚」递归到 `dfs(i, j - c)`（`i` 不变，同一种还能再用），写成 `dfs(i - 1, j - c)` 就成了 0-1 背包。

**① 记忆化搜索。**

```python
def coin_change(coins, amount):
    @cache
    def dfs(i, j):               # 只用前 i 种硬币凑 j 元的最少枚数
        if i == 0:
            return 0 if j == 0 else inf     # 没有硬币：只凑得出 0 元
        c = coins[i - 1]
        res = dfs(i - 1, j)                 # 不用第 i 种
        if j >= c:
            res = min(res, dfs(i, j - c) + 1)   # 再用一枚：i 不变
        return res
    ans = dfs(len(coins), amount)
    return ans if ans < inf else -1
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行：只有 `f[0][0] = 0`，其余 `inf`。

```python
def coin_change(coins, amount):
    n = len(coins)
    f = [[inf] * (amount + 1) for _ in range(n + 1)]
    f[0][0] = 0                  # 出口 dfs(0, 0) = 0
    for i, c in enumerate(coins, 1):
        for j in range(amount + 1):
            f[i][j] = f[i - 1][j]                # 不用第 i 种
            if j >= c:
                f[i][j] = min(f[i][j], f[i][j - c] + 1)   # 再用一枚：读本行
    ans = f[n][amount]
    return ans if ans < inf else -1
```

**③ 空间优化。** 压成一行，`j` 正序：算 `f[j]` 时 `f[j - c]` 已经是本行的值，所以同一种硬币能重复用。

```python
def coin_change(coins, amount):
    f = [0] + [inf] * amount
    for c in coins:
        for j in range(c, amount + 1):     # 正序：同一种可重复用
            f[j] = min(f[j], f[j - c] + 1)
    return f[amount] if f[amount] < inf else -1
```

**复杂度。** 时间 `O(amount × len(coins))`；空间 ① ② `O(amount × len(coins))`，③ `O(amount)`。

**易错点。**
- 转移读上一行 `dfs(i - 1, j - c)`、`f[i - 1][j - c]`，或 ③ 里 `j` 倒序：变成 0-1 背包，`[2]`、`amount=4` 得 `-1`，应为 `2`。
- 贪心取最大面额：`[1,3,4]`、`amount=6` 贪心得 `4+1+1` 三枚，应为 `3+3` 两枚。
- `f[0][0]` 忘了置 `0`：整张表是 `inf`，`[1]`、`amount=1` 得 `-1`，应为 `1`。
- ① 递归深度可到 `amount`（全用最小面额）：`[1]`、`amount=2000` 抛 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 统计组合数（LC 518）？：`f[0][0] = 1`，`f[i][j] = f[i-1][j] + f[i][j-c]`；内外层对调就成了排列数（LC 377）。
- 要输出用了哪些硬币？：另存 `pick[i][j]` 记最后一枚，从 `amount` 回溯。

**同模式。** LC 518 零钱兑换 II、LC 377 组合总和 IV、LC 279 完全平方数、LC 139 单词拆分
