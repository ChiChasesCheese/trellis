---
slug: nearest-exit-from-entrance-in-maze
---
## Q
**LC 1926 迷宫中离入口最近的出口**｜Medium

迷宫里 `'.'` 是空格，`'+'` 是墙。从 `entrance` 出发每步走上下左右一格，求到最近出口（边界上的空格，入口本身不算）的最少步数，到不了返回 `-1`。

## A
**一句话。** 每步代价相同的最短路用 BFS，用 `dis` 网格（初值 `-1` 兼作未访问）按步数一层层扩，第一个出队的出口最近，答案直接读 `dis`。

```python
def nearest_exit(maze, entrance):
    m, n = len(maze), len(maze[0])
    dis = [[-1] * n for _ in range(m)]  # -1 同时当未访问
    si, sj = entrance
    dis[si][sj] = 0                 # 入口是第 0 圈
    q = deque([(si, sj)])
    while q:
        i, j = q.popleft()
        # 入口在边上也不算出口
        if (i, j) != (si, sj) and (i in (0, m - 1)
                                   or j in (0, n - 1)):
            return dis[i][j]        # 第一个出口最近
        for x, y in (i+1, j), (i-1, j), (i, j+1), (i, j-1):
            if (0 <= x < m and 0 <= y < n
                    and maze[x][y] == "."
                    and dis[x][y] < 0):
                dis[x][y] = dis[i][j] + 1   # 入队时就标记
                q.append((x, y))
    return -1
```

**复杂度。** 时间 `O(mn)`，空间 `O(mn)`。

**易错点。**
- 把入口当成出口：入口常在边界上，必须排除。
- 出队时才写 `dis`：同一格被邻居重复入队，队列膨胀。

**追问。**
- 还有别的写法吗？：用 `seen` 集合加队列里带步数的元组 `(行, 列, 步数)`，不用整张 `dis` 网格，但要多带一个分量。
- 多个入口怎么办？：所有入口一起入队，就是多源 BFS。
- 每步代价不同？：BFS 不再成立，换 Dijkstra，用堆按累计代价出队。

**同模式。** LC 1091 二进制矩阵中的最短路径、LC 542 01 矩阵、LC 994 腐烂的橘子、LC 286 墙与门
