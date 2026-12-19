---
id: cc-algorithms-adaptive-votes-and-top-k
node: algorithms.sorting-and-noisy-comparison
type: qa
step: 7
---
## Q
Fixed voting spends the same votes on every pair. How do you spend fewer, and how do you pick the true top 100 of 1,000 without sorting everything?

## A
**Stop early on clear pairs; spend votes near the boundary.**

- **Lead rule.** Ask one pair repeatedly until one side leads by d votes. With p = 0.9 the error is 1 / (1 + 9^d) (a random walk drifting toward the truth): d = 6 gives 1.9 x 10^-6, below the 5 x 10^-6 target. Expected votes: d / 0.8 x (1 - 2 x error) = 7.5.
- **Cost:** 7.5 x 10,000 = **75,000** paid comparisons, against 190,000 for fixed 19 votes.

```mermaid
flowchart TD
  A["ask pair"] --> B{"lead >= 6?"}
  B -->|yes| C["accept winner"]
  B -->|no| A
```

- **Top 100 of n.** Do not sort. Partition around a pivot near rank 100 (quickselect, expected O(n) comparisons against n log n), and put the repeated votes on items whose comparison with the pivot is close.
- **Say which model.** If the error shrinks as the gap grows, items far from rank 100 are safe after one or two votes. If every pair is 0.9, far items are not safe either, and votes must cover all of them.

**Staff level.** To turn many noisy pairs into one ranking, fit a rating model (Bradley-Terry or Elo) to win counts. Pairs grow as n^2, so compare a sample, mostly between items close in current rank.

## Q zh
固定投票对每一对花同样多的票。怎么少花票，又怎么不全排序就选出 1,000 个里真正的前 100？

## A zh
**明显的对早停；把票花在边界附近。**

- **领先规则。** 对一对反复问，直到一方领先 d 票。p = 0.9 时错误率是 1 / (1 + 9^d)（向真相漂移的随机游走）：d = 6 得 1.9 x 10^-6，低于 5 x 10^-6 的目标。期望票数：d / 0.8 x (1 - 2 x 错误率) = 7.5。
- **成本：** 7.5 x 10,000 = **75,000** 次付费比较，固定 19 票是 190,000。

```mermaid
flowchart TD
  A["ask pair"] --> B{"lead >= 6?"}
  B -->|yes| C["accept winner"]
  B -->|no| A
```

- **选前 100。** 不要排序。围绕接近第 100 名的枢轴做划分（quickselect，期望 O(n) 次比较，排序是 n log n），把重复的票花在与枢轴比较结果接近的元素上。
- **说明用哪个模型。** 若错误率随差距增大而变小，离第 100 名远的元素一两票就稳了。若每一对都是 0.9，远处的元素也不安全，票数要覆盖所有元素。

**Staff 层。** 把许多带噪的对变成一个排名，对胜负次数拟合评分模型（Bradley-Terry 或 Elo）。对数按 n^2 增长，所以只比较一个样本，且主要在当前名次相近的元素之间。
