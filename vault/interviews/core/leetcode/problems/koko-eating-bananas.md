---
slug: koko-eating-bananas
---
## Q
**LC 875 爱吃香蕉的珂珂**｜Medium

`piles[i]` 是第 `i` 堆香蕉数，每小时选一堆吃 `k` 根（不足就吃完）。求 `h` 小时内吃完的最小整数速度 `k`。

## A
**一句话。** 二分答案求最小：`check(v)` = 速度 `v` 的耗时 `<= h`，随 `v` 单调（假…假真…真），在开区间 `(0, max(piles))` 上找第一个真。

```python
def min_eating_speed(piles, h):
    def check(v):           # 速度 v 能否在 h 小时内吃完
        return sum((p + v - 1) // v for p in piles) <= h   # (p + v - 1) // v = ceil(p / v)

    # 不变量：check(left) 为假，check(right) 为真
    left, right = 0, max(piles)   # 速度 0 当假，不会被调用；max 时每堆 1 小时，必可行
    while left + 1 < right:
        mid = (left + right) // 2
        if check(mid):
            right = mid     # 够快
        else:
            left = mid      # 太慢
    return right            # 最小的可行速度
```

**复杂度。** 时间 `O(n log M)`，空间 `O(1)`。

**易错点。**
- 耗时向下取整：`[3,6,7,11]`、`h=8` 得 `3`，应为 `4`，不足 `k` 根也占一小时，要向上取整。
- `left` 写成 `1`：速度 `1` 永远没被检查，`[3]`、`h=3` 得 `2`，应为 `1`。
- 判定写成 `hours < h`：恰好用满 `h` 小时的速度被排除，答案偏大。

**追问。**
- 每小时能吃多堆、只受总量限制？：退化成 `ceil(sum(piles) / h)`，不需要二分。
- 还有别的写法吗？：左闭右开 `[lo, hi)`、`lo = mid + 1` / `hi = mid`，同样 `O(n log M)`，加一减一要自己管。

**同模式。** LC 1011 在 D 天内送达包裹的能力、LC 410 分割数组的最大值、LC 1482 制作 m 束花所需的最少天数、LC 2187 完成旅途的最少时间
