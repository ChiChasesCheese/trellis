---
slug: maximum-value-at-a-given-index-in-a-bounded-array
---
## Q
**LC 1802 有界数组中指定下标处的最大值**｜Medium

构造长度 `n` 的正整数数组，相邻元素之差不超过 `1`，总和不超过 `maxSum`。使 `nums[index]` 最大，返回这个最大值。

## A
**一句话。** 二分答案求最大：`check(x)` = 峰值为 `x` 时最小总和 `<= maxSum`（两侧逐格降 `1`、降到 `1` 后补 `1`），虚拟数组是真…真假…假，在开区间 `(1, maxSum + 1)` 上找最后一个真，返回 `left`。

```python
def max_value(n, index, max_sum):
    def side(x, cnt):            # 一侧 cnt 个数，递减到 1
        if x - 1 >= cnt:                # 够递减：x-1, x-2, ..., x-cnt，等差求和
            return (x - 1 + x - cnt) * cnt // 2
        return x * (x - 1) // 2 + cnt - (x - 1)   # 触底补 1

    def check(x):                # 峰值 x 时总和是否 <= max_sum
        total = x + side(x, index) + side(x, n - 1 - index)
        return total <= max_sum

    left, right = 1, max_sum + 1  # left 真，right 假
    while left + 1 < right:
        mid = (left + right) // 2
        if check(mid):
            left = mid           # 真时更新 left，返回 left
        else:
            right = mid
    return left
```

**复杂度。** 时间 `O(log maxSum)`，空间 `O(1)`。

**易错点。**
- 返回了 `right`：`n = 4`、`index = 2`、`max_sum = 6` 应得 `2`，返回 `right` 会得到 `3`。
- 触底时漏掉剩下的 `1`：`n = 3`、`index = 0`、`max_sum = 3` 应得 `1`，漏了会得到 `2`。
- `right` 取 `max_sum`：`n = 1`、`max_sum = 10` 应得 `10`，会得到 `9`。
- `check` 里漏了峰值本身：`n = 3`、`index = 1`、`max_sum = 3` 应得 `1`，漏了会得到 `2`。

**追问。**
- 相邻差上限改成 `d`？：每格最多降 `d`，等差数列公差换成 `d`。
- 还有别的写法吗？：左闭右闭 `[lo, hi]`，`mid` 上取整配 `lo = mid` / `hi = mid - 1`，同样 `O(log maxSum)`，`mid` 忘了上取整就死循环。

**同模式。** LC 875 爱吃香蕉的珂珂、LC 1011 在 D 天内送达包裹的能力、LC 69 x 的平方根、LC 2517 礼盒的最大甜蜜度
