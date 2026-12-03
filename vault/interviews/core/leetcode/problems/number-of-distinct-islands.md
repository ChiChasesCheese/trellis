---
slug: number-of-distinct-islands
---
## Q
**LC 694 不同岛屿的数量**｜Medium

0/1 网格里上下左右相连的 `1` 是岛屿。统计形状不同的岛屿数，只允许平移重合，不能旋转或翻转。

## A
**一句话。** `dfs` 搜出每座岛的格子（行优先第一格是固定起点），减去起点得到平移不变的相对坐标集合，放进 `set` 去重。

```python
def num_distinct_islands(grid):
    m, n = len(grid), len(grid[0])
    shapes = set()

    def dfs(i, j, i0, j0, cells):
        if not (0 <= i < m and 0 <= j < n and grid[i][j]):
            return
        grid[i][j] = 0              # 置 0 即标记已访问
        cells.append((i - i0, j - j0))      # 相对起点的坐标
        for x, y in (i+1, j), (i-1, j), (i, j+1), (i, j-1):
            dfs(x, y, i0, j0, cells)

    for i in range(m):
        for j in range(n):
            if grid[i][j] == 1:
                cells = []
                dfs(i, j, i, j, cells)
                shapes.add(frozenset(cells))    # 形状与位置无关
    return len(shapes)
```

**复杂度。** 时间 `O(mn)`，空间 `O(mn)`。

**易错点。**
- 只比较格子数：横向三连和拐角三格大小都是 `3`，会被当成同一种形状。
- 用绝对坐标当签名：两个 2x2 方块位置不同，会被数成 `2` 座。
- 起点取搜索遇到的任意格：同一形状会得到不同签名，必须取固定参照格。

**追问。**
- 还有别的写法吗？：用显式栈加 `seen` 网格代替递归，不怕深度爆栈，但多一张标记网格。
- 旋转和翻转也算相同（LC 711）？：生成 8 种变换，各自平移归一后取最小的当签名。

**同模式。** LC 200 岛屿数量、LC 695 岛屿的最大面积、LC 711 不同岛屿的数量 II、LC 1905 统计子岛屿
