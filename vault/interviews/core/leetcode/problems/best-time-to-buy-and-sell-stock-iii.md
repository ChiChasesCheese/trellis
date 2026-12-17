---
slug: best-time-to-buy-and-sell-stock-iii
---
## Q
**LC 123 买卖股票的最佳时机 III**｜Hard

给每天股价 `prices`，最多完成两笔交易（先卖才能再买），求最大利润。

## A
**一句话。** 状态机 DP：`k = 2` 直接套用，`buy[i][j]`、`sell[i][j]` 记前 `i` 天、已买 `j` 笔时有货 / 空仓的最大现金，买入读少一笔的空仓。

**① 记忆化搜索。**

```python
def max_profit(prices):
    k = 2                        # 最多 2 笔

    @cache
    def buy(i, j):               # 前 i 天、手里有货、已买 j 笔的最大现金
        if i == 0 or j == 0:
            return -inf          # 第 0 天不可能有货；有货至少买过一笔
        p = prices[i - 1]
        return max(buy(i - 1, j),             # 继续持有
                   sell(i - 1, j - 1) - p)    # 今天买第 j 笔，要空仓且已买 j-1 笔

    @cache
    def sell(i, j):              # 前 i 天、空仓、至多买 j 笔的最大现金
        if i == 0 or j == 0:
            return 0             # 没有交易：现金不变
        p = prices[i - 1]
        return max(sell(i - 1, j),            # 继续空仓
                   buy(i - 1, j) + p)         # 今天卖掉

    return sell(len(prices), k)
```

**② 递推。** `buy(i, j)`、`sell(i, j)` 换成 `buy[i][j]`、`sell[i][j]`，出口变成第 0 行、第 0 列，`i` 从小到大填。

```python
def max_profit(prices):
    n, k = len(prices), 2
    # buy[i][j]：前 i 天、手里有货、已买 j 笔的最大现金
    buy = [[-inf] * (k + 1) for _ in range(n + 1)]   # 出口：第 0 行、第 0 列
    # sell[i][j]：前 i 天、空仓、至多买 j 笔的最大现金
    sell = [[0] * (k + 1) for _ in range(n + 1)]
    for i, p in enumerate(prices, 1):
        for j in range(1, k + 1):
            buy[i][j] = max(buy[i - 1][j], sell[i - 1][j - 1] - p)   # 今天买第 j 笔
            sell[i][j] = max(sell[i - 1][j], buy[i - 1][j] + p)      # 今天卖掉
    return sell[n][k]
```

**③ 空间优化。** 每天只读前一天：压成一维，`j` 倒序，保证读到的 `sell[j-1]`、`buy[j]` 还是昨天的值。`k` 固定为 `2`，就是四个数。

```python
def max_profit(prices):
    k = 2
    buy = [-inf] * (k + 1)       # buy[j]：手里有货、已买 j 笔
    sell = [0] * (k + 1)         # sell[j]：空仓、至多买 j 笔
    for p in prices:
        for j in range(k, 0, -1):            # 倒序：sell[j-1] 仍是昨天的
            sell[j] = max(sell[j], buy[j] + p)       # 今天卖掉
            buy[j] = max(buy[j], sell[j - 1] - p)    # 今天买第 j 笔
    return sell[k]
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`（`k` 固定为 `2`）。

**易错点。**
- `buy` 的出口写成 `0`：相当于免费持股，`[7,6,4,3,1]` 得 `7`，应为 `0`。
- 买入从 `sell[i-1][j]` 转移：不占新笔数，`k` 的限制失效，`[1,5,2,10,3,20]` 得 `29`，应为 `26`。
- 先取最好一笔再取剩余区间：`[1,5,2,10]` 得 `9`，应为 `4 + 8 = 12`。

**追问。**
- 含冷冻期或手续费？：去掉笔数维，卖出多减 `fee`，或买入改读前天的 `sell`（LC 309、LC 714）。

**同模式。** LC 121 买卖股票的最佳时机、LC 122 买卖股票的最佳时机 II、LC 188 买卖股票的最佳时机 IV、LC 309 含冷冻期、LC 714 买卖股票的最佳时机含手续费
