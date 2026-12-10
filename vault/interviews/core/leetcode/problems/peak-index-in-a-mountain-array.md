---
slug: peak-index-in-a-mountain-array
---
## Q
**LC 852 山脉数组的峰顶索引**｜Medium

山脉数组先严格递增后严格递减，返回峰值下标，要求 `O(log n)`。

## A
**一句话。** 谓词是坡度：`arr[i] > arr[i+1]`（下坡）是蓝、上坡是红，开区间 `(-1, n-1)` 上找第一个蓝，它就是峰；末尾必蓝。

```python
def peak_index_in_mountain_array(arr):
    # 开区间 (left, right)：蓝 = 下坡 arr[i] > arr[i+1]
    left, right = -1, len(arr) - 1   # 末尾必蓝
    while left + 1 < right:
        mid = (left + right) // 2
        if arr[mid] > arr[mid + 1]:
            right = mid      # 下坡：mid 可能就是峰，保留
        else:
            left = mid       # 上坡：峰在右边
    return right
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 下坡写成 `right = mid - 1`：丢掉峰本身，`[0,10,5,2]` 返回 `0`，应为 `1`。
- 蓝写成上坡 `arr[mid] < arr[mid + 1]`：颜色反了，`[0,10,5,2]` 返回 `3`，应为 `1`。

**追问。**
- 为什么能二分？：`arr[mid] < arr[mid+1]` 把数组分成「上坡 / 下坡」两段，具有单调性，找第一个下坡点。
- 在山脉数组里找目标值（LC 1095）？：先找峰，再在升序段和降序段各二分一次。
- 还有别的写法吗？：闭区间 `[lo, hi]`，上坡 `lo = mid + 1`、下坡 `hi = mid`，同样 `O(log n)`，加一减一要自己管。

**同模式。** LC 162 寻找峰值、LC 153 寻找旋转排序数组中的最小值、LC 1095 山脉数组中查找目标值、LC 658 找到 K 个最接近的元素
