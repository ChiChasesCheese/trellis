---
slug: find-k-closest-elements
---
## Q
**LC 658 找到 K 个最接近的元素**｜Medium

升序数组 `arr`，求最接近 `x` 的 `k` 个数（距离相同取小的），按升序返回。

## A
**一句话。** 答案是长度为 `k` 的连续窗口，在开区间 `(-1, n-k)` 上给窗口起点染色：`arr[mid]` 比 `arr[mid+k]` 离 `x` 更远是红（起点右移），否则是蓝，答案是第一个蓝。

```python
def find_closest_elements(arr, k, x):
    # 开区间 (left, right)：红 = 起点还要右移，蓝 = 起点够了
    # 窗口 [i, i+k)，起点 i 最大 len - k，所以 right = len - k
    left, right = -1, len(arr) - k   # right 是哨兵，从不访问
    while left + 1 < right:
        mid = (left + right) // 2
        # 比窗口左端 arr[mid] 和窗口右外一格 arr[mid + k] 谁离 x 更近
        if x - arr[mid] > arr[mid + k] - x:
            left = mid            # 右侧更近，mid 是红
        else:
            right = mid           # 平局取小的，mid 是蓝
    return arr[right:right + k]
```

**复杂度。** 时间 `O(log(n-k) + k)`，空间 `O(1)`。

**易错点。**
- 平局方向写反：`[1,3], k=1, x=2` 应为 `[1]`，把 `>` 写成 `>=` 得 `[3]`。
- `right` 写成 `len(arr)`：`mid + k` 越界，`[1,2,3]`、`k=2`、`x=3` 报 `IndexError`；起点最大只能是 `n-k`。

**追问。**
- 数组没排序呢？：`nsmallest(k, arr, key=lambda a: (abs(a-x), a))`，`O(n log k)`。
- 另一种思路？：先二分找到 `x` 的位置，再双指针向两边扩展 `k` 步。
- 还有别的写法吗？：左闭右开 `[lo, hi)`、`lo = mid + 1` / `hi = mid`，同样 `O(log(n-k))`，加一减一要自己管。

**同模式。** LC 34 排序数组中查找元素的第一个和最后一个位置、LC 35 搜索插入位置、LC 719 找出第 K 小的数对距离、LC 215 数组中的第K个最大元素
