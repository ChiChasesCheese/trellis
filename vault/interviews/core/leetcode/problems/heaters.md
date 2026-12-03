---
slug: heaters
---
## Q
**LC 475 供暖器**｜Medium

房屋和供暖器在一条直线上，供暖器半径相同。求能覆盖所有房屋的最小半径。

## A
**一句话。** 二分答案求最小半径：`check(r)` = 每间房都落在某个供暖器的 `r` 以内（房屋、供暖器排序后双指针），随 `r` 单调，在开区间 `(-1, 最大跨度)` 上找第一个真。

```python
def find_radius(houses, heaters):
    houses, heaters = sorted(houses), sorted(heaters)
    n = len(houses)

    def check(r):                # 半径 r 能否覆盖所有房屋
        i = 0                    # 第一间还没被覆盖的房屋
        for h in heaters:
            if i < n and houses[i] < h - r:
                return False     # 它在这个供暖器左边够不着
            while i < n and houses[i] <= h + r:
                i += 1           # 被 [h - r, h + r] 覆盖
        return i == n

    # 不变量：check(left) 为假，check(right) 为真
    lo = min(houses[0], heaters[0])
    hi = max(houses[-1], heaters[-1])
    left, right = -1, hi - lo    # 跨度一定够
    while left + 1 < right:
        mid = (left + right) // 2
        if check(mid):
            right = mid
        else:
            left = mid
    return right                 # 最小的可行半径
```

**复杂度。** 时间 `O((n + m) log(n + m) + (n + m) log R)`（排序加二分，`R` 为最大跨度），空间 `O(n + m)`。

**易错点。**
- `check` 里不判 `houses[i] < h - r`：够不着的房屋被 `while` 悄悄跳过，`houses=[1,5]`、`heaters=[4]` 得 `1`，应为 `3`。
- `left` 写成 `0`：答案恰为 `0` 时被排除，`houses=[3]`、`heaters=[3,5]` 得 `1`，应为 `0`。
- `right` 只取 `max(houses)`：`houses=[1]`、`heaters=[5]` 得 `1`，应为 `4`，跨度要把供暖器也算进去。

**追问。**
- 供暖器半径各不相同呢？：每个供暖器是一个区间，改为区间覆盖问题。
- 还有别的写法吗？：不二分半径，对每间房 `bisect_left` 找左右最近的供暖器，取最近距离的最大值，`O((n + m) log m)`，更短。

**同模式。** LC 658 找到 K 个最接近的元素、LC 744 寻找比目标字母大的最小字母、LC 1011 在 D 天内送达包裹的能力
