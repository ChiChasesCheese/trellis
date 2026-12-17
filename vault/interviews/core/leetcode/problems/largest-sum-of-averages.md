---
slug: largest-sum-of-averages
---
## Q
**LC 813 最大平均值和的分组**｜Medium

把正整数数组 `nums` 分成至多 `k` 个相邻的非空子数组，分数是每组平均值之和。求最大分数。

## A
**一句话。** `dfs(j, i)` 表示前 `i` 个数分成 `j` 组的最大分数，枚举最后一组的起点 `m`，用前缀和 `O(1)` 算最后一组的平均值。

**① 记忆化搜索。**

```python
def largest_sum_of_averages(nums, k):
    pre = list(accumulate(nums, initial=0))

    @cache
    def dfs(j, i):               # 前 i 个数分成 j 组的最大分数
        if j == 1:
            return pre[i] / i    # 只有一组：整个前缀的平均值
        return max(dfs(j - 1, m) + (pre[i] - pre[m]) / (i - m)
                   for m in range(j - 1, i))     # 最后一组是 nums[m:i]

    return dfs(k, len(nums))
```

**② 递推。** `dfs(j, i)` 换成 `f[j][i]`，出口变成第 1 行，`j` 从小到大填。

```python
def largest_sum_of_averages(nums, k):
    n = len(nums)
    pre = list(accumulate(nums, initial=0))
    f = [[0.0] * (n + 1) for _ in range(k + 1)]
    for i in range(1, n + 1):
        f[1][i] = pre[i] / i     # 出口 dfs(1, i)：只有一组
    for j in range(2, k + 1):
        for i in range(j, n + 1):            # 前 i 个至少要有 j 个
            f[j][i] = max(
                f[j - 1][m] + (pre[i] - pre[m]) / (i - m)
                for m in range(j - 1, i))    # 最后一组是 nums[m:i]
    return f[k][n]
```

**③ 空间优化。** `f[j][i]` 只读上一行 `f[j - 1][m]`，`m < i`：压成一行，`i` 倒序，读到的 `f[m]` 还没被本行改过。

```python
def largest_sum_of_averages(nums, k):
    n = len(nums)
    pre = list(accumulate(nums, initial=0))
    f = [0.0] + [pre[i] / i for i in range(1, n + 1)]    # 第 1 行
    for j in range(2, k + 1):
        for i in range(n, j - 1, -1):        # 倒序：f[m] 仍是上一行
            f[i] = max(f[m] + (pre[i] - pre[m]) / (i - m)
                       for m in range(j - 1, i))
    return f[n]
```

**复杂度。** 时间 `O(k n^2)`；空间 ① ② `O(k n)`，③ `O(n)`。

**易错点。**
- 以为组数越少越好：数全为正，把一组拆成两组平均值之和不会变小，所以恰好分成 `k` 组（`k ≤ n`）就是最优。
- `m` 的范围写错：前 `j - 1` 组至少需要 `j - 1` 个数，所以 `m` 从 `j - 1` 起，到 `i - 1` 止。
- 平均值用整除：`[1,2]`、`k = 1` 得 `1`，应为 `1.5`，要用真除法。
- ③ 里 `i` 正序：`f[m]` 已是本行的新值，`[9,1,2,3,9]`、`k = 3` 得 `24.0`，应为 `20.0`。

**追问。**
- 为什么拆开不会变小？：设一组拆成两段，平均值分别 `a`、`b`，合并后的平均是它们的加权平均，不超过 `a + b`（均为正）。
- 能优化到 `O(kn)` 吗？：这类带平均数的转移不满足简单的单调队列结构，一般不优化。

**同模式。** LC 410 分割数组的最大值、LC 1105 填充书架、LC 1235 规划兼职工作、LC 1478 安排邮筒
