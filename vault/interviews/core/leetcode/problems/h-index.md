---
slug: h-index
---
## Q
**LC 274 H 指数**｜Medium

`citations[i]` 是第 `i` 篇论文的引用数，返回最大的 `h`，使至少有 `h` 篇论文引用数不小于 `h`。

## A
**一句话。** 二分答案：`h` 可行（至少 `h` 篇引用数 `>= h`）时更小的 `h` 也可行，在 `[0, n]` 里找最大的可行 `h`。

```python
def h_index(citations):
    def check(h):                    # 至少 h 篇论文引用数 >= h
        return sum(c >= h for c in citations) >= h

    left, right = 0, len(citations) + 1   # left 真（h = 0 总成立），right 假（h 不会超过 n）
    while left + 1 < right:
        mid = (left + right) // 2
        if check(mid):
            left = mid               # 真时更新 left，返回 left
        else:
            right = mid
    return left
```

**对比解法。** 不用二分：`h` 不会超过 `n`，引用数 `>= n` 的并入一桶，从大到小累加，第一个 `papers >= h` 的 `h` 就是答案，`O(n)`。

```python
def h_index(citations):
    n = len(citations)
    bucket = [0] * (n + 1)       # bucket[c]：引用数为 c 的论文数
    for c in citations:
        bucket[min(c, n)] += 1
    papers = 0                   # 引用数 >= h 的论文数
    for h in range(n, 0, -1):
        papers += bucket[h]
        if papers >= h:
            return h
    return 0
```

**复杂度。** 二分时间 `O(n log n)`，空间 `O(1)`；对比解法时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 二分的 `right` 写成 `n`：`right` 必须一定不可行，`[5,5]` 会得 `1`，应为 `2`。
- 桶版下标不截断：`n=1` 而引用数为 `1000`，越界，要用 `min(c, n)`。
- `h` 是篇数不是引用数：`[100]` 的答案是 `1`。
- 排序版条件写成 `cs[h] >= h`：`[1,3,1]` 降序 `[3,1,1]` 会得 `2`，应为 `1`。

**追问。**
- 排序版怎么写？：降序后找最大的 `h` 使 `cs[h-1] >= h`，`O(n log n)`。
- 已排序时（LC 275）？：二分，`O(log n)`。

**同模式。** LC 275 H 指数 II、LC 169 多数元素、LC 1122 数组的相对排序、LC 347 前 K 个高频元素
