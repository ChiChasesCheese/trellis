---
slug: count-number-of-nice-subarrays
---
## Q
**LC 1248 统计「优美子数组」**｜Medium

数出恰好含 `k` 个奇数的连续子数组的个数。

## A
**一句话。** 「恰好 `k`」不单调、「至少 `k`」单调：恰好 `k` 个奇数 = 至少 `k` 个的子数组数 − 至少 `k+1` 个的子数组数，各用一遍越长越合法的计数窗口。

```python
def number_of_subarrays(nums, k):
    def at_least(k):                # 奇数个数 >= k 的子数组数
        ans = left = s = 0
        for right, x in enumerate(nums):
            s += x & 1              # 入：只数奇数
            while left <= right and s >= k:   # 缩到刚好不合法
                s -= nums[left] & 1
                left += 1
            ans += left             # 左端点 0..left-1 都合法
        return ans
    return at_least(k) - at_least(k + 1)  # 恰好 = 至少差
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 忘了取奇偶：`[2,2,2,1,2,2,1,2,2,2]`、`k=2` 应得 `16`，直接对原值求和得到 `8`。
- 第二遍写成 `at_least(k - 1)`：`[1,1,2,1,1]`、`k=3` 应得 `2`，会得到 `-5`，减错了集合。

**追问。**
- 还有别的写法吗？：前缀里的奇数个数记为 `odd`，累加之前出现过 `odd - k` 的次数，`seen` 用长为 `n+1` 的数组（奇数个数范围 `0..n`），别忘了 `seen[0] = 1`；同为 `O(n)`。

**同模式。** LC 560 和为 K 的子数组、LC 930 和相同的二元子数组、LC 974 和可被 K 整除的子数组、LC 992 K 个不同整数的子数组
