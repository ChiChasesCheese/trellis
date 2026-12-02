---
slug: count-subarrays-where-max-element-appears-at-least-k-times
---
## Q
**LC 2962 统计最大元素出现至少 K 次的子数组**｜Medium

正整数数组 `nums` 和正整数 `k`。统计「`nums` 的全局最大值在子数组中至少出现 `k` 次」的子数组个数。

## A
**一句话。** 滑动窗口（sliding window）：对每个右端点，把左端点右移到窗口刚好不合法为止，此时 `left` 之前的所有下标作左端点都合法，一次加上 `left` 个。

```python
def count_subarrays(nums, k):
    mx = max(nums)                  # 最大值是全局的，不是窗口内的
    ans = left = cnt = 0
    for x in nums:
        cnt += x == mx
        while cnt >= k:             # 窗口还合法就继续收缩
            cnt -= nums[left] == mx
            left += 1
        # 收缩后 [left, r] 刚好不合法，
        # 左端点 0..left-1 与 r 组成的子数组都合法
        ans += left
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 把最大值当成窗口内最大值，要用整个数组的最大值：`nums=[1,3,2,3,3], k=2` 应得 `6`。
- 先收缩再累加：若收缩前就 `ans += left`，会少算刚刚变合法的那批左端点。

**追问。**
- 为什么 `ans += left` 而不是窗口长度？：合法性对左端点单调，`left` 左边所有左端点都合法，数量恰好是 `left`。
- 窗口收到不合法为止，会不会漏算？：右端点变大只会让次数增加，旧的合法左端点依然合法，所以 `left` 只右移。

**同模式。** LC 2958 最多 K 个重复元素的最长子数组、LC 2302 统计得分小于 K 的子数组数目、LC 2444 统计定界子数组的数目、LC 713 乘积小于 K 的子数组
