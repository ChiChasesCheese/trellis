---
slug: maximum-width-ramp
---
## Q
**LC 962 最大宽度坡**｜Medium

求满足 `i < j` 且 `A[i] <= A[j]` 的最大 `j - i`，不存在返回 `0`。

## A
**一句话。** 候选左端点是前缀最小值的下标（单调栈），再从右往左扫右端点，能配对就弹栈更新。

```python
def max_width_ramp(nums):
    st = []                    # 前缀最小值的下标，值严格递减
    for i, x in enumerate(nums):
        if not st or x < nums[st[-1]]:
            st.append(i)
    ans = 0
    for j in range(len(nums) - 1, -1, -1):   # 右端点从右往左
        while st and nums[st[-1]] <= nums[j]:
            ans = max(ans, j - st.pop())     # 弹出的 i 不会有更宽的 j，在此结算
        if not st:                           # 左端点用光，不会更宽了
            break
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 弹栈条件写成 `<`：相等也是坡，`[1,1]` 得 `0`，应为 `1`。
- 右端点从左往右扫：每个 `i` 要配最远的 `j`，从右往左第一次满足才是最远。

**追问。**
- 要返回坡的两端下标？：弹出时同时记下 `i` 和 `j`。
- 条件改成 `A[i] < A[j]`？：入栈和弹栈的比较都改成严格。

**同模式。** LC 496 下一个更大元素 I、LC 739 每日温度、LC 84 柱状图中最大的矩形、LC 1124 表现良好的最长时间段
