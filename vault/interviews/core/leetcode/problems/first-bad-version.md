---
slug: first-bad-version
---
## Q
**LC 278 第一个错误的版本**｜Easy

版本 `1..n` 里从某个版本起全是坏的。用接口 `isBadVersion(v)` 找出第一个坏版本，调用尽量少。

## A
**一句话。** 序列形如「好…好坏…坏」，坏是蓝、好是红：开区间 `(0, n)`，`n` 必蓝（一定存在坏版本），找第一个蓝。

```python
def first_bad_version(n):
    left, right = 0, n      # 开区间，版本 n 必是坏的
    while left + 1 < right:
        mid = (left + right) // 2
        if isBadVersion(mid):
            right = mid     # mid 是蓝，可能就是答案
        else:
            left = mid
    return right            # 第一个坏版本
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- `left` 写成 `1`：版本 `1` 不会被检查，`n=3`、第一个坏版本是 `1` 时返回 `2`。
- 循环条件写成 `left < right`：`left + 1 == right` 时 `mid == left`，`n=2`、第一个坏版本是 `1` 会反复检查版本 `0` 而死循环。
- C++ / Java 写 `(left + right) / 2`：`n` 接近 `2^31 - 1` 时溢出，要写 `left + (right - left) / 2`。

**追问。**
- 为什么是 `left + 1 < right`？：开区间里没有未染色的版本时停，`right` 就是第一个蓝。
- 一般化的二分模板？：对任意单调的「好 / 坏」判定，找第一个「坏」，同 LC 35、LC 34。
- 还有别的写法吗？：闭区间 `[lo, hi]`、`while lo < hi`、`lo = mid + 1` / `hi = mid`，同样 `O(log n)`，加一减一要自己管。

**同模式。** LC 35 搜索插入位置、LC 34 在排序数组中查找元素的第一个和最后一个位置、LC 153 寻找旋转排序数组中的最小值、LC 162 寻找峰值
