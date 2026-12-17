---
slug: tt-longest-zigzag-grid-path
---
## Q
**网格中最长的之字形递增路径**｜Hard

`m x n` 整数网格，路径从任意格出发，每步走到相邻格且值**严格更大**，水平与竖直移动必须交替（首步任意）。求最长路径的格子数。例：`[[1,2,3]]` → `2`。

## A
**一句话。** 状态是「格子 + 下一步必须走的方向类型」：`dfs(d, i, j)` 是从 `(i, j)` 出发、下一步必须是 `d` 类（水平 / 竖直）的最长格子数，走到更大的邻格后方向取反；严格递增无环，所以能记忆化。

**① 记忆化搜索。**

```python
H, V = 0, 1                 # 下一步必须是水平 / 竖直
STEPS = (((0, 1), (0, -1)), ((1, 0), (-1, 0)))

def longest_zigzag_path(grid):
    m, n = len(grid), len(grid[0])
    @cache
    def dfs(d, i, j):       # 从 (i, j) 出发、下一步方向类型为 d 的最长格子数
        res = 1             # 停在这里
        for di, dj in STEPS[d]:
            a, b = i + di, j + dj
            if 0 <= a < m and 0 <= b < n and grid[a][b] > grid[i][j]:
                res = max(res, 1 + dfs(1 - d, a, b))   # 走过去，下一步换方向
        return res
    return max(dfs(d, i, j) for d in (H, V)
               for i in range(m) for j in range(n))
```

**② 递推。** `dfs(d, i, j)` 换成 `f[d][i][j]`，出口变成初值 `1`；严格递增意味着邻格的值一定更大，所以按值从大到小填，读到的邻格都已算完。

```python
H, V = 0, 1
STEPS = (((0, 1), (0, -1)), ((1, 0), (-1, 0)))

def longest_zigzag_path(grid):
    m, n = len(grid), len(grid[0])
    f = [[[1] * n for _ in range(m)] for _ in range(2)]   # 出口：停在这里
    cells = sorted(((grid[i][j], i, j)
                    for i in range(m) for j in range(n)),
                   reverse=True)       # 大值先算
    for val, i, j in cells:
        for d in (H, V):
            for di, dj in STEPS[d]:
                a, b = i + di, j + dj
                if 0 <= a < m and 0 <= b < n and grid[a][b] > val:
                    f[d][i][j] = max(f[d][i][j], 1 + f[1 - d][a][b])
    return max(max(map(max, layer)) for layer in f)
```

**复杂度。** 时间 ① `O(mn)`，② `O(mn log mn)`（排序）；空间 `O(mn)`。

**易错点。**
- 答案只看一种首步：只取 `f[H]`，`[[1],[2]]` 得 `1`，应为 `2`；两种首步都要试。
- 不管交替直接套 LC 329：`[[1,2,3]]` 得 `3`，应为 `2`。
- ② 按值从小到大填：邻格还没算完就被读到，`[[1,2],[4,3]]` 得 `2`，应为 `4`。

**追问。**
- 要输出路径？：转移时记下取到最大的邻居 `nxt[d][i][j]`，从答案格沿它走到底。
- 不要求交替？：去掉方向这一维，就是 LC 329。

**同模式。** LC 329 矩阵中的最长递增路径、LC 2328 网格图中递增路径的数目、LC 1372 二叉树中的最长交错路径
