---
slug: search-in-rotated-sorted-array
---
## Q
**LC 33 搜索旋转排序数组**｜Medium

升序且互不相同的数组被旋转过。在 `O(log n)` 内找 `target` 的下标，不存在返回 `-1`。

## A
**一句话。** 以末尾 `last = nums[-1]` 把数组分成前后两段，谓词 `blue(x)` 在两段里各写一条，染成「红…红蓝…蓝」，开区间 `(-1, n-1)` 上找第一个蓝，最后验证它是不是 `target`。

```python
def search(nums, target):
    last = nums[-1]                  # 以末尾分前后两段
    left, right = -1, len(nums) - 1  # 末尾必蓝
    while left + 1 < right:
        mid = (left + right) // 2
        x = nums[mid]                # 蓝 = 在 target 所在位置或其右边
        if x > last:                 # 在前半段
            blue = target > last and x >= target    # target 也在前半段才可能蓝
        else:                        # 在后半段
            blue = target > last or x >= target     # target 在前半段，则 mid 在它右边，必蓝
        if blue:
            right = mid
        else:
            left = mid
    return right if nums[right] == target else -1
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 忘了最后验证：`[1,3]`、`target=2`，第一个蓝是下标 `1`，不验证会返回 `1`，应为 `-1`。
- 前半段的蓝漏掉 `target > last`：`[4,5,6,7,0,1,2]`、`target=0` 得 `-1`，应为 `4`，`7 >= 0` 被错染成蓝。

**追问。**
- 有重复元素（LC 81）？：`nums[lo] == nums[mid] == nums[hi]` 时无法判断，两端各缩一格，最坏 `O(n)`。
- 找旋转数组的最小值（LC 153）？：蓝取 `nums[i] <= nums[-1]`，找第一个蓝。
- 还有别的写法吗？：闭区间 `while lo <= hi`，每轮判断哪半有序，看 `target` 是否落在它的值域里，不用先染色，但分支多、边界易错。

**同模式。** LC 81 搜索旋转排序数组 II、LC 153 寻找旋转排序数组中的最小值、LC 34 在排序数组中查找元素的第一个和最后一个位置、LC 162 寻找峰值
