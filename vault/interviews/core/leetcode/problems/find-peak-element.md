---
slug: find-peak-element
---
## Q
**LC 162 寻找峰值**｜Medium

数组相邻元素不相等，两端之外视为负无穷，返回任意一个峰值（严格大于左右邻居）的下标，要求 `O(log n)`。

## A
**一句话。** 数组不必有序，谓词是坡度：`nums[i] > nums[i+1]`（下坡）是蓝，上坡是红，开区间 `(-1, n-1)` 上找第一个蓝，它就是一个峰；末尾 `n-1` 必蓝（右边是负无穷）。

```python
def find_peak_element(nums):
    # 开区间 (left, right)：蓝 = 下坡 nums[i] > nums[i+1]
    left, right = -1, len(nums) - 1   # 末尾必蓝
    while left + 1 < right:
        mid = (left + right) // 2
        if nums[mid] > nums[mid + 1]:
            right = mid              # 下坡，mid 可能就是峰
        else:
            left = mid               # 上坡，往右
    return right
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 下坡写 `right = mid - 1`：排除了可能是峰的 `mid`，`[1,2,1]` 返回下标 `0`，不是峰。
- `right` 写成 `len(nums)`：`mid + 1` 越界，`[1,2,3]` 报 `IndexError`；末尾 `n-1` 才是哨兵蓝。

**追问。**
- 相邻元素可以相等呢？：平台处无法判断方向，二分失效，最坏退化成 `O(n)`。
- 二维矩阵的峰值（LC 1901）？：取中间列的最大值，与左右比较，往更大一侧收缩，`O(m log n)`。
- 还有别的写法吗？：闭区间 `[lo, hi]`，上坡 `lo = mid + 1`、下坡 `hi = mid`，同样 `O(log n)`，加一减一要自己管。

**同模式。** LC 852 山脉数组的峰顶索引、LC 1095 山脉数组中查找目标值、LC 153 寻找旋转排序数组中的最小值、LC 1901 寻找峰值 II
