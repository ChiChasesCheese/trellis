---
slug: coin-change
---
## Q
**LC 322 零钱兑换**｜Medium

给面额数组 `coins`（每种数量无限）和金额 `amount`，求凑成 `amount` 的最少硬币数，凑不出返回 `-1`。

## A
**一句话。** 完全背包（unbounded knapsack）求最小值：`f[i][j]` 是只用前 `i` 种硬币凑 `j` 元的最少枚数，「再用一枚」读本行 `cur[j - c] + 1`，读上一行就成了 0-1 背包。

```python
def coin_change(coins, amount):
    n = len(coins)
    # f[i][j]：只用前 i 种硬币凑 j 元的最少枚数
    f = [[inf] * (amount + 1) for _ in range(n + 1)]
    f[0][0] = 0                   # 不用硬币凑 0 元
    for i, c in enumerate(coins):
        pre, cur = f[i], f[i + 1]
        for j in range(amount + 1):
            cur[j] = pre[j]                  # 不用第 i 种
            if j >= c:                       # 再用一枚：读本行
                cur[j] = min(cur[j], cur[j - c] + 1)
    ans = f[n][amount]
    return ans if ans < inf else -1
```

**复杂度。** 时间 `O(amount × len(coins))`，空间 `O(amount × len(coins))`。

**易错点。**
- 转移读上一行 `pre[j - c]`：变成 0-1 背包，`[2]`、`amount=4` 得 `-1`，应为 `2`。
- 贪心取最大面额：`[1,3,4]`、`amount=6` 贪心得 `4+1+1` 三枚，应为 `3+3` 两枚。
- `f[0][0]` 忘了置 `0`：整张表是 `inf`，`[1]`、`amount=1` 得 `-1`，应为 `1`。

**追问。**
- 还有别的写法吗？：压成一维 `f = [0] + [inf] * amount`，外层硬币、内层金额正序（同一枚可重复），空间 `O(amount)`，是压缩技巧。
- 统计组合数（LC 518）？：`f[0][0] = 1`，`f[i+1][j] = f[i][j] + f[i+1][j-c]`；内外层对调就成了排列数（LC 377）。
- 要输出用了哪些硬币？：另存 `pick[i][j]` 记最后一枚，从 `amount` 回溯。

**同模式。** LC 518 零钱兑换 II、LC 377 组合总和 IV、LC 279 完全平方数、LC 139 单词拆分
