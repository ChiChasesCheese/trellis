---
slug: painting-the-walls
---
## Q
**LC 2742 给墙壁刷油漆**｜Hard

`cost[i]`、`time[i]` 是第 `i` 面墙由付费油漆匠粉刷的费用和时间。另有一个免费油漆匠，粉刷任意一面墙需要 `1` 单位时间，但只有付费油漆匠在工作时才能工作。求粉刷所有墙的最小费用。

## A
**一句话。** 付费匠刷第 `i` 面墙时，免费匠能同时刷 `time[i]` 面；所以选一个付费集合，要求 `Σ(time[i] + 1) >= n`，最小化总费用，是 0-1 背包：`dfs(i, j)` 是前 `i` 面墙里选付费的、至少刷完 `j` 面墙的最小费用。

**① 记忆化搜索。**

```python
def paint_walls(cost, time):
    n = len(cost)
    @cache
    def dfs(i, j):               # 前 i 面墙里选付费的，至少刷完 j 面墙的最小费用
        if j <= 0:
            return 0             # 已经刷够了
        if i == 0:
            return inf           # 没得选，还差 j 面
        c, t = cost[i - 1], time[i - 1]
        return min(dfs(i - 1, j),                 # 不付费请第 i 面的匠人
                   dfs(i - 1, j - t - 1) + c)     # 付费：自己刷 1 面，免费匠刷 t 面
    return dfs(n, n)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 列全 `0`、第 0 行其余为 `inf`；`j - t - 1` 小于 `0` 时夹到 `0`。

```python
def paint_walls(cost, time):
    n = len(cost)
    f = [[0] + [inf] * n for _ in range(n + 1)]   # 出口：j = 0 为 0，i = 0 其余为 inf
    for i, (c, t) in enumerate(zip(cost, time), 1):
        for j in range(1, n + 1):
            f[i][j] = min(f[i - 1][j],
                          f[i - 1][max(j - t - 1, 0)] + c)
    return f[n][n]
```

**③ 空间优化。** 压成一行，`j` 倒序：算 `f[j]` 时 `f[j - t - 1]` 还没被本行改过，仍是上一行的值。

```python
def paint_walls(cost, time):
    n = len(cost)
    f = [0] + [inf] * n          # f[j]：至少刷完 j 面墙的最小费用
    for c, t in zip(cost, time):
        for j in range(n, 0, -1):  # 倒序，每面墙只选一次
            f[j] = min(f[j], f[max(j - t - 1, 0)] + c)
    return f[n]
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 把 `time` 当作"刷的墙数"：付费匠自己刷 `1` 面，免费匠刷 `time[i]` 面，共 `time[i] + 1` 面。
- 下标 `j - t - 1` 不夹到 `0`：用 `max(…, 0)`，刷多了也算完成；② 里负下标会绕到表尾，`cost=[1,1]`、`time=[2,3]` 得 `inf`，应为 `1`。
- ③ 里 `j` 正序：同一面墙会被选多次，`cost=[3,1,4]`、`time=[1,1,3]` 得 `2`，应为 `4`。

**追问。**
- 为什么条件是 `Σ(time + 1) >= n`？：付费匠总工作时间 `Σ time`，免费匠在这段时间内最多刷 `Σ time` 面，付费匠自己刷选中的几面，合起来要覆盖全部 `n` 面。

**同模式。** LC 416 分割等和子集、LC 322 零钱兑换、LC 1049 最后一块石头的重量 II
