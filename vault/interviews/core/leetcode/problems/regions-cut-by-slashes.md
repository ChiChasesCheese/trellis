---
slug: regions-cut-by-slashes
---
## Q
**LC 959 由斜杠划分区域**｜Medium

`n x n` 网格每格是 `/`、`\` 或空格，斜杠把格子切开，返回被分出的区域数。

## A
**一句话。** 每格按对角线拆成上右下左 4 个三角形当结点，`UnionFind(4 * n * n)` 按斜杠和相邻关系 `merge`，答案是 `uf.cc`。

```python
class UnionFind:
    def __init__(self, n):
        self.fa, self.cc = list(range(n)), n  # cc：连通块数

    def find(self, x):
        if self.fa[x] != x:
            self.fa[x] = self.find(self.fa[x])
        return self.fa[x]

    def merge(self, a, b):
        x, y = self.find(a), self.find(b)
        if x != y:
            self.fa[x] = y
            self.cc -= 1

def regions_by_slashes(grid):
    n = len(grid)
    uf = UnionFind(4 * n * n)     # 每格 4 块：0上 1右 2下 3左
    for i, row in enumerate(grid):
        for j, ch in enumerate(row):
            b = 4 * (i * n + j)
            if ch == '/':
                uf.merge(b, b + 3)
                uf.merge(b + 1, b + 2)
            elif ch == '\\':
                uf.merge(b, b + 1)
                uf.merge(b + 2, b + 3)
            else:                 # 空格：四块全合并
                uf.merge(b, b + 1)
                uf.merge(b + 1, b + 2)
                uf.merge(b + 2, b + 3)
            if j + 1 < n:         # 右块接右邻格的左块
                uf.merge(b + 1, b + 7)
            if i + 1 < n:         # 下块接下邻格的上块
                uf.merge(b + 2, b + 4 * n)
    return uf.cc
```

**复杂度。** 时间 `O(n²·α)`，空间 `O(n²)`。

**易错点。**
- 一格当一个结点：`["/"]` 得 `1`，应为 `2`。
- 漏掉与邻格的合并：`[" /","  "]` 应得 `1`，只在格内合并会得 `5`；必须下块接下邻格的上块 `b + 4 * n`、右块接右邻格的左块 `b + 7`。
- 反斜杠写成 `"\"`：语法错误，要写 `"\\"`。

**追问。**
- 要每个区域的面积？：三角形按根分组计数，每块占 1/4 格。
- 还有别的做法吗？：把每格放大成 `3x3` 点阵画线，数连通块（DFS）。

**同模式。** LC 200 岛屿数量、LC 547 省份数量、LC 130 被围绕的区域、LC 765 情侣牵手
