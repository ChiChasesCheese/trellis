---
slug: minimum-difficulty-of-a-job-schedule
---
## Q
**LC 1335 工作计划的最低难度**｜Hard

工作按顺序做，把它们切成恰好 `d` 天（每天至少一项、连续），一天的难度是当天最大值。求总难度最小值，做不到返回 `-1`。

## A
**一句话。** 约束段数的划分：`dfs(i, j)` 是前 `j` 项恰好分成 `i` 天的最小难度，枚举最后一天的左端点 `L`，转移自 `dfs(i-1, L)` 加上这天的最大值。

**① 记忆化搜索。**

```python
def min_difficulty(jobs, d):
    n = len(jobs)
    if n < d:
        return -1

    @cache
    def dfs(i, j):               # 前 j 项分成 i 天的最小难度
        if i == 1:
            return max(jobs[:j])     # 只有一天：整个前缀
        res, mx = inf, 0
        for L in range(j - 1, i - 2, -1):  # 最后一天是 jobs[L:j]
            mx = max(mx, jobs[L])    # 倒着枚举，边走边维护最大值
            res = min(res, dfs(i - 1, L) + mx)
        return res

    return dfs(d, n)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 1 行，`i` 从小到大填。

```python
def min_difficulty(jobs, d):
    n = len(jobs)
    if n < d:
        return -1
    f = [[inf] * (n + 1) for _ in range(d + 1)]
    for j in range(1, n + 1):
        f[1][j] = max(jobs[:j])      # 出口 dfs(1, j)：只有一天
    for i in range(2, d + 1):
        for j in range(i, n + 1):    # 前 j 项至少要有 i 项
            mx = 0
            for L in range(j - 1, i - 2, -1):  # 最后一天是 jobs[L:j]
                mx = max(mx, jobs[L])
                f[i][j] = min(f[i][j], f[i - 1][L] + mx)
    return f[d][n]
```

**③ 空间优化。** `f[i][j]` 只读上一行 `f[i - 1][L]`，`L < j`：压成一行，`j` 倒序，读到的 `f[L]` 还没被本行改过。

```python
def min_difficulty(jobs, d):
    n = len(jobs)
    if n < d:
        return -1
    f = [inf] + [max(jobs[:j]) for j in range(1, n + 1)]   # 第 1 行
    for i in range(2, d + 1):
        for j in range(n, i - 1, -1):    # 倒序：f[L] 仍是上一行
            f[j] = inf
            mx = 0
            for L in range(j - 1, i - 2, -1):
                mx = max(mx, jobs[L])
                f[j] = min(f[j], f[L] + mx)
    return f[n]
```

**复杂度。** 时间 `O(dn²)`；空间 ① ② `O(dn)`，③ `O(n)`。

**易错点。**
- 忘了 `n < d` 返回 `-1`：循环为空，会返回 `inf`。
- 当天难度只取 `jobs[L]` 而非维护 `mx`：`[1,2,3,4,5,6]`, `d=2` 得 `3`，应为 `7`。
- `i == 1` 漏判：第一天必须从下标 `0` 开始，`dfs(1, 3)` 不能再枚举 `L`。
- ① 漏了 `@cache`：同一个 `dfs(i, j)` 被反复算，`30` 项分 `10` 天要调用 `14307150` 次。
- ③ 里 `j` 正序：`f[L]` 已是本行的新值，`[6,5,4,3,2,1]`、`d = 3` 得 `15`，应为 `9`。

**追问。**
- 怎么输出切分方案？：记下每个状态取最小时的 `L`，从 `dfs(d, n)` 倒推。

**同模式。** LC 410 分割数组的最大值、LC 813 最大平均值和的分组、LC 1043 分隔数组以得到最大和、LC 1478 安排邮筒
