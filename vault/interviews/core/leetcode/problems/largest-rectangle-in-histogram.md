---
slug: largest-rectangle-in-histogram
---
## Q
**LC 84 柱状图中最大的矩形**｜Hard

给宽度都为 `1` 的柱子高度 `heights`，求柱状图中能勾勒出的最大矩形面积。

## A
**一句话。** 把每根柱子当最矮柱，向左右扩到第一个更矮的柱子为止：一次单调栈同时求出左右边界 `left`、`right`，面积是 `x * (right[i] - left[i] - 1)`，取最大。

```python
def largest_rectangle_area(heights):
    n = len(heights)
    left = [-1] * n             # 左边最近的严格更矮者
    right = [n] * n             # 右边最近的更矮或等高者
    st = []                     # 下标，高度严格递增
    for i, x in enumerate(heights):
        while st and heights[st[-1]] >= x:
            right[st.pop()] = i   # 栈顶被 i 终结：i 是它的右边界
        if st:
            left[i] = st[-1]    # 弹完后栈顶严格更矮：左边界
        st.append(i)
    return max((x * (right[i] - left[i] - 1)   # 两个边界之间的格数
                for i, x in enumerate(heights)), default=0)
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 默认边界写错：`right` 默认写成 `n - 1`，`[1,2,3,4,5]` 得 `6`，应为 `9`；`left` 默认写成 `0`，`[3]` 得 `0`，应为 `3`。
- 宽度写成 `right[i] - left[i]`：漏掉 `- 1`，`[2,4]` 得 `8`，应为 `4`。
- 弹出时写成 `left[st.pop()] = i`：右边界没人写，一直是默认的 `n`，左边界还被改坏，`[3,1]` 得 `2`，应为 `3`。

**追问。**
- 01 矩阵里的最大全 1 矩形（LC 85）？：逐行把每列连续 1 的个数当柱高，每行调一次，`O(mn)`。
- 还有别的写法吗？：单趟加哨兵，遍历 `[*heights, 0]`，弹出时当场结算面积（宽是 `i - st[-1] - 1`），不开 `left`、`right` 数组，但栈空时的左边界要单独判。

**同模式。** LC 42 接雨水、LC 85 最大矩形、LC 739 每日温度、LC 907 子数组的最小值之和
