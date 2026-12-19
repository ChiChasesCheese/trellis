---
id: cc-algorithms-noisy-comparator-simulation
node: algorithms.sorting-and-noisy-comparison
type: qa
step: 8
---
## Q
You have derived accuracy and cost for a noisy paid comparator. How do you check the answer in a short script, and what should the output look like?

## A
**Simulate the comparator, sort with it, compare to the known truth** (items are their own true ranks).

```python
import random
from functools import cmp_to_key

def run(n, top, p, m, seed):
    rnd, calls = random.Random(seed), [0]
    def cmp(a, b):  # true ranks: bigger is better; -1 puts a first
        votes = 0
        for _ in range(m):  # m fresh noisy votes
            calls[0] += 1
            votes += (a > b) == (rnd.random() < p)
        return -1 if votes * 2 > m else 1
    items = list(range(n))
    rnd.shuffle(items)
    got = sorted(items, key=cmp_to_key(cmp))[:top]
    return len(set(got) & set(range(n - top, n))) / top, calls[0]

for m in (1, 3, 5, 19):
    r = [run(1000, 100, 0.9, m, s) for s in range(20)]
    print(m, sum(x for x, _ in r) / 20, sum(c for _, c in r) / 20)
```

Mean of 20 seeded runs, p = 0.9:

| Votes | Top 100 found | Paid comparisons |
|---|---|---|
| 1 | 0.47 | 7,061 |
| 3 | 0.63 | 21,738 |
| 5 | 0.74 | 40,339 |
| 19 | 1.00 | 164,403 |

- **Read it against the maths.** At 5 votes each comparison is 99.1% right, yet the sort finds 74 of the top 100: small errors add up. 19 votes, as the union bound asked, recover all 100 every run.

```mermaid
flowchart TD
  A["derive formula"] --> B["simulate"]
  B --> C{"matches?"}
  C -->|yes| D["report both"]
  C -->|no| E["fix the model"]
```

**Staff level.** Check the building block first: 200,000 simulated 5-vote majorities gave 0.9915 against the exact 0.99144.

## Q zh
你已经推出了带噪付费比较器的准确率和成本。怎么用一小段代码验证，输出应该是什么样？

## A zh
**模拟比较器，用它排序，再与已知真相对照。** 元素就是它自己的真实名次（越大越好），所以真相是现成的。

```python
import random
from functools import cmp_to_key

def run(n, top, p, m, seed):
    rnd, calls = random.Random(seed), [0]
    def cmp(a, b):  # true ranks: bigger is better; -1 puts a first
        votes = 0
        for _ in range(m):  # m fresh noisy votes
            calls[0] += 1
            votes += (a > b) == (rnd.random() < p)
        return -1 if votes * 2 > m else 1
    items = list(range(n))
    rnd.shuffle(items)
    got = sorted(items, key=cmp_to_key(cmp))[:top]
    return len(set(got) & set(range(n - top, n))) / top, calls[0]

for m in (1, 3, 5, 19):
    r = [run(1000, 100, 0.9, m, s) for s in range(20)]
    print(m, sum(x for x, _ in r) / 20, sum(c for _, c in r) / 20)
```

20 次固定种子运行的平均，n = 1,000，真正的前 100，p = 0.9：

| 票数 | 找到的前 100 | 付费比较 |
|---|---|---|
| 1 | 0.47 | 7,061 |
| 3 | 0.63 | 21,738 |
| 5 | 0.74 | 40,339 |
| 19 | 1.00 | 164,403 |

- **对照数学来读。** 5 票时每次比较 99.1% 正确，排序却只找到前 100 里的 74 个：许多小错误率加起来。19 票（并集界要求的票数）每次运行都找回全部 100 个。

```mermaid
flowchart TD
  A["derive formula"] --> B["simulate"]
  B --> C{"matches?"}
  C -->|yes| D["report both"]
  C -->|no| E["fix the model"]
```

**Staff 层。** 先验证积木：200,000 次模拟的 5 票多数得到 0.9915，精确值 0.99144。要打乱输入，否则库排序只需约 n 次比较。
