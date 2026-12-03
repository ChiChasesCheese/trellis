---
slug: sort-an-array
---
## Q
**LC 912 排序数组**｜Medium

不使用内置排序函数，把整数数组升序排列，时间 `O(n log n)`，空间尽量小。

## A
**一句话。** 三路划分的快速排序：随机选主元 `p`，分成小于、等于、大于三堆，两侧各自递归，中间一堆已就位。

```python
def sort_array(nums):
    if len(nums) <= 1:
        return nums
    p = random.choice(nums)      # 随机主元，防有序输入退化
    lo = [x for x in nums if x < p]
    eq = [x for x in nums if x == p]   # 等于主元的已就位
    hi = [x for x in nums if x > p]
    return sort_array(lo) + eq + sort_array(hi)
```

**复杂度。** 时间 期望 `O(n log n)`，最坏 `O(n^2)`，空间 `O(n)`。

**易错点。**
- 相等的值不单独成堆（`lo` 取 `x <= p`）：`[1,1]` 里 `lo` 永远是自己，无限递归，抛 `RecursionError`。
- 丢掉 `eq`：`[1,1]` 返回 `[]`，应为 `[1,1]`。
- 主元固定取第一个：已排序的 `10^4` 个数每轮只砍一个，递归深度 `10^4`，抛 `RecursionError`。

**追问。**
- 需要稳定排序？：用归并排序，额外空间 `O(n)`。
- 还有别的写法吗？：堆排序，原地建大根堆，再反复把堆顶换到末尾并下沉修复，最坏 `O(n log n)`、空间 `O(1)`，但下沉的下标和边界很容易写错，常数也比快排大。

**同模式。** LC 215 数组中的第 K 个最大元素、LC 75 颜色分类、LC 148 排序链表、LC 315 计算右侧小于当前元素的个数
