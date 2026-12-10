---
slug: coin-change-ii
---
## Q
**LC 518 零钱兑换 II**｜Medium

给不同面额的硬币 `coins`（每种无限个）和金额 `amount`，求凑成该金额的组合数。

## A
**一句话。** 完全背包数组合：`f[i][j]` 是只用前 `i` 种硬币凑 `j` 元的组合数，`cur[j] += cur[j - c]` 读同一行表示可重复用。

```python
def change(amount, coins):
    n = len(coins)
    # f[i][j]：只用前 i 种硬币凑 j 元的组合数
    f = [[0] * (amount + 1) for _ in range(n + 1)]
    f[0][0] = 1                   # 凑 0 元：什么都不拿
    for i, c in enumerate(coins):
        pre, cur = f[i], f[i + 1]
        for j in range(amount + 1):
            cur[j] = pre[j]                  # 不用第 i 种
            if j >= c:
                cur[j] += cur[j - c]         # 再用一枚：读本行；按种类顺序加，不会数出排列

    return f[n][amount]
```

**复杂度。** 时间 `O(n·amount)`，空间 `O(n·amount)`。

**易错点。**
- 转移读上一行 `pre[j - c]`：变成 0-1 背包，`(5,[1,2,5])` 得 `1`，应为 `4`。
- `f[0][0]` 没置 `1`：`(0,[7])` 得 `0`，应为 `1`，整张表恒为 `0`。
- 漏掉 `j >= c`：`j - c` 成了负下标，`(1,[3])` 抛 `IndexError`，应得 `0`。

**追问。**
- 数排列而不是组合（LC 377）？：外层金额、内层硬币，两层循环互换。
- 空间能压吗？：压成一维 `O(amount)`，内层金额必须正序，倒序就成了 0/1 背包。

**同模式。** LC 322 零钱兑换、LC 377 组合总和 IV、LC 279 完全平方数、LC 494 目标和
