---
slug: minimum-cost-to-merge-stones
---
## Q
**LC 1000 合并石头的最低成本**｜Hard

有 `n` 堆石头排成一排，每次只能把**连续的 `k` 堆**合并成一堆，代价是这 `k` 堆的石头总数。求把所有石头合并成一堆的最小总代价，做不到返回 `-1`。

## A
**一句话。** 区间 DP：`dfs(i, j, p)` 表示把 `[i, j]` 合并成 `p` 堆的最小代价，`p = 1` 时先合成 `k` 堆再加区间和。

**图解。** 合成 `p` 堆时，分出最左一堆（长度 `≡ 1 (mod k-1)` 的前缀），剩下的合成 `p-1` 堆；合成 1 堆则是「先合成 `k` 堆，再合并，付区间和」。

```mermaid
flowchart TB
    a["合成 1 堆 (i,j)"] -->|"先合成 k 堆"| b["合成 k 堆"]
    b -->|"加区间和"| c["付 s[j+1]-s[i]"]
    d["合成 p 堆 (i,j)"] -->|"枚举 m"| e["左 [i,m] 1 堆"]
    d --> f["右 [m+1,j] p-1 堆"]
```

**① 记忆化搜索。**

```python
def merge_stones(stones, k):
    n = len(stones)
    if (n - 1) % (k - 1):         # 每次少 k-1 堆，不整除就不可能
        return -1
    s = list(accumulate(stones, initial=0))
    @cache
    def dfs(i, j, p):             # [i, j] 合成 p 堆的最小代价
        if p == 1:
            if i == j:
                return 0          # 本来就是一堆
            return dfs(i, j, k) + s[j + 1] - s[i]   # 先合成 k 堆，再合并
        # 枚举左边合成 1 堆的右端 m，剩下合成 p - 1 堆
        return min(dfs(i, m, 1) + dfs(m + 1, j, p - 1)
                   for m in range(i, j, k - 1))
    return dfs(0, n - 1, 1)
```

**② 递推。** `dfs(i, j, p)` 换成 `f[i][j][p]`，出口 `f[i][i][1] = 0`；`i` 从大到小、`j` 从小到大，同一格里先填 `p = 2..k`，再用 `f[i][j][k]` 填 `p = 1`。

```python
def merge_stones(stones, k):
    n = len(stones)
    if (n - 1) % (k - 1):
        return -1
    s = list(accumulate(stones, initial=0))
    f = [[[inf] * (k + 1) for _ in range(n)] for _ in range(n)]
    for i in range(n - 1, -1, -1):
        f[i][i][1] = 0                 # 出口：本来就是一堆
        for j in range(i + 1, n):
            for p in range(2, k + 1):
                f[i][j][p] = min(f[i][m][1] + f[m + 1][j][p - 1]
                                 for m in range(i, j, k - 1))
            f[i][j][1] = f[i][j][k] + s[j + 1] - s[i]
    return f[0][n - 1][1]
```

**复杂度。** 时间 `O(n³)`；空间 ① ② `O(n²k)`，没有 ③（要读整张表）。

**易错点。**
- 漏判可行性：每次合并总堆数减 `k-1`，`(n-1) % (k-1) != 0` 时无解，直接返回 `-1`。
- 枚举分割点步长写成 `1`：左边合成 1 堆的长度必须是 `1 mod (k-1)`，步长是 `k-1`，否则会枚举到无解的区间：`[3,5,1,2,6]`、`k = 3` 在 ① 里报 `ValueError: min() iterable argument is empty`。
- `p == 1` 时区间和重复加：只有把 `k` 堆再合成 `1` 堆这一步付区间和，合成多堆时不付。

**追问。**
- 为什么合成 `1` 堆要经过 `k` 堆？：最后一次合并正好用到 `k` 堆，这一步才付一次区间和。
- 能不能做到 `O(n³/k)`？：分割点步长是 `k-1`，枚举量约为 `n/(k-1)`。

**同模式。** LC 312 戳气球、LC 1547 切棍子的最小成本、LC 1130 叶值的最小代价生成树
