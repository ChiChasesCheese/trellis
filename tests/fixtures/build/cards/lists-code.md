---
id: lists-code
node: basics.code
type: qa
tags: [extra]
source: demo
---
## Q
**LC 1 两数之和**｜给定数组，返回两数下标。

## A
**基本回答。** 哈希表一遍扫过，边扫边查。

**思路。** 哈希表一遍扫过。

```python
def two_sum(nums, target):
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        if target - x in seen:
            return seen[target - x], i
        seen[x] = i
    return []
```

```python
def long_comment_example(values):
    total = 0
    for v in values:
        total += v  # 把每个元素加到总和里，这是一条很长很长很长很长很长很长很长的行尾注释
    return total
```

- 时间 O(n)；空间 O(n)
