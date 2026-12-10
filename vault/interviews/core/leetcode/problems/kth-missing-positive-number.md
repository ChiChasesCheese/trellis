---
slug: kth-missing-positive-number
---
## Q
**LC 1539 第 k 个缺失的正整数**｜Easy

严格升序的正整数数组 `arr`，求缺失的第 `k` 个正整数。

## A
**一句话。** `arr[i]` 之前缺 `arr[i]-(i+1)` 个数且单调不减，缺失数 `>= k` 是蓝，开区间 `(-1, n)` 上找第一个蓝 `right`（`n` 是哨兵），答案是 `right + k`。

```python
def find_kth_positive(arr, k):
    left, right = -1, len(arr)   # 开区间，right 是哨兵蓝
    while left + 1 < right:
        mid = (left + right) // 2
        if arr[mid] - (mid + 1) >= k:   # arr[mid] 前已缺够 k 个
            right = mid          # mid 是蓝
        else:
            left = mid
    return right + k   # 前 right 个 arr 元素都小于答案，所以第 k 个缺失数 = k + right
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 缺失个数漏掉 `+1`，写成 `arr[mid]-mid`：`([1],1)` 得 `1`，应为 `2`。
- 比较写成 `> k`：缺失数恰好为 `k` 时答案在该元素前，`([2],1)` 得 `2`，应为 `1`。
- 二分里直接返回 `arr[right]-…`：`right == n` 时越界，用 `right + k`。

**追问。**
- 线性写法？：`for x in arr: if x <= k: k += 1`，最后返回 `k`，`O(n)`。
- `k` 极大呢？：二分仍是 `O(log n)`，答案最大 `k + n`。
- 还有别的写法吗？：左闭右开 `[lo, hi)`、`lo = mid + 1` / `hi = mid`，同样 `O(log n)`，加一减一要自己管。

**同模式。** LC 268 丢失的数字、LC 41 缺失的第一个正数、LC 34 在排序数组中查找元素的第一个和最后一个位置、LC 704 二分查找
