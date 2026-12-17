---
slug: cherry-pickup-ii
---
## Q
**LC 1463 摘樱桃 II**｜Hard

`grid[r][c]` 是樱桃数。两个机器人分别从左上角 `(0,0)` 和右上角 `(0,n-1)` 出发，每步下移一行，列可 `-1`、`0`、`+1`（不出界），到最后一行结束。路过的格子樱桃被摘光，两人同格只算一次。求最多摘到多少樱桃。

## A
**一句话。** 两个机器人同步一行一行下移，`dfs(r, a, b)` 是两人到第 `r` 行、分别在 `a`、`b` 列时摘到的最大值，来自上一行 9 种列组合里最大的那个。

**① 记忆化搜索。**

```python
def cherry_pickup(grid):
    m, n = len(grid), len(grid[0])
    def val(r, a, b):                 # 同格只算一次
        return grid[r][a] + (grid[r][b] if a != b else 0)
    @cache
    def dfs(r, a, b):                 # 两人到第 r 行、在 a 列和 b 列的最大樱桃数
        if not (0 <= a < n and 0 <= b < n):
            return -inf               # 出界
        if r == 0:                    # 起点：只有 (0, n-1) 合法
            return val(0, a, b) if a == 0 and b == n - 1 else -inf
        prev = max(dfs(r - 1, x, y)   # 上一行两人各自的列 -1 / 0 / +1，共 9 种
                   for x in (a - 1, a, a + 1)
                   for y in (b - 1, b, b + 1))
        return prev + val(r, a, b)
    return max(dfs(m - 1, a, b) for a in range(n) for b in range(n))
```

**② 递推。** `dfs(r, a, b)` 换成 `f[r][a][b]`，出口变成第 0 行：只有 `f[0][0][n-1]` 有值，其余 `-inf`；`r` 从小到大填，出界的上一格直接跳过。

```python
def cherry_pickup(grid):
    m, n = len(grid), len(grid[0])
    def val(r, a, b):
        return grid[r][a] + (grid[r][b] if a != b else 0)
    f = [[[-inf] * n for _ in range(n)] for _ in range(m)]
    f[0][0][n - 1] = val(0, 0, n - 1)    # 出口 dfs(0, 0, n-1)
    for r in range(1, m):
        for a in range(n):
            for b in range(n):
                prev = max(f[r - 1][x][y]
                           for x in (a - 1, a, a + 1)
                           for y in (b - 1, b, b + 1)
                           if 0 <= x < n and 0 <= y < n)
                f[r][a][b] = prev + val(r, a, b)
    return max(map(max, f[-1]))
```

**③ 空间优化。** 第 `r` 行只读第 `r - 1` 行，只留两层 `n × n` 的表：算完一行，新表换成旧表。

```python
def cherry_pickup(grid):
    m, n = len(grid), len(grid[0])
    def val(r, a, b):
        return grid[r][a] + (grid[r][b] if a != b else 0)
    f = [[-inf] * n for _ in range(n)]   # 上一行的 f[a][b]
    f[0][n - 1] = val(0, 0, n - 1)
    for r in range(1, m):
        g = [[-inf] * n for _ in range(n)]   # 本行
        for a in range(n):
            for b in range(n):
                prev = max(f[x][y]
                           for x in (a - 1, a, a + 1)
                           for y in (b - 1, b, b + 1)
                           if 0 <= x < n and 0 <= y < n)
                g[a][b] = prev + val(r, a, b)
        f = g
    return max(map(max, f))
```

**复杂度。** 时间 `O(m · n² · 9)`；空间 ① ② `O(m · n²)`，③ `O(n²)`。

**易错点。**
- 两人分别做一遍摘樱桃：路径重叠的格子会被重复计数，两人必须同时规划。
- 同格重复计分：`a == b` 时只加一次，`[[0,0,0],[0,9,0]]` 得 `18`，应为 `9`。
- 初始状态没设：只有 `f[0][0][n-1]` 有值，其余为 `-inf`，否则会出现不存在的起点。

**同模式。** LC 741 摘樱桃、LC 931 下降路径最小和、LC 64 最小路径和
