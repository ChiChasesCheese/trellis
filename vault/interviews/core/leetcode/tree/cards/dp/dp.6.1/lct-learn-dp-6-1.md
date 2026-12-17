---
id: lct-learn-dp-6-1
node: dp.6.1
type: qa
step: 1
---
## Q
**动态规划 › 状态机 DP › 买卖股票**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你拿到一只股票每天的价格，手里最多持有一股，一共最多交易 `k` 次。每天面对买、卖、不动三种选择，怎样不去枚举所有买卖日期的组合？
- 做法：每天只有「持有」和「空仓」两种状态。买入才消耗一笔交易，所以交易次数进 `buy` 的下标；卖出回到空仓，次数不变。
- LC 188：最多 `k` 次，就是这个。
- LC 123：最多 2 次，`k = 2` 直接套用。
- LC 309：不限次，卖出后冷冻一天，买入只能从两天前的空仓转来。
- LC 714：不限次，卖出时多减一笔手续费。

**一句话。** 状态机 DP：每天只有「持有」和「空仓」两种状态，买入才消耗一笔交易，所以交易次数 `k` 进 `buy` 的下标，卖出回到空仓。

**一眼认出。**
- 每天一个价格
- 同一时刻最多持有一股
- 限制交易次数、带冷冻期或手续费
- 问最大利润。看着像但不用 DP：交易次数不限且没有别的限制时，是所有相邻上涨差价之和

下图：每天只在「空仓」「持有」两个状态之间转移。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 165">
<rect x="37.0" y="55.0" width="86" height="40" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="80" y="71.5" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">sell[j]</text>
<text x="80" y="86.5" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">空仓</text>
<rect x="217.0" y="55.0" width="86" height="40" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="260" y="71.5" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">buy[j]</text>
<text x="260" y="86.5" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">持有</text>
<path d="M 123 62 L 217 62" fill="none" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="217.0,62.0 210.7,65.0 210.7,59.0" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="170" y="54" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">买入：sell[j-1] − p</text>
<path d="M 217 88 L 123 88" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="123.0,88.0 129.3,85.0 129.3,91.0" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="170" y="104" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">卖出：buy[j] + p</text>
<path d="M 60 55 C 40 20, 100 20, 95 53" fill="none" stroke-width="1.2" style="stroke:var(--dim,#6b7280)"/>
<polygon points="95.0,53.0 92.9,46.3 98.9,47.2" style="fill:var(--dim,#6b7280);stroke:var(--dim,#6b7280)" stroke-width="0.5"/>
<text x="80" y="22" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">不动</text>
<path d="M 240 55 C 220 20, 280 20, 275 53" fill="none" stroke-width="1.2" style="stroke:var(--dim,#6b7280)"/>
<polygon points="275.0,53.0 272.9,46.3 278.9,47.2" style="fill:var(--dim,#6b7280);stroke:var(--dim,#6b7280)" stroke-width="0.5"/>
<text x="260" y="22" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">不动</text>
<text x="170" y="140" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">只有买入消耗一笔交易：j 跟着买入走</text>
<text x="170" y="158" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">答案 sell[n][k]：最后必须空仓</text>
</svg>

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

**要点。**
- 为什么对？：买入从「少一笔的空仓」转来，笔数加一；卖出回到空仓，笔数不变。第 `0` 天不可能有货，所以 `buy` 的出口是 `-inf`。
- LC 122（不限次）怎么改？：贪心：所有相邻正差价之和；`k >= n // 2` 时 LC 188 也退化成它。
- LC 123 怎么改？：`k = 2` 直接套用。
- LC 309、714 怎么改？：不限次，去掉笔数维：309 买入只能从两天前的空仓转来（卖出后冷冻一天）；714 卖出时多减 `fee`。

**易错点。**
- `buy` 的出口写 `0`：等于免费拿到股票，`(2, [3,2,6,5,0,3])` 得 `9`，应为 `7`。
- 买入从 `sell[i-1][j]` 转移：不占新笔数，`k` 的限制失效，`(1, [1,5,2,10])` 得 `12`，应为 `9`；必须读 `sell[i-1][j-1]`。
- 答案取 `buy[n][k]`：未卖出的持仓不是已实现利润，`(2, [3,2,6,5,0,3])` 得 `4`，应为 `7`，取 `sell[n][k]`。
- ① 递归深度是 `n`：`n = 1000` 时报 `RecursionError`，提交时用 ② 或 ③。

**对应题目。** LC 122 买卖股票的最佳时机 II、LC 123 买卖股票的最佳时机 III、LC 188 买卖股票的最佳时机 IV、LC 309 买卖股票的最佳时机含冷冻期、LC 714 买卖股票的最佳时机含手续费
