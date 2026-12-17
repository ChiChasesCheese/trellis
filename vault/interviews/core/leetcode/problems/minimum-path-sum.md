---
slug: minimum-path-sum
---
## Q
**LC 64 最小路径和**｜Medium

非负整数网格 `grid`，每次只能向下或向右，求左上角到右下角路径数字和的最小值。

## A
**一句话。** `dfs(i, j)` 是走到 `(i, j)` 的最小和，等于上方、左方较小的再加自己；出界是 `inf`，起点就是 `g[0][0]`。

**① 记忆化搜索。**

```python
def min_path_sum(g):
    @cache
    def dfs(i, j):                # 走到 (i, j) 的最小和
        if i < 0 or j < 0:
            return inf            # 出界：不可达
        if i == j == 0:
            return g[0][0]        # 起点
        return min(dfs(i - 1, j), dfs(i, j - 1)) + g[i][j]   # 上方 / 左方
    return dfs(len(g) - 1, len(g[0]) - 1)
```

**② 递推。** 下标整体加一：`dfs(i, j)` 换成 `f[i + 1][j + 1]`，`i`、`j` 从小到大填。

```python
def min_path_sum(g):
    m, n = len(g), len(g[0])
    f = [[inf] * (n + 1) for _ in range(m + 1)]   # f 整体右下移一格：第 0 行、第 0 列是出界
    for i, row in enumerate(g):
        for j, x in enumerate(row):
            if i == j == 0:
                f[1][1] = x       # 出口 dfs(0, 0) = g[0][0]
            else:
                f[i + 1][j + 1] = min(f[i][j + 1], f[i + 1][j]) + x
    return f[m][n]
```

**③ 空间优化。** 每格只读上方和左方，压成一行：`f[j + 1]` 覆盖前是上方，`f[j]` 是刚算好的左方。

```python
def min_path_sum(g):
    f = [inf] * (len(g[0]) + 1)   # f[j + 1] 对应第 j 列，f[0] 是出界
    for i, row in enumerate(g):
        for j, x in enumerate(row):
            if i == j == 0:
                f[1] = x          # 起点
            else:
                f[j + 1] = min(f[j + 1], f[j]) + x
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 出界用 `0` 而不是 `inf`：路径能凭空从边外进来，`[[1],[2],[3]]` 得 `3`，应为 `6`。
- 漏了起点的单独赋值（`i == j == 0`）：整张表是 `inf`，任何输入都得 `inf`。
- 每步贪心走较小的邻格：`[[1,3,1],[1,5,1],[4,2,1]]` 得 `9`，应为 `7`。

**追问。**
- 要输出路径？：用 ② 的整表从右下角回溯，看 `f - g` 等于上方还是左方，收集后反转。
- 允许四个方向？：没有拓扑顺序了，改用 Dijkstra，`O(mn log mn)`。

**同模式。** LC 62 不同路径、LC 63 不同路径 II、LC 120 三角形最小路径和、LC 174 地下城游戏
