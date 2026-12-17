---
slug: maximal-square
---
## Q
**LC 221 最大正方形**｜Medium

在 `'0'`/`'1'` 字符矩阵里找只含 `'1'` 的最大正方形，返回面积。

## A
**一句话。** 二维 DP：`dfs(i, j)` 是以 `(i, j)` 为右下角的全 `1` 最大正方形边长，格子是 `0` 就是 `0`，否则等于上、左、左上三格 `dfs` 的最小值加一。

**① 记忆化搜索。**

```python
def maximal_square(matrix):
    m, n = len(matrix), len(matrix[0])
    @cache
    def dfs(i, j):               # 以 (i, j) 为右下角的最大全 1 边长
        if i < 0 or j < 0:
            return 0             # 出界
        if matrix[i][j] == "0":  # 元素是字符
            return 0
        # 左上、上、左三个方块的最小边长 + 1
        return 1 + min(dfs(i - 1, j - 1), dfs(i - 1, j), dfs(i, j - 1))
    side = max(dfs(i, j) for i in range(m) for j in range(n))
    return side * side
```

**② 递推。** `dfs(i, j)` 换成 `f[i + 1][j + 1]`，下标整体加一；出界变成第 0 行、第 0 列的 `0`，`i`、`j` 从小到大填。

```python
def maximal_square(matrix):
    m, n = len(matrix), len(matrix[0])
    # f 整体右下移一格：第 0 行、第 0 列是出界
    f = [[0] * (n + 1) for _ in range(m + 1)]
    side = 0
    for i, row in enumerate(matrix):
        for j, ch in enumerate(row):
            if ch == "1":                    # 元素是字符
                f[i + 1][j + 1] = 1 + min(f[i][j], f[i][j + 1], f[i + 1][j])
                side = max(side, f[i + 1][j + 1])
    return side * side
```

**③ 空间优化。** 一格只读上一行的 `f[j]`（上）、`f[j - 1]`（左，本行刚算完）和左上角；左上角在被覆盖前用 `pre` 存下来，遇到 `"0"` 要把 `f[j]` 清零。

```python
def maximal_square(matrix):
    n = len(matrix[0])
    f = [0] * (n + 1)
    side = 0
    for row in matrix:
        pre = 0                              # 左上角：每行开头是出界
        for j, ch in enumerate(row, 1):
            tmp = f[j]                       # 上一行的 f[j]，是下一格的左上角
            f[j] = 1 + min(pre, f[j], f[j - 1]) if ch == "1" else 0
            pre = tmp
            side = max(side, f[j])
    return side * side
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 漏掉左上角：`[["1","1","1"],["1","0","1"],["1","1","1"]]` 把右下角算成边长 `2`，应为 `1`。
- 返回边长：题目要面积。
- 元素是字符：写成 `ch == 1` 永远为假，`[["1"]]` 得 `0`。
- ③ 遇到 `"0"` 没把 `f[j]` 清零：上一行的边长留在原地，`[["1","1"],["0","1"]]` 得 `4`，应为 `1`。

**追问。**
- 统计所有全 1 正方形（LC 1277）？：把每格的 `dfs(i, j)` 累加，边长 `s` 的右下角贡献 `s` 个。
- 最大矩形（LC 85）？：每行当柱状图的底，用单调栈，`O(mn)`。

**同模式。** LC 1277 统计全为 1 的正方形子矩阵、LC 85 最大矩形、LC 1292 元素和小于等于阈值的正方形的最大边长、LC 62 不同路径
