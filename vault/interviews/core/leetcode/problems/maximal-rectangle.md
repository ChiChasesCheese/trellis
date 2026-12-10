---
slug: maximal-rectangle
---
## Q
**LC 85 最大矩形**｜Hard

`'0'`、`'1'` 矩阵，求只含 `'1'` 的最大矩形面积。

## A
**一句话。** 逐行累计每列向上连续 `1` 的高度，每行当作一次 LC 84 柱状图最大矩形，用左右边界数组（`left`、`right`）求解。

```python
def maximal_rectangle(matrix):
    def largest_rectangle(h):    # LC 84：左右边界数组
        n = len(h)
        left = [-1] * n
        right = [n] * n
        st = []                  # 下标，高度严格递增
        for i, x in enumerate(h):
            while st and h[st[-1]] >= x:
                right[st.pop()] = i      # 弹出者右边第一个不比它高的是 i
            if st:
                left[i] = st[-1]         # 栈内上一个就是左边第一个更矮的
            st.append(i)
        # 宽 = 左右边界之间不含边界
        return max((x * (right[i] - left[i] - 1)
                    for i, x in enumerate(h)), default=0)

    heights = [0] * len(matrix[0])
    ans = 0
    for row in matrix:
        # 每行当作柱状图的底：遇 1 柱子加高，遇 0 断掉
        heights = [h + 1 if c == "1" else 0
                   for h, c in zip(heights, row)]
        ans = max(ans, largest_rectangle(heights))
    return ans
```

**复杂度。** 时间 `O(rows·cols)`，空间 `O(cols)`。

**易错点。**
- 遇到 `0` 不清零：`[["1"],["0"],["1"]]` 得 `2`，应为 `1`。
- `right` 默认写成 `n - 1`：栈里剩下的柱子右边界偏小，`[["1","1"]]` 得 `1`，应为 `2`。
- 用 `if cell` 判断：`"0"` 是非空字符串恒为真，必须写 `c == "1"`。

**追问。**
- 只求最大正方形呢？：LC 221，`dp[i][j] = min(上, 左, 左上) + 1`。
- 不用栈能做吗？：用 `height/left/right` 三张表做 DP。
- 还有别的写法吗？：每行的柱状图用单趟加哨兵 `0` 的写法，弹出时当场结算面积，不开 `left`、`right` 数组。

**同模式。** LC 84 柱状图中最大的矩形、LC 221 最大正方形、LC 1504 统计全 1 子矩形、LC 42 接雨水
