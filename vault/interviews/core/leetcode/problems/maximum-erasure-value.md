---
slug: maximum-erasure-value
---
## Q
**LC 1695 删除子数组的最大得分**｜Medium

正整数数组 `nums`，选一个元素互不相同的连续子数组，得分是它的元素和，返回最大得分。

## A
**一句话。** 不定长滑动窗口（sliding window）：右端点加入新数，遇到重复就收缩左端，直到窗口里不再有它，边走边记最大和。

```python
def maximum_erasure_value(nums):
    seen = set()                    # 窗口内的元素
    left = total = ans = 0
    for x in nums:
        while x in seen:            # 重复：把左端弹出，直到 x 不在
            seen.remove(nums[left])
            total -= nums[left]
            left += 1
        seen.add(x)
        total += x
        ans = max(ans, total)
    return ans
```

**复杂度。** 时间 `O(n)`，每个元素最多进出窗口各一次；空间 `O(n)`。

**易错点。**
- 重复时只弹出一次：`[4,2,4,5,6]` 中第二个 `4` 到来，必须弹到 `4` 本身离开，用 `while` 不用 `if`。
- 最大和在收缩后的窗口上更新，别在收缩前更新。

**追问。**
- 为什么贪心取窗口最长就行？：元素全是正数，窗口越长和越大，所以每个右端点只需要最左的合法窗口。
- 数组里有负数呢？：窗口越长不再越好。对每个右端点，无重复的左端点是一段 `[left, r]`，用前缀和相减，在这段里取最小的前缀和（单调队列维护）。

**同模式。** LC 2461 长度为 K 子数组中的最大和、LC 3 无重复字符的最长子串、LC 209 长度最小的子数组、LC 904 水果成篮
