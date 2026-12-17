---
slug: maximum-profit-in-job-scheduling
---
## Q
**LC 1235 规划兼职工作**｜Hard

每份工作有开始、结束时间和报酬，时间重叠的不能同时做（首尾相接可以），求最大总报酬。

## A
**一句话。** 按结束时间排序做 DP：`dfs(i)` 是前 `i` 份的最大报酬，二分找到最后一份能接在前面的工作，取「不做 `dfs(i - 1)` / 做 `dfs(k) + p`」的较大值。

**① 记忆化搜索。**

```python
def job_scheduling(start_time, end_time, profit):
    jobs = sorted(zip(end_time, start_time, profit))   # 按结束时间排
    ends = [e for e, _, _ in jobs]
    @cache
    def dfs(i):                  # 前 i 份的最大报酬
        if i == 0:
            return 0
        e, s, p = jobs[i - 1]
        k = bisect_right(ends, s, 0, i - 1)  # 结束时间 <= s 的恰好是前 k 份
        return max(dfs(i - 1), dfs(k) + p)   # 不做 / 做
    return dfs(len(jobs))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0] = 0`，`i` 从小到大填。

```python
def job_scheduling(start_time, end_time, profit):
    jobs = sorted(zip(end_time, start_time, profit))
    ends = [e for e, _, _ in jobs]
    f = [0] * (len(jobs) + 1)    # 出口 dfs(0) = 0
    for i, (e, s, p) in enumerate(jobs, 1):
        k = bisect_right(ends, s, 0, i - 1)  # 结束时间 <= s 的恰好是前 k 份
        f[i] = max(f[i - 1], f[k] + p)       # 不做 / 做
    return f[-1]
```

**复杂度。** 时间 `O(n log n)`；空间 ① ② `O(n)`。

**易错点。**
- 用 `bisect_left`：结束时间等于开始时间也兼容，要算进前缀。`[1,3]` 接 `[3,6]`，报酬 `50`、`70`，得 `70`，应为 `120`。
- 按开始时间排序：可接的工作不再是前缀，`f[k]` 失效。
- `f[i]` 不和 `f[i - 1]` 取最大：不做这份可能更优，`f` 要单调不减；`start_time=[1,1]`、`end_time=[2,3]`、`profit=[5,1]` 得 `1`，应为 `5`。
- ① 直接调 `dfs(len(jobs))`，工作很多时递归深度到 `n`：5000 份连续工作抛 `RecursionError`，提交用 ②。

**追问。**
- 不想二分怎么办？：按开始时间排序，小顶堆存「已开始未结束」的 `(结束时间, 报酬)`，新工作先弹出已结束的更新 `best`，再压入。
- 最多做 `k` 份（LC 1751）？：状态加一维 `f[i][j]`。

**同模式。** LC 1751 最多可以参加的会议数目 II、LC 2008 出租车的最大盈利、LC 435 无重叠区间、LC 646 最长数对链
