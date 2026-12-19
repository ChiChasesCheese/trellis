---
id: cc-algorithms-noisy-comparator-hoeffding-and-bias
node: algorithms.sorting-and-noisy-comparison
type: qa
step: 5
---
## Q
How many votes does a 90%-accurate comparator need for 99% confidence, in one line? And what if the comparator is biased, not just noisy?

## A
**Hoeffding bound** (how far a sum of independent trials strays from its mean): P(majority wrong) <= exp(-2m(p - 1/2)^2). For error delta, m >= ln(1/delta) / (2(p - 1/2)^2).

p = 0.9, delta = 0.01: ln(100) / 0.32 = 14.4, so **15 votes**. The exact sum says 5 votes already give 0.0086, and 15 votes give 0.000034.

| Use | When |
|---|---|
| Bound | a guarantee in one line, no tables |
| Exact sum | pricing the cost, where a factor of 3 matters |

- **Returns diminish.** Wrong falls 0.1, 0.028, 0.0086, 0.0027 for m = 1, 3, 5, 7: each step cuts the error by a factor of 3 to 4.
- **A biased comparator** has a fixed wrong answer for some pairs (always prefers the first item, or the longer one). Repeats do not average it out. Randomise which item is shown first and compare both orders: an answer that flips with the order is position bias, so count that pair undecided.

**Staff level.** Human or model graders ranking outputs are noisy comparators too: repeat, aggregate, and calibrate against known cases.

## Q zh
90% 准确的比较器，要 99% 的把握需要多少票，一句话说完？如果比较器有偏差而不只是有噪声呢？

## A zh
**Hoeffding 界**（独立试验之和偏离均值有多远）：P(多数错) <= exp(-2m(p - 1/2)^2)。要错误率 delta，需 m >= ln(1/delta) / (2(p - 1/2)^2)。

p = 0.9、delta = 0.01：ln(100) / 0.32 = 14.4，取 **15 票**。精确求和说明 5 票就有 0.0086，15 票是 0.000034。

| 用途 | 何时 |
|---|---|
| 界 | 一句话的保证，不用查表 |
| 精确求和 | 给成本定价，差 3 倍很重要 |

- **收益递减。** m = 1、3、5、7 时错误率是 0.1、0.028、0.0086、0.0027：每步把错误率压低 3 到 4 倍。
- **有偏差的比较器**对某些对有固定的错误答案（总偏向先给出的，或更长的）。重复平均不掉。随机决定哪个先给出，两种顺序都比一遍：答案随顺序翻转就是位置偏差，这一对算未决。

**Staff 层。** 人或模型给输出排名的评分器也是带噪比较器：重复、聚合，并用已知的例子校准。
