---
slug: possible-bipartition
---
## Q
**LC 886 可能的二分法**｜Medium

编号 `1..n` 的人分成两组，`dislikes[i] = [a, b]` 表示两人不能同组。判断能否分成功。

## A
**一句话。** 互相讨厌建无向图，判断是否二分图：对每个连通块用 `dfs(x, c)` 染色，邻居必须染 `3 - c`，遇到同色邻居即失败。

```python
def possible_bipartition(n, dislikes):
    g = [[] for _ in range(n + 1)]
    for x, y in dislikes:
        g[x].append(y)
        g[y].append(x)
    color = [0] * (n + 1)        # 0 未染色，1 和 2 两种颜色

    def dfs(x, c):
        color[x] = c
        for y in g[x]:
            if color[y] == c:    # 邻居同色：奇环
                return False
            if color[y] == 0 and not dfs(y, 3 - c):
                return False
        return True

    # 图可能有多个连通块，每块都要染一次
    return all(color[i] or dfs(i, 1)
               for i in range(1, n + 1))
```

**复杂度。** 时间 `O(n+m)`，空间 `O(n+m)`。

**易错点。**
- 只从 `1` 出发一次：`n=6`、`[[1,2],[3,4],[4,5],[3,5]]` 的三角形在另一个连通块，会得 `True`，应为 `False`。
- 只在邻居未染色时递归、不查已染色邻居：`n=3`、`[[1,2],[2,3],[1,3]]` 三角形会得 `True`，应为 `False`。
- 建图只开 `n` 个位置：编号从 `1` 到 `n`，`graph[n]` 越界，要开 `n + 1`。

**追问。**
- 还有别的写法吗？：BFS 队列染色，逻辑相同，不怕链状图递归过深，但多写一个队列。
- 分成 `k >= 3` 组？：就是图 `k` 着色，NP 完全，只能回溯或启发式。
- 边在线加入、每次都要答？：并查集记录「敌人」关系。

**同模式。** LC 785 判断二分图、LC 1042 不邻接植花、LC 802 找到最终的安全状态、LC 261 以图判树
