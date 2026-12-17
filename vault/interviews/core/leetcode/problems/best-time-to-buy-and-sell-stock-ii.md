---
slug: best-time-to-buy-and-sell-stock-ii
---
## Q
**LC 122 买卖股票的最佳时机 II**｜Medium

给每天的股价 `prices`，可买卖任意多次但同一时刻最多持有一股（可当天先卖再买），求最大利润。

## A
**一句话。** 状态机 DP：只有「持有」和「空仓」两个状态，交易不限次，所以不用笔数这一维，每天 `buy` 取「继续持有」或「空仓后买入」，`sell` 取「继续空仓」或「卖出」。

**① 记忆化搜索。**

```python
def max_profit(prices):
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
        return max(sell(i - 1),                   # 继续空仓
                   buy(i - 1) + prices[i - 1])    # 今天卖出

    return sell(len(prices))
```

**② 递推。** `buy(i)`、`sell(i)` 换成 `buy[i]`、`sell[i]`，出口变成第 0 项，`i` 从小到大填。

```python
def max_profit(prices):
    n = len(prices)
    buy = [-inf] * (n + 1)       # buy[i]：前 i 天、手里有货的最大现金
    sell = [0] * (n + 1)         # sell[i]：前 i 天、空仓的最大现金
    for i, p in enumerate(prices, 1):
        buy[i] = max(buy[i - 1], sell[i - 1] - p)
        sell[i] = max(sell[i - 1], buy[i - 1] + p)
    return sell[n]
```

**③ 空间优化。** 每天只读前一天：两个变量，同时更新。

```python
def max_profit(prices):
    buy, sell = -inf, 0          # 第 0 天：不可能有货；空仓 0
    for p in prices:
        buy, sell = max(buy, sell - p), max(sell, buy + p)
    return sell
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 买入从 `-p` 起算而不是 `sell[i-1] - p`：只能交易一次（LC 121），`[7,1,5,3,6,4]` 得 `5`，应为 `7`。
- `buy` 的出口写 `0`：等于免费拿到股票，`[7,6,4,3,1]` 得 `7`，应为 `0`。
- 答案取 `buy[n]`：未卖出的持仓不是已实现利润，`[7,1,5,3,6,4]` 得 `3`，应为 `7`。

**追问。**
- 还有别的写法吗？：每一段上涨都能拆成逐日差额，累加所有正的相邻差额，不用状态。
- 每笔交易有手续费（LC 714）或卖出后冷却一天（LC 309）？：贪心失效，状态机里卖出多减 `fee`，或买入改读前天的 `sell`。
- 至多 `k` 次交易（LC 188）？：`buy`、`sell` 加一维笔数，`O(nk)`；`k >= n/2` 时等于不限次数，用这里的写法。

**同模式。** LC 121 买卖股票的最佳时机、LC 123 买卖股票的最佳时机 III、LC 309 买卖股票的最佳时机含冷冻期、LC 714 买卖股票的最佳时机含手续费、LC 188 买卖股票的最佳时机 IV
