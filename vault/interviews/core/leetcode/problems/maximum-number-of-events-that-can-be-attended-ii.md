---
slug: maximum-number-of-events-that-can-be-attended-ii
---
## Q
**LC 1751 最多可以参加的会议数目 II**｜Hard

`events[i] = [开始日, 结束日, 价值]`，每场会议必须全程参加，两场会议的日期区间不能有重叠（结束日当天不能再开始另一场），至多参加 `k` 场。求能得到的最大价值总和。

## A
**一句话。** 按结束日排序的不相交区间 DP，多一维场数：`dfs(i, j)` 是前 `i` 场里至多参加 `j` 场的最大价值，取「不参加第 `i` 场」与「参加，接在结束日早于它开始日的前缀后，少一场」的较大值，用二分找前缀。

**① 记忆化搜索。**

```python
def max_value(events, k):
    jobs = sorted(events, key=lambda x: x[1])   # 按结束日排
    ends = [e for _, e, _ in jobs]
    @cache
    def dfs(i, j):               # 前 i 场里至多参加 j 场的最大价值
        if i == 0 or j == 0:
            return 0
        s, e, p = jobs[i - 1]
        t = bisect_left(ends, s, 0, i - 1)  # 结束日 < s 的有 t 场
        return max(dfs(i - 1, j), dfs(t, j - 1) + p)   # 不参加 / 参加（前 t 场里再选 j-1 场）
    return dfs(len(jobs), k)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行、第 0 列全是 `0`，`i` 从小到大填。

```python
def max_value(events, k):
    jobs = sorted(events, key=lambda x: x[1])
    ends = [e for _, e, _ in jobs]
    n = len(jobs)
    f = [[0] * (k + 1) for _ in range(n + 1)]   # 出口 dfs(0, j) = dfs(i, 0) = 0
    for i, (s, e, p) in enumerate(jobs, 1):
        t = bisect_left(ends, s, 0, i - 1)      # 结束日 < s 的有 t 场
        for j in range(1, k + 1):
            f[i][j] = max(f[i - 1][j], f[t][j - 1] + p)   # 不参加 / 参加
    return f[n][k]
```

**复杂度。** 时间 `O(n log n + nk)`；空间 ① ② `O(nk)`。

**易错点。**
- 二分用 `bisect_right`：结束日当天不能开始新会议，要找结束日严格小于 `s` 的，用 `bisect_left`；`([[1,2,5],[2,3,6]], 2)` 得 `11`，应为 `6`。
- ② 里 `j` 从 `0` 开始：`f[t][-1]` 读到最后一列，`([[1,1,5],[3,3,6]], 1)` 得 `11`，应为 `6`。
- 按开始日排序：不冲突的不再是前缀，`f[t]` 失效。
- ① 直接调 `dfs(len(jobs), k)`，会议很多时递归深度到 `n`：`n = 5000` 个互不相交的会议抛 `RecursionError`，提交用 ②。

**追问。**
- 不限制 `k` 时？：就是带权区间调度（LC 1235），去掉一维 `k`。
- 为什么 `dfs(t, j - 1)` 而不是 `dfs(i - 1, j - 1)`？：前 `t` 场才与第 `i` 场不冲突，`t` 之后到 `i - 1` 的会议可能和它重叠。

**同模式。** LC 1235 规划兼职工作、LC 2008 出租车的最大盈利、LC 1353 最多可以参加的会议数目
