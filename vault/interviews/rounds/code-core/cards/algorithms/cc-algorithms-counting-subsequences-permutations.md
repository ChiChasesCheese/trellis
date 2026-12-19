---
id: cc-algorithms-counting-subsequences-permutations
node: algorithms.sorting-and-noisy-comparison
type: qa
step: 3
---
## Q
"How many non-empty subsequences does an array of n elements have? How many permutations?" What do you ask first, and how do you check the answer?

## A
**Ask first: count by position or by value?** Then the formula, then check n = 3.

| Count | Formula | n = 3 |
|---|---|---|
| Subsequences | 2^n - 1 | 7 |
| Permutations | n! | 6 |
| With repeats | n! / (c1! c2! ...) | |

- **Subsequences.** Each element is in or out: 2^n subsets, minus the empty one. [a, b, c]: a, b, c, ab, ac, bc, abc = 7.
- **Permutations.** n choices for the first slot, n-1 for the next, down to 1. [a, b, c]: 6.
- **Repeated values.** Swapping equal values gives the same sequence, so divide by c! for each value occurring c times. [1, 1, 2]: 3! / 2! = 3 (112, 121, 211).
- **By value, subsequences merge too.** [1, 1, 2] has 7 by position but 5 by value: 1, 2, 11, 12, 112.

```mermaid
flowchart TD
  A["a: in or out"] --> D["2 x 2 x 2 = 8"]
  B["b: in or out"] --> D
  C["c: in or out"] --> D
  D --> E["minus empty = 7"]
```

**Staff level.**
- Size says what you may enumerate: 2^20 - 1 = 1,048,575 subsets is fine, 10! = 3,628,800 orders is fine, 20! is about 2.4 x 10^18 and never. So subsets up to n about 20, permutations up to about 10.
- Say "I checked n = 3 with `itertools`": stronger than reciting the formula.

## Q zh
"n 个元素的数组有多少个非空子序列？有多少种排列？" 先问什么，怎么验算？

## A zh
**先问：按位置数还是按值数？** 再给公式，再用 n = 3 验算。

| 数什么 | 公式 | n = 3 |
|---|---|---|
| 子序列 | 2^n - 1 | 7 |
| 排列 | n! | 6 |
| 有重复 | n! / (c1! c2! ...) | |

- **子序列。** 每个元素选或不选：2^n 个子集，去掉空集。[a, b, c]：a、b、c、ab、ac、bc、abc，共 7 个。
- **排列。** 第一位 n 种选法，第二位 n-1 种，直到 1。[a, b, c]：6 种。
- **有重复的值。** 交换相等的值得到同一个序列，所以每个出现 c 次的值除以 c!。[1, 1, 2]：3! / 2! = 3（112、121、211）。
- **按值数，子序列也会合并。** [1, 1, 2] 按位置 7 个，按值 5 个：1、2、11、12、112。

```mermaid
flowchart TD
  A["a: in or out"] --> D["2 x 2 x 2 = 8"]
  B["b: in or out"] --> D
  C["c: in or out"] --> D
  D --> E["minus empty = 7"]
```

**Staff 层。**
- 规模决定能不能枚举：2^20 - 1 = 1,048,575 个子集可以，10! = 3,628,800 种排列可以，20! 约 2.4 x 10^18 绝对不行。所以枚举子集到 n 约 20，排列到约 10。
- 说"我用 `itertools` 验过 n = 3"，比背公式更有说服力。
