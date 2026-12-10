---
slug: capacity-to-ship-packages-within-d-days
---
## Q
**LC 1011 在 D 天内送达包裹的能力**｜Medium

包裹必须按顺序装船，每天装的总重不超过载重。求能在 `days` 天内送完的最低载重。

## A
**一句话。** 二分答案求最小：`check(cap)` = 载重 `cap` 的贪心装船天数 `<= days`，随 `cap` 单调（假…假真…真），在开区间 `(max - 1, sum)` 上找第一个真。

```python
def ship_within_days(weights, days):
    def check(cap):              # 载重 cap 能否在 days 天内送完
        used, load = 1, 0
        for w in weights:
            if load + w > cap:   # 今天装不下，换一天
                used += 1
                load = 0
            load += w
        return used <= days

    # 不变量：check(left) 为假，check(right) 为真
    # 载重至少 max(weights)，所以 max - 1 一定不行；sum 一天送完，一定行
    left, right = max(weights) - 1, sum(weights)
    while left + 1 < right:
        mid = (left + right) // 2
        if check(mid):
            right = mid          # mid 可行
        else:
            left = mid
    return right                 # 最小的可行载重
```

**复杂度。** 时间 `O(n log S)`（`S` 为总重），空间 `O(1)`。

**易错点。**
- `left` 写 `0` 而不是 `max(weights) - 1`：装不下的包裹被当成新一天的开头，`[1,2,3,1,1]`、`days=4` 得 `2`，应为 `3`。
- 天数从 `0` 计：少算第一天，`[1..10]`、`days=5` 得 `11`，应为 `15`。
- 当成可调换顺序的装箱：每天只能装连续一段，贪心必须按顺序。

**追问。**
- 怎么收窄二分范围？：下界可取 `max(max(weights), ceil(sum/days))`。
- 还有别的写法吗？：左闭右开 `[lo, hi)`、`lo = mid + 1` / `hi = mid`，同样 `O(n log S)`，加一减一要自己管。
- 换成「分成 `m` 段使最大段和最小」呢？：就是 LC 410，代码不用改。

**同模式。** LC 410 分割数组的最大值、LC 875 爱吃香蕉的珂珂、LC 1482 制作 m 束花所需的最少天数、LC 2187 完成旅途的最少时间
