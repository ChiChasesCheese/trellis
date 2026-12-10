---
slug: maximum-earnings-from-taxi
---
## Q
**LC 2008 出租车的最大盈利**｜Medium

出租车从地点 1 开到 `n`，只能向前。订单 `[start, end, tip]` 盈利 `end - start + tip`，同一时刻最多载一单，可在同一地点下客后马上接客。求最大盈利。

## A
**一句话。** 不相交区间 DP：订单按终点排序，`f[i+1]` 是前 `i+1` 单的最大盈利，要么不接第 `i` 单（`f[i]`），要么接它，接在终点 `<= start` 的那个前缀后（`f[k] + 盈利`），用二分找 `k`；首尾相接允许，所以用 `bisect_right`。

```python
def max_taxi_earnings(n, rides):
    # 订单 (终点, 起点, 盈利)，按终点排
    jobs = sorted((e, s, e - s + t) for s, e, t in rides)   # 盈利 = 路程 e-s + 小费 t
    ends = [e for e, _, _ in jobs]
    f = [0] * (len(jobs) + 1)      # f[i]：前 i 单最优
    for i, (e, s, p) in enumerate(jobs):
        k = bisect_right(ends, s, 0, i)  # 终点 <= s 有 k 单
        f[i + 1] = max(f[i], f[k] + p)   # 不接 / 接
    return f[-1]
```

**复杂度。** 时间 `O(r log r)`，空间 `O(r)`（`r` 为订单数）。

**易错点。**
- 用 `bisect_left`：同一地点下客后马上接客合法，`rides = [[1,3,0],[3,5,0]]` 应得 `4`，会得 `2`。
- 订单按起点排序：可接的订单不再是前缀，`f[k]` 失效。
- 盈利漏了距离：每单赚 `end - start + tip`，不只是小费。

**追问。**
- 还有别的写法吗？：地点数 `n` 不大时按地点做线性 DP，`f[i]` 是开到 `i` 的最大盈利，`O(n + r)`；`n` 到 `10^9` 就必须用本写法（同 LC 1235）。
- 最多接 `k` 单？：加一维单数，`f[i][j]`，同 LC 1751。

**同模式。** LC 435 无重叠区间、LC 1235 规划兼职工作、LC 1751 最多可以参加的会议数目 II、LC 2054 两个最好的不重叠活动
