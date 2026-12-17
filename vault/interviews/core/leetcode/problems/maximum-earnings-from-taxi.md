---
slug: maximum-earnings-from-taxi
---
## Q
**LC 2008 出租车的最大盈利**｜Medium

出租车从地点 1 开到 `n`，只能向前。订单 `[start, end, tip]` 盈利 `end - start + tip`，同一时刻最多载一单，可在同一地点下客后马上接客。求最大盈利。

## A
**一句话。** 不相交区间 DP：订单按终点排序，`dfs(i)` 是前 `i` 单的最大盈利，要么不接第 `i` 单（`dfs(i - 1)`），要么接它，接在终点 `<= start` 的那个前缀后（`dfs(k) + 盈利`），用二分找 `k`；首尾相接允许，所以用 `bisect_right`。

**① 记忆化搜索。**

```python
def max_taxi_earnings(n, rides):
    # 订单 (终点, 起点, 盈利)，按终点排
    jobs = sorted((e, s, e - s + t) for s, e, t in rides)   # 盈利 = 路程 e-s + 小费 t
    ends = [e for e, _, _ in jobs]
    @cache
    def dfs(i):                  # 前 i 单的最大盈利
        if i == 0:
            return 0
        e, s, p = jobs[i - 1]
        k = bisect_right(ends, s, 0, i - 1)  # 终点 <= s 有 k 单
        return max(dfs(i - 1), dfs(k) + p)   # 不接 / 接
    return dfs(len(jobs))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0] = 0`，`i` 从小到大填。

```python
def max_taxi_earnings(n, rides):
    jobs = sorted((e, s, e - s + t) for s, e, t in rides)
    ends = [e for e, _, _ in jobs]
    f = [0] * (len(jobs) + 1)    # 出口 dfs(0) = 0
    for i, (e, s, p) in enumerate(jobs, 1):
        k = bisect_right(ends, s, 0, i - 1)  # 终点 <= s 有 k 单
        f[i] = max(f[i - 1], f[k] + p)       # 不接 / 接
    return f[-1]
```

**复杂度。** 时间 `O(r log r)`；空间 ① ② `O(r)`（`r` 为订单数）。

**易错点。**
- 用 `bisect_left`：同一地点下客后马上接客合法，`rides = [[1,3,0],[3,5,0]]` 应得 `4`，会得 `2`。
- 订单按起点排序：可接的订单不再是前缀，`f[k]` 失效。
- 盈利漏了距离：每单赚 `end - start + tip`，不只是小费；`rides = [[1,3,0],[3,5,0]]` 得 `0`，应为 `4`。
- ① 直接调 `dfs(len(jobs))`，订单很多时递归深度到 `r`：5000 单连续订单抛 `RecursionError`，提交用 ②。

**追问。**
- 还有别的写法吗？：地点数 `n` 不大时按地点做线性 DP，`f[i]` 是开到 `i` 的最大盈利，`O(n + r)`；`n` 到 `10^9` 就必须用本写法（同 LC 1235）。
- 最多接 `k` 单？：加一维单数，`f[i][j]`，同 LC 1751。

**同模式。** LC 435 无重叠区间、LC 1235 规划兼职工作、LC 1751 最多可以参加的会议数目 II、LC 2054 两个最好的不重叠活动
