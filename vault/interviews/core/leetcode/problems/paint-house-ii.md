---
slug: paint-house-ii
---
## Q
**LC 265 粉刷房子 II**｜Hard

一排 `n` 间房子，每间用 `k` 种颜色之一粉刷，`costs[i][j]` 是把第 `i` 间刷成第 `j` 种颜色的花费。相邻两间房子的颜色不能相同。返回刷完所有房子的最小花费。

## A
**一句话。** `dfs(i, j)` 是刷完前 `i` 间且第 `i` 间刷成 `j` 的最小花费，等于 `costs[i-1][j]` 加上一间在其余颜色里取小；这个「其余里取小」只需要上一行的最小值和次小值，不必再扫一遍。

**① 记忆化搜索。**

```python
def min_cost_ii(costs):
    n, k = len(costs), len(costs[0])
    @cache
    def dfs(i, j):               # 刷完前 i 间且第 i 间刷成 j 的最小花费
        if i == 0:
            return 0             # 没有房子
        # 上一间换成别的颜色
        return costs[i - 1][j] + min(dfs(i - 1, c) for c in range(k) if c != j)
    return min(dfs(n, j) for j in range(k))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行全是 `0`，`i` 从小到大填。

```python
def min_cost_ii(costs):
    n, k = len(costs), len(costs[0])
    f = [[0] * k for _ in range(n + 1)]   # 出口 dfs(0, j) = 0
    for i, cost in enumerate(costs, 1):
        for j in range(k):
            f[i][j] = cost[j] + min(f[i - 1][c] for c in range(k) if c != j)
    return min(f[n])
```

**③ 最小、次小值优化。** 「其余颜色里取小」：`j` 不是最小值所在的颜色就取最小值，是就取次小值，每行只扫两遍。

```python
def min_cost_ii(costs):
    n, k = len(costs), len(costs[0])
    f = [[0] * k for _ in range(n + 1)]
    for i, cost in enumerate(costs, 1):
        lo = min(range(k), key=lambda c: f[i - 1][c])   # 最小值所在的颜色
        second = min(f[i - 1][c] for c in range(k) if c != lo)   # 次小值
        for j in range(k):
            f[i][j] = cost[j] + (second if j == lo else f[i - 1][lo])
    return min(f[n])
```

**复杂度。** 时间 ① ② `O(nk^2)`，③ `O(nk)`；空间 `O(nk)`。

**易错点。**
- ③ 次小值取同一个颜色：必须排除最小值所在的颜色，`[[1,2],[1,2]]` 得 `2`，应为 `3`。
- `k = 1` 且 `n > 1`：无解，题目保证 `k ≥ 2`（除非只有一间房子）。
- ① ② 对每个 `j` 都扫一遍上一行：`k` 大时超时，这就是要换成 ③ 的原因。

**追问。**
- `k = 3` 的原题？：LC 256，转移里直接对另外两个颜色取最小。
- 空间还能再省吗？：③ 只读上一行，用两行滚动，`O(k)`。

**同模式。** LC 256 粉刷房子、LC 1473 粉刷房子 III、LC 198 打家劫舍、LC 1411 给 N x 3 网格图涂色的方案数
