---
slug: best-time-to-buy-and-sell-stock-iv
---
## Q
**LC 188 买卖股票的最佳时机 IV**｜Hard

给每天价格 `prices` 和整数 `k`，最多完成 `k` 笔交易（买卖各一次，再买前须先卖），求最大利润。

## A
**一句话。** 状态机 DP：`buy(i, j)` 前 `i` 天有货、已买 `j` 笔，`sell(i, j)` 空仓且最多买过 `j` 笔，逐天转移。

**① 记忆化搜索。**

```python
def max_profit(k, prices):       # 最多 k 笔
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
def max_profit(k, prices):
    n = len(prices)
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

**③ 空间优化。** 每天只读前一天：压成一维，`j` 倒序，保证读到的 `sell[j-1]`、`buy[j]` 还是昨天的值。

```python
def max_profit(k, prices):
    buy = [-inf] * (k + 1)       # buy[j]：手里有货、已买 j 笔
    sell = [0] * (k + 1)         # sell[j]：空仓、至多买 j 笔
    for p in prices:
        for j in range(k, 0, -1):            # 倒序：sell[j-1] 仍是昨天的
            sell[j] = max(sell[j], buy[j] + p)       # 今天卖掉
            buy[j] = max(buy[j], sell[j - 1] - p)    # 今天买第 j 笔
    return sell[k]
```

**复杂度。** 时间 `O(nk)`；空间 ① ② `O(nk)`，③ `O(k)`。

**易错点。**
- `buy` 的出口写成 `0`：等于免费拿到股票，`(2,[3,2,6,5,0,3])` 得 `9`，应为 `7`。
- 买入从 `sell[i-1][j]` 转移：不占新笔数，`k` 的限制失效，`(1,[1,5,2,10])` 得 `12`，应为 `9`；必须用 `sell[i-1][j-1]`。
- 答案取 `buy[n][k]`：未卖出的持仓不是已实现利润，`(2,[3,2,6,5,0,3])` 得 `4`，应为 `7`。
- ① 递归深度是 `n`：`n = 1000` 时报 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- `k` 很大怎么办？：`k >= n//2` 时不再受限，累加所有正的相邻差价。

**同模式。** LC 121 买卖股票的最佳时机、LC 123 买卖股票的最佳时机 III、LC 309 含冷冻期、LC 714 含手续费
