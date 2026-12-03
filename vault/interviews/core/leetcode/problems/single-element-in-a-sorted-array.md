---
slug: single-element-in-a-sorted-array
---
## Q
**LC 540 有序数组中的单一元素**｜Medium

有序数组中每个数出现两次，只有一个数出现一次，找出它，要求 `O(log n)`、`O(1)`。

## A
**一句话。** 按「对」下标 `k`（第 `k` 对是 `nums[2k]`、`nums[2k+1]`）染色：单一元素之前每对都相等（红），从单一元素起 `nums[2k] != nums[2k+1]` 是蓝，开区间 `(-1, n//2)` 上找第一个蓝，答案 `nums[2 * right]`；`n//2` 那一对只剩一个元素，必蓝。

```python
def single_non_duplicate(nums):
    # 开区间 (left, right)，下标是「对」的编号
    left, right = -1, len(nums) // 2   # 最后一对只剩一个，必蓝
    while left + 1 < right:
        mid = (left + right) // 2
        if nums[2 * mid] != nums[2 * mid + 1]:
            right = mid          # 这对被拆开，mid 是蓝
        else:
            left = mid           # 这对完整，单一元素在右边
    return nums[2 * right]
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 不换算成对下标，直接比 `nums[mid] != nums[mid + 1]`：奇数 `mid` 是一对的右端，判断含义变了，颜色不单调，`[3,3,7,7,10,11,11]` 得 `7`，应为 `10`。
- `left` 写成 `0`：第 `0` 对不会被检查，`[1,2,2]` 得 `2`，应为 `1`。
- `right` 写成 `len(nums)`：`nums[2 * mid + 1]` 越界，`[1,1,2]` 报 `IndexError`。

**追问。**
- 数组无序（LC 136）？：全体异或，`O(n)`、`O(1)`。
- 其余数都出现三次（LC 137）？：异或失效，按位统计 `1` 的个数模 `3`。
- 还有别的写法吗？：闭区间 `[lo, hi]`，`mid` 对齐到偶数下标，相等则 `lo = mid + 2`，否则 `hi = mid`，同样 `O(log n)`，要自己管奇偶对齐。

**同模式。** LC 34 在排序数组中查找元素的第一个和最后一个位置、LC 162 寻找峰值、LC 153 寻找旋转排序数组中的最小值、LC 136 只出现一次的数字、LC 137 只出现一次的数字 II
