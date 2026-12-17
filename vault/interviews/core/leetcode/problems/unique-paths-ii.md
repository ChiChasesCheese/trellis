---
slug: unique-paths-ii
---
## Q
**LC 63 不同路径 II**｜Medium

网格里 `1` 是障碍，机器人从左上角每步只能向下或向右走到右下角，求不碰障碍的路径数。

## A
**一句话。** `dfs(i, j)` 是走到 `(i, j)` 的路径数：空格等于上方与左方之和，障碍和出界是 `0`，起点是 `1`。

**① 记忆化搜索。**

```python
def unique_paths_with_obstacles(g):
    @cache
    def dfs(i, j):                # 走到 (i, j) 的路径数
        if i < 0 or j < 0 or g[i][j]:
            return 0              # 出界或障碍：走不到
        if i == j == 0:
            return 1              # 起点
        return dfs(i - 1, j) + dfs(i, j - 1)   # 最后一步从上方 / 左方来
    return dfs(len(g) - 1, len(g[0]) - 1)
```

**② 递推。** 下标整体加一：`dfs(i, j)` 换成 `f[i + 1][j + 1]`，`i`、`j` 从小到大填。

```python
def unique_paths_with_obstacles(g):
    m, n = len(g), len(g[0])
    f = [[0] * (n + 1) for _ in range(m + 1)]   # f 整体右下移一格：第 0 行、第 0 列是出界
    for i, row in enumerate(g):
        for j, x in enumerate(row):
            if x:                 # 障碍格保持 0
                continue
            if i == j == 0:
                f[1][1] = 1       # 出口 dfs(0, 0) = 1
            else:
                f[i + 1][j + 1] = f[i][j + 1] + f[i + 1][j]
    return f[m][n]
```

**③ 空间优化。** 每格只读上方和左方，压成一行；障碍格要清零，否则会留着上一行的值。

```python
def unique_paths_with_obstacles(g):
    f = [0] * (len(g[0]) + 1)     # f[j + 1] 对应第 j 列，f[0] 是出界
    for i, row in enumerate(g):
        for j, x in enumerate(row):
            if x:
                f[j + 1] = 0      # 障碍清零
            elif i == j == 0:
                f[1] = 1          # 起点
            else:
                f[j + 1] += f[j]  # 上方 + 左方
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 照搬 LC 62 把首行首列全设 `1`：`[[0,1,0]]` 错成 `1`，应为 `0`，障碍后的边界格不可达。
- 起点是障碍：先判障碍返回 `0`，不必再特判。
- ③ 障碍格没清零：留着上一行的值，`[[0,0],[1,0]]` 得 `2`，应为 `1`。

**追问。**
- 没有障碍怎么办？：直接 `comb(m+n-2, m-1)`。

**同模式。** LC 62 不同路径、LC 64 最小路径和、LC 120 三角形最小路径和、LC 174 地下城游戏
