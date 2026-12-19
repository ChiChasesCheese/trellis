---
id: cc-algorithms-paid-comparator-sort-cost
node: algorithms.sorting-and-noisy-comparison
type: qa
step: 6
---
## Q
"Each comparison costs money and is 90% accurate. Sort 1,000 items so the whole sort is right with 95% probability. How many paid comparisons?"

## A
**Count comparisons, then count how many wrong ones the sort can survive.**

- **One vote each.** About n log2 n = 1,000 x 9.97, about 10,000 comparisons.
- **99.1% per comparison is not 99.1% for the sort.** At 5 votes each (error 0.00856) you expect 10,000 x 0.00856 = 85.6 wrong comparisons, and an early one can put an item far from its place.
- **Union bound** (any of N events happens with probability at most the sum of theirs): for the whole sort to be right with probability 1 - delta, each comparison needs error at most delta / N. delta = 0.05, N = 10,000: 5 x 10^-6.

| Rule | Votes per pair | Paid comparisons |
|---|---|---|
| Exact sum | 19 | 190,000 |
| Hoeffding | 39 | 390,000 |

- 19 votes give error below 5 x 10^-6. Hoeffding needs ln(200,000) / 0.32 = 38.1, so 39.

```mermaid
flowchart TD
  A["10,000 compares"] --> B["95% target"]
  B --> C["error 5e-6 each"]
  C --> D["19 votes"]
  D --> E["190,000 paid"]
```

**Staff level.** The fixed rule spends 19 votes on easy pairs too; the next card spends them only where the comparator keeps splitting. Cost per accuracy point grows fast as p falls: at p = 0.6 compute before promising.

## Q zh
"每次比较要花钱，且只有 90% 准确。给 1,000 个东西排序，要求整个排序以 95% 的概率全对。要多少次付费比较？"

## A zh
**先数比较次数，再数这个排序能容忍几次错误比较。**

- **每次一票。** 约 n log2 n = 1,000 x 9.97，约 10,000 次比较。
- **单次 99.1% 不等于整个排序 99.1%。** 每次 5 票（错误率 0.00856），预计有 10,000 x 0.00856 = 85.6 次错误比较，早期一次错误就能把元素放到离它位置很远的地方。
- **并集界**（任一事件发生的概率不超过各自概率之和）：整个排序以 1 - delta 的概率全对，每次比较的错误率至多 delta / N。delta = 0.05、N = 10,000：5 x 10^-6。

| 规则 | 每对票数 | 付费比较 |
|---|---|---|
| 精确求和 | 19 | 190,000 |
| Hoeffding | 39 | 390,000 |

- 19 票的错误率低于 5 x 10^-6。Hoeffding 需要 ln(200,000) / 0.32 = 38.1，取 39。

```mermaid
flowchart TD
  A["10,000 compares"] --> B["95% target"]
  B --> C["error 5e-6 each"]
  C --> D["19 votes"]
  D --> E["190,000 paid"]
```

**Staff 层。** 固定规则对容易的对也花 19 票；下一张卡只把票花在比较器一直拿不准的地方。p 越低每提高一点准确率的成本涨得越快：p = 0.6 时先算再承诺。
