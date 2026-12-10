---
slug: best-time-to-buy-and-sell-stock-iii
---
## Q
**LC 123 买卖股票的最佳时机 III**｜Hard

给每天股价 `prices`，最多完成两笔交易（先卖才能再买），求最大利润。

## A
**一句话。** 状态机 DP：`k = 2` 直接套用，`buy[i][j]`、`sell[i][j]` 记前 `i` 天、已买 `j` 笔时有货 / 空仓的最大现金，买入读少一笔的空仓。

```python
def max_profit(prices):
    n, k = len(prices), 2
    # 第 0 天不可能有货，buy 初值 -inf
    buy = [[-inf] * (k + 1) for _ in range(n + 1)]
    sell = [[0] * (k + 1) for _ in range(n + 1)]
    for i, p in enumerate(prices):
        for j in range(1, k + 1):
            buy[i+1][j] = max(buy[i][j], sell[i][j-1] - p)    # 今天买第 j 笔，要空仓且已买 j-1 笔
            sell[i+1][j] = max(sell[i][j], buy[i][j] + p)     # 今天卖掉
    return sell[n][k]
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`（`k` 固定为 `2`）。

**易错点。**
- `buy` 初值写成 `0`：相当于免费持股，`[7,6,4,3,1]` 得 `7`，应为 `0`。
- 买入从 `sell[i][j]` 转移：不占新笔数，`k` 的限制失效，`[1,5,2,10,3,20]` 得 `29`，应为 `26`。
- 先取最好一笔再取剩余区间：`[1,5,2,10]` 得 `9`，应为 `4 + 8 = 12`。

**追问。**
- 还有别的写法吗？：四个变量 `buy1, sell1, buy2, sell2` 逐天滚动，`O(1)` 空间；每个变量只依赖前一个状态和自己。
- 含冷冻期或手续费？：去掉笔数维，卖出多减 `fee`，或买入改读前天的 `sell`（LC 309、LC 714）。

**同模式。** LC 121 买卖股票的最佳时机、LC 122 买卖股票的最佳时机 II、LC 188 买卖股票的最佳时机 IV、LC 309 含冷冻期、LC 714 买卖股票的最佳时机含手续费
