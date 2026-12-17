---
slug: best-time-to-buy-and-sell-stock-with-transaction-fee
---
## Q
**LC 714 买卖股票的最佳时机含手续费**｜Medium

可多次交易、同时最多持一股，每笔交易（买入并卖出）付一次手续费 `fee`，求最大利润。

## A
**一句话。** 状态机 DP：不限笔数，`buy`、`sell` 两个按天的状态，卖出时扣一次手续费。

**① 记忆化搜索。**

```python
def max_profit(prices, fee):
    @cache
    def buy(i):                  # 前 i 天、手里有货的最大现金
        if i == 0:
            return -inf          # 第 0 天不可能有货
        return max(buy(i - 1),                    # 继续持有
                   sell(i - 1) - prices[i - 1])   # 今天买入

    @cache
    def sell(i):                 # 前 i 天、空仓的最大现金
        if i == 0:
            return 0             # 没有交易：现金不变
        return max(sell(i - 1),                           # 继续空仓
                   buy(i - 1) + prices[i - 1] - fee)      # 今天卖出，扣一次手续费

    return sell(len(prices))
```

**② 递推。** `buy(i)`、`sell(i)` 换成 `buy[i]`、`sell[i]`，出口变成第 0 项，`i` 从小到大填。

```python
def max_profit(prices, fee):
    n = len(prices)
    buy = [-inf] * (n + 1)       # buy[i]：前 i 天、手里有货的最大现金
    sell = [0] * (n + 1)         # sell[i]：前 i 天、空仓的最大现金
    for i, p in enumerate(prices, 1):
        buy[i] = max(buy[i - 1], sell[i - 1] - p)
        sell[i] = max(sell[i - 1], buy[i - 1] + p - fee)   # 卖出扣费
    return sell[n]
```

**③ 空间优化。** 每天只读前一天：两个变量，同时更新。

```python
def max_profit(prices, fee):
    buy, sell = -inf, 0          # 第 0 天：不可能有货；空仓 0
    for p in prices:
        buy, sell = max(buy, sell - p), max(sell, buy + p - fee)
    return sell
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 照搬 LC 122 逐天贪心：每段上涨各付一次费，`[1,3,2,8,4,9]`、`fee=2` 得 `7`，应为 `8`。
- 买入和卖出都扣手续费：`[1,3,2,8,4,9]`、`fee=2` 得 `4`，只扣一次。
- `buy` 的出口写 `0`：等于白送一股，`[5,4,3]`、`fee=1` 得 `4`，应为 `0`。

**追问。**
- 加冷冻期（LC 309）或限 `k` 笔（LC 188）？：前者买入读前天的 `sell`；后者状态加一维交易笔数。

**同模式。** LC 122 买卖股票的最佳时机 II、LC 309 买卖股票的最佳时机含冷冻期、LC 123 买卖股票的最佳时机 III、LC 188 买卖股票的最佳时机 IV
