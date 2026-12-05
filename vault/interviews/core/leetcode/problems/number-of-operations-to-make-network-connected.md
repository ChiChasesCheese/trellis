---
slug: number-of-operations-to-make-network-connected
---
## Q
**LC 1319 连通网络的操作次数**｜Medium

`n` 台电脑由网线 `connections` 相连，每次可拔一根线接到别处，求让全网连通的最少次数，不可能返回 `-1`。

## A
**一句话。** 线少于 `n - 1` 根不可能；否则冗余线一定够用，答案是连通块个数减一：对每个没访问过的点启动一次 DFS，启动次数就是块数。

```python
def make_connected(n, connections):
    if len(connections) < n - 1:
        return -1                # 线不够连 n 台
    g = [[] for _ in range(n)]
    for x, y in connections:
        g[x].append(y)
        g[y].append(x)
    vis = [False] * n

    def dfs(x):
        vis[x] = True            # 进门先标记
        for y in g[x]:
            if not vis[y]:
                dfs(y)

    cnt = 0                      # 连通块个数
    for i in range(n):
        if not vis[i]:
            dfs(i)
            cnt += 1
    return cnt - 1              # 连 cnt 个块要 cnt - 1 根线

```

**复杂度。** 时间 `O(n + m)`，空间 `O(n + m)`。

**易错点。**
- 去数冗余边再比较：边数 `≥ n - 1` 时冗余边一定 `≥` 块数 - 1，不必单独数。
- 返回块数：连接 `c` 个块只要 `c - 1` 根线。

**追问。**
- 还有别的写法吗？：并查集，合并成功一次块数减一，最后同样返回块数减一；链状大图时 DFS 会超递归深度，并查集不会。
- 为什么线够就一定能连通？：`c` 个块最少用 `n - c` 根线，多出的 `m - (n - c) ≥ c - 1` 根都是冗余的。

**同模式。** LC 547 省份数量、LC 323 无向图中连通分量的数目、LC 684 冗余连接
