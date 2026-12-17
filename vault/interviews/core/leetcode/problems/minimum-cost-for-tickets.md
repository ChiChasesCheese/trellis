---
slug: minimum-cost-for-tickets
---
## Q
**LC 983 最低票价**｜Medium

有 1 天、7 天、30 天三种票价 `costs`，给出严格递增的出行日 `days`，求覆盖所有出行日的最低花费。

## A
**一句话。** 按日期线性 DP：`dfs(d)` 是覆盖前 `d` 天出行日的最小花费；出行日从三种票各回退 1、7、30 天取最小，非出行日直接是 `dfs(d - 1)`。

**① 记忆化搜索。**

```python
def min_cost_tickets(days, costs):
    travel = set(days)
    @cache
    def dfs(d):                  # 覆盖前 d 天出行日的最小花费
        if d == 0:
            return 0
        if d not in travel:
            return dfs(d - 1)    # 不出行，不用买票
        # 最后一张票覆盖 1 / 7 / 30 天：盖住 d-k+1..d，之前的是 dfs(d-k)
        return min(dfs(max(0, d - k)) + c
                   for k, c in zip((1, 7, 30), costs))
    return dfs(days[-1])
```

**② 递推。** `dfs(d)` 换成 `f[d]`，出口变成 `f[0] = 0`，`d` 从小到大填。

```python
def min_cost_tickets(days, costs):
    travel = set(days)
    last = days[-1]
    f = [0] * (last + 1)         # 出口 dfs(0) = 0
    for d in range(1, last + 1):
        if d not in travel:
            f[d] = f[d - 1]      # 不出行，不用买票
        else:                    # 最后一张票覆盖 1 / 7 / 30 天
            f[d] = min(f[max(0, d - k)] + c
                       for k, c in zip((1, 7, 30), costs))
    return f[last]
```

**复杂度。** 时间 `O(max(days))`，空间 `O(max(days))`。

**易错点。**
- 回退下标不夹到 `0`：② 里 `d < 30` 时 `f[d - 30]` 是负下标，Python 不报错，静默取到数组尾部；`days = [1, 28]`、`costs = [5, 7, 8]` 得 `10`，应为 `8`（数组再短就是 `IndexError`）。① 则一路 `dfs(-1)`、`dfs(-2)`… 抛 `RecursionError`。
- 非出行日也做三选一：白付票价，应直接继承 `f[d-1]`。
- 7 日票覆盖 `d..d+7`：其实是 7 个自然日 `d..d+6`。

**追问。**
- 日期范围到 `10^9` 怎么办？：只对出行日做 DP，用 `bisect` 找回退位置，`O(n log n)`。
- 要输出买票方案？：记录每步选了哪种票，从末尾倒推。

**同模式。** LC 70 爬楼梯、LC 322 零钱兑换、LC 746 使用最小花费爬楼梯
