---
slug: min-cost-to-connect-all-points
---
## Q
**LC 1584 连接所有点的最小费用**｜Medium

平面上 `n` 个点，连两点的费用是曼哈顿距离。求把所有点连通的最小总费用。

## A
**一句话。** 完全图的最小生成树，用 Kruskal：所有点对按曼哈顿距离从小到大排序，并查集逐条加边，两端已连通就跳过。

```python
def min_cost_connect_points(points):
    n = len(points)
    edges = []
    for i, (x1, y1) in enumerate(points):
        for j in range(i + 1, n):    # j > i：每对点只建一条边
            x2, y2 = points[j]
            d = abs(x1 - x2) + abs(y1 - y2)
            edges.append((i, j, d))
    fa = list(range(n))              # 并查集：fa[x] 是 x 的父结点

    def find(x):                     # 路径压缩
        if fa[x] != x:
            fa[x] = find(fa[x])
        return fa[x]

    total = 0
    for x, y, w in sorted(edges, key=lambda e: e[2]):
        rx, ry = find(x), find(y)
        if rx != ry:                 # 不连通才选这条边
            fa[rx] = ry
            total += w
    return total
```

**复杂度。** 时间 `O(n² log n)`，空间 `O(n²)`。

**易错点。**
- 取最短的 `n-1` 条边不查成环：`[[0,0],[2,2],[3,10],[5,2],[7,0]]` 得 `18`，应为 `20`。
- `sorted` 漏了 `key`：边按 `(i, j)` 字典序排而不是按权，同一例子得 `31`。

**追问。**
- 还有别的写法吗？：数组版 Prim：`dist[v]` 是点 `v` 到已选集合的最近距离，每轮选最小的并更新其余点，`O(n²)`，空间 `O(n)`，稠密图更省。
- 点很多（`10^5`）？：每点只向 8 个方向扇区里最近的点连候选边，再 Kruskal，`O(n log n)`。
- 边已显式给出的稀疏图？：Kruskal 加并查集，`O(E log E)`。

**同模式。** LC 1135 最低成本联通所有城市、LC 1489 找到最小生成树里的关键边和伪关键边、LC 1168 水资源分配优化、LC 1631 最小体力消耗路径
