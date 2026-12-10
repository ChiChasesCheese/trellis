---
slug: find-minimum-in-rotated-sorted-array
---
## Q
**LC 153 寻找旋转排序数组中的最小值**｜Medium

元素互不相同的升序数组经过旋转，找出最小元素，要求 `O(log n)`。

## A
**一句话。** 数组不必有序，只要谓词能染色：与末尾比，`nums[i] <= nums[-1]` 是蓝（在断崖右侧），其余是红，开区间 `(-1, n-1)` 上找第一个蓝，末尾必蓝。

```python
def find_min(nums):
    # 开区间 (left, right)：蓝 = nums[i] <= nums[-1]
    left, right = -1, len(nums) - 1   # 末尾必蓝
    while left + 1 < right:
        mid = (left + right) // 2
        if nums[mid] <= nums[-1]:
            right = mid            # mid 是蓝，可能就是最小值
        else:
            left = mid             # mid 在断崖左边
    return nums[right]             # 第一个蓝
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 和 `nums[0]` 比较：蓝写成 `nums[i] < nums[0]`，没旋转时没有蓝，`[11,13,15,17]` 返回 `17`，应为 `11`。
- `left` 写成 `0`：下标 `0` 不会被检查，`[1,2,3]` 返回 `2`，应为 `1`。

**追问。**
- 有重复元素（LC 154）？：`nums[mid] == nums[hi]` 时只能 `hi -= 1`，最坏 `O(n)`。
- 在旋转数组里找目标（LC 33）？：先判断 `mid` 落在哪一段，再看目标是否在有序那段里。
- 还有别的写法吗？：闭区间 `[lo, hi]`，`nums[mid]` 与 `nums[hi]` 比，大于则 `lo = mid + 1`，否则 `hi = mid`，同样 `O(log n)`，加一减一要自己管。

**同模式。** LC 154 寻找旋转排序数组中的最小值 II、LC 33 搜索旋转排序数组、LC 162 寻找峰值、LC 852 山脉数组的峰顶索引
