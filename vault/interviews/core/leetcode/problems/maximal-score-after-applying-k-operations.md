---
slug: maximal-score-after-applying-k-operations
---
## Q
**LC 2530 执行 K 次操作后的最大分数**｜Medium

每次操作选下标 `i`，分数加 `nums[i]`，再把 `nums[i]` 换成 `ceil(nums[i]/3)`。求恰好 `k` 次操作后的最大分数。

## A
**一句话。** 贪心加最大堆：每次取当前最大值，再把 `ceil(x/3)` 放回。

```python
def max_kelements(nums, k):
    heapify_max(nums)                # 原地建最大堆
    score = 0
    for _ in range(k):
        score += nums[0]
        heapreplace_max(nums, (nums[0] + 2) // 3)  # 堆顶换成 ceil(x / 3) = (x + 2) // 3
    return score
```

**复杂度。** 时间 `O(n + k log n)`，空间 `O(n)`。

**易错点。**
- 先压后弹（`heappushpop_max`）：弹出的可能是刚压入的值，要先弹后压，即 `heapreplace_max`。
- 混用小根堆的 `heapreplace`：堆序乱掉，`[5,5,3]`、`k=3` 得 `8`，应为 `13`。

**追问。**
- 替换规则换成 `x // 2` 呢？：只要替换后不增且单调，贪心仍成立。
- 每个下标最多操作 `m` 次？：堆元素带上操作计数，满了就不再放回。

**同模式。** LC 1962 移除石子使总数最小、LC 1046 最后一块石头的重量、LC 2208 将数组和减半的最少操作次数、LC 1167 连接棒材的最低费用
