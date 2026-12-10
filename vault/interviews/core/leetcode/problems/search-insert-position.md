---
slug: search-insert-position
---
## Q
**LC 35 搜索插入位置**｜Easy

升序无重复数组 `nums`，找 `target` 的下标，找不到返回它应插入的位置，要求 `O(log n)`。

## A
**一句话。** 答案就是 `lower_bound(target)`：开区间红蓝染色，红 `< target`、蓝 `>= target`，返回第一个蓝。

```python
def search_insert(nums, target):
    # 开区间 (left, right)：左红右蓝，红 < target，蓝 >= target
    left, right = -1, len(nums)    # 哨兵 right 就是「插到末尾」
    while left + 1 < right:
        mid = (left + right) // 2
        if nums[mid] >= target:
            right = mid            # mid 是蓝
        else:
            left = mid             # mid 是红
    return right                   # 第一个蓝
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- `right` 写成 `len(nums) - 1`：取不到「插到末尾」，`([1,3,5,6], 7)` 得 `3`，应为 `4`。
- 条件写成 `nums[mid] > target`：变成找上界，`([1,3,5,6], 5)` 得 `3`，应为 `2`。

**追问。**
- 有重复元素呢？：写法不变，返回第一个 `>= target` 的位置。
- Python 有现成函数吗？：`bisect_left(nums, target)`，语义完全相同。
- 还有别的写法吗？：左闭右开 `[lo, hi)`、`while lo < hi`、`lo = mid + 1` / `hi = mid`，同样 `O(log n)`，加一减一要自己管。

**同模式。** LC 34 在排序数组中查找元素的第一个和最后一个位置、LC 704 二分查找、LC 278 第一个错误的版本、LC 69 x 的平方根
