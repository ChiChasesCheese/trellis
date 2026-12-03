---
slug: find-k-th-smallest-pair-distance
---
## Q
**LC 719 找出第 k 小的距离对**｜Hard

数对 `(i, j)`（`i < j`）的距离是 `|nums[i] - nums[j]|`。求所有数对距离中第 `k` 小的。

## A
**一句话。** 第 `k` 小 = 最小的 `d` 使 `count_le(d) >= k`：排序后双指针（每个右端 `j` 把左端 `i` 追到 `v - nums[i] <= d`，贡献 `j - i`）数个数，在开区间 `(-1, 最大距离)` 上二分。

```python
def smallest_distance_pair(nums, k):
    nums.sort()

    def count_le(d):               # 距离 <= d 的数对数
        cnt = i = 0
        for j, v in enumerate(nums):
            while v - nums[i] > d:
                i += 1
            cnt += j - i           # 以 j 为右端的数对
        return cnt

    left, right = -1, nums[-1] - nums[0]
    while left + 1 < right:        # 最小的 d 使计数 >= k
        mid = (left + right) // 2
        if count_le(mid) >= k:
            right = mid
        else:
            left = mid
    return right
```

**复杂度。** 时间 `O(n log n + n log V)`，空间 `O(1)`。

**易错点。**
- 忘了先排序：双指针计数要求有序，`[3,1]`、`k = 1` 会得 `-2`，应为 `2`。
- 条件写成 `count_le(mid) > k`：找的是第一个 `>= k` 的 `d`，`[2,7,8]`、`k = 1` 会得 `5`，应为 `1`。
- `left` 写成 `0`：距离可以是 `0`，`[1,1,5]`、`k = 1` 得 `1`，应为 `0`。

**追问。**
- `k` 很小怎么办？：最小堆多路归并，弹 `k` 次，`O((n + k) log n)`。
- 同一模板还能做什么？：LC 378 有序矩阵第 K 小、LC 668 乘法表第 k 小。
- 还有别的写法吗？：左闭右开 `[lo, hi)`、`lo = mid + 1` / `hi = mid`，同样 `O(n log V)`，加一减一要自己管。

**同模式。** LC 378 有序矩阵中第 K 小的元素、LC 668 乘法表中第 k 小的数、LC 875 爱吃香蕉的珂珂、LC 1011 在 D 天内送达包裹的能力
