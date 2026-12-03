---
slug: number-of-connected-components-in-an-undirected-graph
---
## Q
**LC 323 无向图中连通分量的数目**｜Medium

`n` 个节点的无向图，给出边列表，求连通分量的个数。

## A
**一句话。** 建邻接表，对每个没访问过的点启动一次 DFS，进门先标记；启动次数就是连通分量个数。

```python
def count_components(n, edges):
    g = [[] for _ in range(n)]
    for x, y in edges:
        g[x].append(y)
        g[y].append(x)           # 无向图两个方向都加
    vis = [False] * n

    def dfs(x):
        vis[x] = True            # 进门先标记，避免重复访问
        size = 1
        for y in g[x]:
            if not vis[y]:
                size += dfs(y)
        return size

    # 每次启动 DFS 恰好覆盖一个新的连通块
    return len([dfs(i) for i in range(n) if not vis[i]])
```

**复杂度。** 时间 `O(n + m)`，空间 `O(n + m)`。

**易错点。**
- 用 `n - len(edges)`：有环时错，`[[0,1],[1,2],[0,2],[3,4]]` 得 `1`，应为 `2`。
- 无向边只加一行 `g[x].append(y)`：`[[1,0],[2,1]]`、`n=3` 得 `3`，应为 `1`。
- 只从 `0` 出发、没有外层循环：`n=3`，`[[1,2]]` 得 `1`，应为 `2`。

**追问。**
- 还有别的写法吗？：并查集，初始 `n` 个分量，两端根不同才合并并让计数减一，`O((n+m)·α(n))`；边在线到来时每次 `O(α(n))`，DFS 要整图重算，链状图的 `dfs` 还会超过递归上限 `1000`。
- 判断是不是一棵树（LC 261）？：`len(edges) == n - 1` 且只有一个连通分量。

**同模式。** LC 547 省份数量、LC 261 以图判树、LC 684 冗余连接、LC 721 账户合并
