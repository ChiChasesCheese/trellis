---
slug: best-time-to-buy-and-sell-stock-with-cooldown
---
## Q
**LC 309 买卖股票的最佳时机含冷冻期**｜Medium

可多次买卖一支股票，但卖出后第二天不能买入，求最大利润。

## A
**一句话。** 状态机 DP：用 `buy`、`sell` 两个按天的状态，不限笔数；买入只能从前天的空仓转来（卖出后冷冻一天）。

**① 记忆化搜索。**

```python
def max_profit(prices):
    @cache
    def buy(i):                  # 前 i 天、手里有货的最大现金
        if i == 0:
            return -inf          # 第 0 天不可能有货
        # 冷冻：昨天卖了今天不能买，所以读前天的 sell（i = 1 时钳到 0）
        return max(buy(i - 1),
                   sell(max(i - 2, 0)) - prices[i - 1])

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
        # 冷冻：昨天卖了今天不能买，所以读 sell[i-2]（i = 1 时钳到 0）
        buy[i] = max(buy[i - 1], sell[max(i - 2, 0)] - p)
        sell[i] = max(sell[i - 1], buy[i - 1] + p)
    return sell[n]
```

**③ 空间优化。** `buy` 要读前天的 `sell`：多留一个变量 `pre`，每天更新时同时挪一格。

```python
def max_profit(prices):
    buy, sell, pre = -inf, 0, 0    # pre：前天的空仓现金
    for p in prices:
        buy, sell, pre = max(buy, pre - p), max(sell, buy + p), sell
    return sell
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 买入读 `sell[i-1]`：等于没有冷冻期，`[1,2,3,0,2]` 得 `4`，应为 `3`。
- 答案取 `buy[n]`：未卖出的持仓不是已实现利润，`[1,2]` 得 `-1`，应为 `1`。
- `buy` 的出口写 `0`：等于白拿一股，`[3,2]` 得 `3`，应为 `0`。

**追问。**
- 还有别的写法吗？：每天三态（持有、今天刚卖出、空仓可买），只依赖前一天，不用读前天。
- 最多 `k` 笔（LC 188）？：状态再加一维交易次数。

**同模式。** LC 121 买卖股票的最佳时机、LC 122 买卖股票的最佳时机 II、LC 188 买卖股票的最佳时机 IV、LC 714 买卖股票的最佳时机含手续费
