---
slug: best-time-to-buy-and-sell-stock-with-transaction-fee
---
## Q
**LC 714 买卖股票的最佳时机含手续费**｜Medium

可多次交易、同时最多持一股，每笔交易（买入并卖出）付一次手续费 `fee`，求最大利润。

## A
**一句话。** 状态机 DP：不限笔数，`buy`、`sell` 两个按天的数组，卖出时扣一次手续费。

```python
def max_profit(prices, fee):
    n = len(prices)
    # buy[i]：前 i 天、手里有货的最大现金
    buy = [-inf] * (n + 1)
    # sell[i]：前 i 天、空仓的最大现金
    sell = [0] * (n + 1)
    for i, p in enumerate(prices):
        buy[i+1] = max(buy[i], sell[i] - p)
        sell[i+1] = max(sell[i], buy[i] + p - fee)   # 卖出扣费
    return sell[n]
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 照搬 LC 122 逐天贪心：每段上涨各付一次费，`[1,3,2,8,4,9]`、`fee=2` 得 `7`，应为 `8`。
- 买入和卖出都扣手续费：`[1,3,2,8,4,9]`、`fee=2` 得 `4`，只扣一次。
- `buy` 初值写 `0`：等于白送一股，`[5,4,3]`、`fee=1` 得 `4`，应为 `0`。

**追问。**
- 还有别的写法吗？：每天只依赖前一天，两个变量 `buy`、`sell` 滚动，`O(1)` 空间。
- 加冷冻期（LC 309）或限 `k` 笔（LC 188）？：前者买入读前天的 `sell`；后者状态加一维交易笔数。

**同模式。** LC 122 买卖股票的最佳时机 II、LC 309 买卖股票的最佳时机含冷冻期、LC 123 买卖股票的最佳时机 III、LC 188 买卖股票的最佳时机 IV
