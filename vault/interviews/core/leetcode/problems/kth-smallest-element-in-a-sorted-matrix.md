---
slug: kth-smallest-element-in-a-sorted-matrix
---
## Q
**LC 378 有序矩阵中第 K 小的元素**｜Medium

`n × n` 矩阵每行每列都升序，求排序后第 `k` 小的元素（重复值各算一个），内存要优于 `O(n²)`。

## A
**一句话。** 第 `k` 小 = 最小的 `x` 使 `count_le(x) >= k`：二分答案求最小，`count_le` 用阶梯走法 `O(n)` 数出 `<= x` 的个数，开区间 `(最小值 - 1, 最大值)`。

```python
def kth_smallest(matrix, k):
    n = len(matrix)

    def count_le(x):           # 阶梯走法数 <= x 的个数
        i, j, cnt = n - 1, 0, 0    # 左下角出发
        while i >= 0 and j < n:
            if matrix[i][j] <= x:
                cnt += i + 1   # 这一列到第 i 行都 <= x
                j += 1
            else:
                i -= 1
        return cnt

    left, right = matrix[0][0] - 1, matrix[-1][-1]
    while left + 1 < right:    # 最小的 x 使计数 >= k
        mid = (left + right) // 2
        if count_le(mid) >= k:
            right = mid
        else:
            left = mid
    return right
```

**复杂度。** 时间 `O(n log(max-min))`，空间 `O(1)`。

**易错点。**
- 去重后再数：示例一去重后第 `8` 小是 `15`，应为 `13`。
- 判定写成 `count_le(mid) > k`：`[[1,2],[1,3]]`、`k = 2` 得 `2`，应为 `1`。
- `left` 写成 `matrix[0][0]`：`[[1,2],[1,3]]`、`k = 1` 得 `2`，应为 `1`，最小值本身取不到。

**追问。**
- 为什么返回的 `right` 一定在矩阵里？：满足条件的最小值必须恰好等于某个元素，否则 `lo` 还能再减小。
- 还有别的解法吗？：堆做 `n` 路归并，`O(k log n)`，`k` 小时更快。
- 还有别的写法吗？：逐行数，列边界只左移（`for row in matrix` 加 `while row[col] > x`），同样 `O(n)`，不用画阶梯。

**同模式。** LC 668 乘法表中第 k 小的数、LC 719 找出第 K 小的数对距离、LC 786 第 K 个最小的素数分数、LC 373 查找和最小的 K 对数字
