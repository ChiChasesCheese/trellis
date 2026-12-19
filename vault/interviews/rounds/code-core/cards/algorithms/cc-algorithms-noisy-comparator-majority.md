---
id: cc-algorithms-noisy-comparator-majority
node: algorithms.sorting-and-noisy-comparison
type: qa
step: 4
---
## Q
"A comparator says which of two items is better but is right only 90% of the time. How accurate is a majority of repeated queries?" What do you settle before computing?

## A
**State the model first; the maths depends on it.**

```mermaid
flowchart TD
  A["ask again"] --> B{"answer changes?"}
  B -->|yes| C["fresh noise"]
  B -->|no| D["fixed bias"]
  C --> E["voting works"]
  D --> F["repeats useless"]
```

- **Fresh noise:** each query of a pair is right with probability p, independently. Voting works.
- **Fixed bias:** a pair has one answer that may be wrong (always prefers the first item). Repeating returns the same answer.
- Also say whether p depends on how close the two items are. Below, p = 0.9 for every pair.

A majority of m independent queries (m odd) is right with probability sum over k > m/2 of C(m, k) p^k (1-p)^(m-k).

For m = 5: 10 x 0.9^3 x 0.1^2 + 5 x 0.9^4 x 0.1 + 0.9^5 = 0.0729 + 0.32805 + 0.59049 = **0.99144**.

| m | Right | Wrong |
|---|---|---|
| 1 | 0.9 | 0.1 |
| 3 | 0.972 | 0.028 |
| 5 | 0.99144 | 0.00856 |
| 9 | 0.999109 | 0.000891 |

**Staff level.** If p is below 1/2 for some pairs, voting makes them worse. Check p on known pairs before trusting the vote.

## Q zh
"比较器能说出两个东西哪个更好，但只有 90% 的概率是对的。重复询问取多数，准确率是多少？" 计算之前先确定什么？

## A zh
**先说清模型，数学依赖它。**

```mermaid
flowchart TD
  A["ask again"] --> B{"answer changes?"}
  B -->|yes| C["fresh noise"]
  B -->|no| D["fixed bias"]
  C --> E["voting works"]
  D --> F["repeats useless"]
```

- **每次是新噪声：** 同一对每次独立地以概率 p 答对。投票有效。
- **固定偏差：** 一对只有一个答案，可能是错的（总偏向先给出的）。重复得到同一个答案。
- 还要说 p 是否随两个东西的接近程度变化。下面每一对都是 p = 0.9。

m 次独立询问（m 为奇数）取多数，答对的概率：对 k > m/2 求和 C(m, k) p^k (1-p)^(m-k)。

m = 5：10 x 0.9^3 x 0.1^2 + 5 x 0.9^4 x 0.1 + 0.9^5 = 0.0729 + 0.32805 + 0.59049 = **0.99144**。

| m | 答对 | 答错 |
|---|---|---|
| 1 | 0.9 | 0.1 |
| 3 | 0.972 | 0.028 |
| 5 | 0.99144 | 0.00856 |
| 9 | 0.999109 | 0.000891 |

**Staff 层。** 有些对的 p 低于 1/2 时，投票只会更糟。信任投票之前，先用已知答案的对核对 p。
