---
id: car-in-espp-lookback
node: t09.taxes-benefits
type: qa
step: 2
tags: [内幕]
---
## Q
**ESPP lookback · 员工购股计划的回看**｜内幕 · B

两份 offer 都写「有 ESPP（Employee Stock Purchase Plan，员工用工资折价买公司股票的计划）」：Nvidia 15% 折扣，Microsoft 10% 折扣。就差 5 个百分点吗？

## A
**结论：** 不止。Nvidia 的购买价取报价日价与购买日价中较低者再打 15% 折扣，股价涨了之后收益远大于折扣；Microsoft 是购买日价的 90%，只有 10% 折扣。

**数字：**

| | Nvidia | Microsoft |
|---|---|---|
| 折扣 | 15% | 10% |
| 价格基准 | 报价日价与购买日收盘价较低者 | 期末收盘价 |
| 发行期 | 报价价最长保持两年，含四个购买期 | 三个月 |
| 扣款 | 工资 1%–25% | 工资 1%–15% |
| 额度 | 每个日历年 $25K 股票价值 | 页面未见 |

算例（自己算）：报价日 $50，购买日 $150。Nvidia 购买价 = 85% × min(50, 150) = $42.5，买入当天卖出每股赚 $107.5，是购买日价的 71.7%。这 71.7% 来自股价涨了三倍，计划本身的折扣仍是 15%。Microsoft 永远是 90% × 购买日价。

**机制：** 取较低价让成本锁定在最长两年前；股价涨得越多、报价价保持得越久，差距越大。股价低于报价日价时，按较低的购买日价算，仍是 85%。

**怎么用：**
1. 比较 offer 时把 ESPP 当成「股价上涨期权」估价，不当 15% 的小福利。
2. 买入当天卖出可锁定收益；合格处置要自报价日起满两年、自股份转给你起满一年（IRC 423）。
3. 额度每年用满。

**边界：** 法定的 $25K 按报价时的股票价值算，Nvidia 页面写的是「每年可买股数的 $25K 上限」；工资百分比上限历史上变过，以自己的计划文件为准。「发行期内价格下跌后重置报价价」只见于论坛（D）。事实核对于 2026-11-29，不是税务或法律建议。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Nvidia 福利页、Microsoft 福利页、IRC 423；https://www.nvidia.com/en-us/benefits/money/espp ；https://usbenefits.microsoft.com/us/en/stock-awards-espp.html ；https://www.law.cornell.edu/uscode/text/26/423

</details>
