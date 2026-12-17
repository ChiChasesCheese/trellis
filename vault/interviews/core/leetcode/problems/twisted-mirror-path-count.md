---
slug: twisted-mirror-path-count
---
## Q
**LC 3665 统计镜子反射路径数目**｜Medium

`m x n` 网格里 `1` 是镜子。机器人从 `(0,0)` 只能右或下走到 `(m-1,n-1)`；向右进入镜子被转向下、向下进入镜子被转向右，移到镜子的下方或右方格子（可连续反射，出界则无效）。求路径数，对 `10^9+7` 取模。

## A
**一句话。** 反射结果取决于进入方向：`dfs(d, i, j)` 是向 `d`（`0` 向右、`1` 向下）试图进入 `(i, j)` 的方案数；镜子把向右进入转成对下方的向下进入，向下进入转成对右方的向右进入。

**① 记忆化搜索。**

```python
def mirror_paths(grid):
    MOD = 10**9 + 7
    m, n = len(grid), len(grid[0])
    @cache
    def dfs(d, i, j):           # 向 d（0 右、1 下）试图进入 (i, j) 的方案数
        if i == 0 and j == 0:
            return 1 if d == 0 else 0     # 起点：当作向右进入
        if d == 0:              # 来自左边
            if j == 0:
                return 0
            a, b = dfs(0, i, j - 1), dfs(1, i, j - 1)
            # 左格是镜子：只有向下进它的才被转向右来到这里
            return b if grid[i][j - 1] else (a + b) % MOD
        if i == 0:              # 来自上边
            return 0
        a, b = dfs(0, i - 1, j), dfs(1, i - 1, j)
        # 上格是镜子：只有向右进它的才被转向下来到这里
        return a if grid[i - 1][j] else (a + b) % MOD
    return (dfs(0, m - 1, n - 1) + dfs(1, m - 1, n - 1)) % MOD
```

**② 递推。** `dfs(d, i, j)` 换成 `f[d][i][j]`，出口变成 `f[0][0][0] = 1`，`i`、`j` 从小到大填，读的都是左边或上边的格子。

```python
def mirror_paths(grid):
    MOD = 10**9 + 7
    m, n = len(grid), len(grid[0])
    f = [[[0] * n for _ in range(m)] for _ in range(2)]
    f[0][0][0] = 1                        # 出口 dfs(0, 0, 0) = 1
    for i in range(m):
        for j in range(n):
            if i == 0 and j == 0:
                continue
            if j:                         # 来自左边
                a, b = f[0][i][j - 1], f[1][i][j - 1]
                f[0][i][j] = b if grid[i][j - 1] else (a + b) % MOD
            if i:                         # 来自上边
                a, b = f[0][i - 1][j], f[1][i - 1][j]
                f[1][i][j] = a if grid[i - 1][j] else (a + b) % MOD
    return (f[0][-1][-1] + f[1][-1][-1]) % MOD
```

**复杂度。** 时间 `O(mn)`；空间 `O(mn)`。

**易错点。**
- 只开一张表：同一面镜子被向右和向下进入的去向不同，混在一起就错。
- 把镜子当停靠点继续走：机器人不会停在镜子上，镜子只是中转。
- ① 递归深度 `m + n`：`500 × 500` 的全 `0` 网格抛 `RecursionError`，提交时用 ②。

**追问。**
- 反射出界怎么处理？：没有对应格子，自然不被累加。

**同模式。** LC 62 不同路径、LC 63 不同路径 II、LC 1301 最大得分的路径数目、LC 576 出界的路径数
