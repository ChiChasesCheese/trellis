---
slug: sqrtx
---
## Q
**LC 69 x 的平方根**｜Easy

求非负整数 `x` 的平方根，向下取整，不能用 `pow` 或 `**0.5`。

## A
**一句话。** `m*m > x` 是蓝、其余是红，开区间 `(-1, x+1)` 上找第一个蓝（`x+1` 的平方一定 `> x`），答案是它减一，即最大的 `m` 使 `m*m <= x`。

```python
def my_sqrt(x):
    # 开区间 (left, right)：蓝 = mid * mid > x
    left, right = -1, x + 1        # x + 1 必蓝
    while left + 1 < right:
        mid = (left + right) // 2
        if mid * mid > x:
            right = mid            # mid 是蓝
        else:
            left = mid             # mid 是红
    return right - 1               # 最后一个红
```

**复杂度。** 时间 `O(log x)`，空间 `O(1)`。

**易错点。**
- `right` 写成 `x`：`x = 1` 时 `right = 1`，没有蓝可找，返回 `0`，应为 `1`，要给 `x + 1`。
- 蓝写成 `mid*mid >= x`：`x=4` 得 `1`，应为 `2`。
- 忘了减一：返回 `right`，`x = 8` 得 `3`，应为 `2`。
- 其他语言 `mid*mid` 溢出 32 位：改写成 `mid <= x // mid` 或用 64 位。

**追问。**
- 牛顿迭代怎么写？：`r = x` 起，`r = (r + x // r) // 2` 直到 `r*r <= x`，约 19 轮收敛。
- 判断完全平方数（LC 367）？：同样二分，最后检查 `(right-1)**2 == x`。
- 还有别的写法吗？：闭区间 `[lo, hi]`，`mid` 上取整配 `lo = mid` / `hi = mid - 1`，同样 `O(log x)`，`mid` 忘了上取整就死循环。

**同模式。** LC 367 有效的完全平方数、LC 50 Pow(x, n)、LC 875 爱吃香蕉的珂珂、LC 1011 在 D 天内送达包裹的能力
