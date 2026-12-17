---
slug: cherry-pickup
---
## Q
**LC 741 摘樱桃**｜Hard

网格 `grid` 中 `1` 是樱桃、`0` 是空格、`-1` 是荆棘。从 `(0,0)` 向下 / 右走到 `(n-1,n-1)`，再向上 / 左走回来，摘过的樱桃消失，求最多摘多少，无通路返回 `0`。

## A
**一句话。** 返程反过来看就是第二条向下 / 右的路，两人同步走：`dfs(k, r1, r2)` 是两人各走了 `k` 步、分别在第 `r1`、`r2` 行时已摘的最大值，同格樱桃只算一次。

**① 记忆化搜索。**

```python
def cherry_pickup(grid):
    n = len(grid)
    @cache
    def dfs(k, r1, r2):          # 两人各走了 k 步，到第 r1 / r2 行时已摘的最大值
        c1, c2 = k - r1, k - r2      # 行 + 列 = 步数，所以只记行
        # 出界或撞墙：此路不通
        if min(r1, r2, c1, c2) < 0 or max(r1, r2, c1, c2) >= n \
                or grid[r1][c1] < 0 or grid[r2][c2] < 0:
            return -inf
        if k == 0:
            return grid[0][0]    # 起点
        gain = grid[r1][c1]
        if r1 != r2:             # 同格只摘一次
            gain += grid[r2][c2]
        return gain + max(dfs(k - 1, r1, r2),     # 两人各自从上或从左来，共 4 种组合
                          dfs(k - 1, r1 - 1, r2),
                          dfs(k - 1, r1, r2 - 1),
                          dfs(k - 1, r1 - 1, r2 - 1))
    return max(0, dfs(2 * (n - 1), n - 1, n - 1))   # 终点不可达时是 -inf，答案取 0
```

**② 递推。** `dfs(k, r1, r2)` 换成 `f[k][r1][r2]`，出口变成第 0 层：只有 `f[0][0][0]`；`k` 从小到大填，出界或撞墙的格子保持 `-inf`。

```python
def cherry_pickup(grid):
    n = len(grid)
    f = [[[-inf] * n for _ in range(n)] for _ in range(2 * n - 1)]
    f[0][0][0] = grid[0][0]      # 出口 dfs(0, 0, 0)
    for k in range(1, 2 * n - 1):
        for r1 in range(n):
            for r2 in range(n):
                c1, c2 = k - r1, k - r2
                if max(c1, c2) >= n or min(c1, c2) < 0 \
                        or grid[r1][c1] < 0 or grid[r2][c2] < 0:
                    continue         # 此路不通
                gain = grid[r1][c1]
                if r1 != r2:
                    gain += grid[r2][c2]
                best = max(f[k - 1][x][y]
                           for x in (r1, r1 - 1) for y in (r2, r2 - 1)
                           if x >= 0 and y >= 0)
                f[k][r1][r2] = gain + best
    return max(0, f[-1][n - 1][n - 1])
```

**③ 空间优化。** 第 `k` 层只读第 `k - 1` 层，只留两层 `n × n`：算完一层，新表换成旧表。

```python
def cherry_pickup(grid):
    n = len(grid)
    f = [[-inf] * n for _ in range(n)]   # 第 k - 1 层
    f[0][0] = grid[0][0]
    for k in range(1, 2 * n - 1):
        g = [[-inf] * n for _ in range(n)]   # 第 k 层
        for r1 in range(n):
            for r2 in range(n):
                c1, c2 = k - r1, k - r2
                if max(c1, c2) >= n or min(c1, c2) < 0 \
                        or grid[r1][c1] < 0 or grid[r2][c2] < 0:
                    continue
                gain = grid[r1][c1]
                if r1 != r2:
                    gain += grid[r2][c2]
                g[r1][r2] = gain + max(f[x][y]
                                       for x in (r1, r1 - 1)
                                       for y in (r2, r2 - 1)
                                       if x >= 0 and y >= 0)
        f = g
    return max(0, f[n - 1][n - 1])
```

**复杂度。** 时间 `O(n^3)`；空间 ① ② `O(n^3)`，③ `O(n^2)`。

**易错点。**
- 先摘最优路径、再摘剩下的：`[[1,1,0],[0,1,1],[1,1,0]]` 得 `5`，应为 `6`，两条路要一起优化。
- `r1 == r2` 时樱桃加两次：`[[1,1],[1,1]]` 得 `5`，应为 `4`。
- 无通路时 `-inf` 不截断成 `0`：`[[0,-1],[-1,0]]` 得 `-inf`，应为 `0`。
- ① 递归深度 `2n - 1`：`n` 到 `50` 也只有 `100` 层，不会爆栈。

**同模式。** LC 1463 摘樱桃 II、LC 174 地下城游戏、LC 64 最小路径和、LC 62 不同路径
