---
slug: subarray-with-elements-greater-than-varying-threshold
---
## Q
**LC 2334 元素值大于变化阈值的子数组**｜Hard

找长度为 `k` 的子数组，使每个元素都大于 `threshold / k`，返回任意一个合法的长度，没有返回 `-1`。

## A
**一句话。** 条件等价于「最小值 `h` 满足 `h*k > threshold`」，按贡献法，用单调栈求出每个元素左右最近的更小者，两者之间就是它当最小值时的最大宽度 `k`。

```python
def valid_subarray_size(nums, threshold):
    n = len(nums)
    left = [-1] * n                 # 左边第一个严格更小
    right = [n] * n                 # 右边第一个更小或相等
    st = []
    for i, x in enumerate(nums):
        while st and nums[st[-1]] >= x:
            right[st.pop()] = i     # 栈顶 >= x：x 是它的右边界
        if st:
            left[i] = st[-1]        # 弹完后栈顶严格更小
        st.append(i)
    for i, x in enumerate(nums):
        k = right[i] - left[i] - 1  # x 当最小值的最大宽度
        if x * k > threshold:       # 乘过去避免浮点
            return k
    return -1
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 写成 `h * k >= threshold`：`nums = [2]`、`threshold = 2` 会返回 `1`，应为 `-1`。
- 宽度写成 `right[i] - left[i]`：两个边界都不在窗口里，要再减 `1`；`nums = [3]`、`threshold = 2` 应得 `1`，写错得 `2`。

**追问。**
- 要最大的合法长度怎么改？：不提前返回，对满足条件的 `k` 取最大。
- 还有别的写法吗？：栈里一边弹一边算宽度，末尾补哨兵 `0`，省掉两个数组；或按值从大到小点亮元素并并查集合并，连通块大小就是最大宽度。

**同模式。** LC 84 柱状图中最大的矩形、LC 85 最大矩形、LC 907 子数组的最小值之和、LC 739 每日温度
