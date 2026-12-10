---
slug: find-first-and-last-position-of-element-in-sorted-array
---
## Q
**LC 34 在排序数组中查找元素的第一个和最后一个位置**｜Medium

非递减数组 `nums` 中找 `target` 的起止下标，不存在返回 `[-1, -1]`，要求 `O(log n)`。

## A
**一句话。** 两次 `lower_bound`：`lb(target)` 是起点，`lb(target + 1)`（第一个 `> target`）减一是终点。

```python
def lower_bound(nums, x):
    # 开区间 (left, right)：左红右蓝，红 < x，蓝 >= x
    left, right = -1, len(nums)     # 两端是哨兵，从不访问
    while left + 1 < right:
        mid = (left + right) // 2
        if nums[mid] >= x:
            right = mid             # mid 是蓝
        else:
            left = mid              # mid 是红
    return right                    # 第一个蓝


def search_range(nums, target):
    i = lower_bound(nums, target)
    if i == len(nums) or nums[i] != target:     # 不存在
        return [-1, -1]
    # 整数数组：第一个 >= target + 1 的前一个，就是最后一个 target
    return [i, lower_bound(nums, target + 1) - 1]
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 不检查存在性：`[5,7,7,8,8,10]`、`target=6` 会返回 `[1, 0]`，应为 `[-1, -1]`。
- 终点忘了减一：`[5,7,7,8,8,10]`、`target=8`，`lb(9) = 5`，返回 `[3, 5]`，应为 `[3, 4]`。

**追问。**
- 只问出现几次？：`lb(target + 1) - lb(target)`。
- 还有别的写法吗？：直接用库函数 `bisect_left` / `bisect_right - 1`，同样 `O(log n)`，面试里要能说出它们等价于这两次 `lower_bound`。
- 旋转后的有序数组怎么找（LC 33）？：先判断哪半边有序，再决定往哪边走。

**同模式。** LC 35 搜索插入位置、LC 704 二分查找、LC 162 寻找峰值、LC 153 寻找旋转排序数组中的最小值、LC 33 搜索旋转排序数组
