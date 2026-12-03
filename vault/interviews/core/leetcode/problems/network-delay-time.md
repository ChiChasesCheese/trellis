---
slug: network-delay-time
---
## Q
**LC 743 网络延迟时间**｜Medium

带权有向图，从节点 `k` 发信号。求所有节点都收到信号所需的时间，有节点到不了返回 `-1`。

## A
**一句话。** Dijkstra 求 `k` 到各点的最短时间：`dis` 数组，小根堆每次取最近的点，出堆发现过期就跳过，只在 `nd < dis[y]` 时松弛并入堆；全部可达时取最大值。

```python
def network_delay_time(times, n, k):
    g = [[] for _ in range(n + 1)]   # 节点编号从 1 起
    for x, y, w in times:
        g[x].append((y, w))
    dis = [inf] * (n + 1)
    dis[k] = 0
    h = [(0, k)]                     # (k 到 x 的距离, x)
    while h:
        d, x = heappop(h)
        if d > dis[x]:               # 过期的旧记录
            continue
        for y, w in g[x]:
            nd = d + w
            if nd < dis[y]:          # 更近才更新、入堆
                dis[y] = nd
                heappush(h, (nd, y))
    ans = max(dis[1:])               # 下标 0 不是节点
    return ans if ans < inf else -1
```

**复杂度。** 时间 `O(E log E)`，空间 `O(V + E)`。

**易错点。**
- 没检查是否全部可达：`([[1,2,1]], 2, 2)` 会返回 `inf`，应为 `-1`。
- `max(dis)` 带上下标 `0`：`dis[0]` 永远是 `inf`，`([[2,1,1],[2,3,1],[3,4,1]], 4, 2)` 得 `-1`，应为 `2`。
- 松弛时不比较 `nd < dis[y]` 就入堆：`dis` 不更新、过期判断失效，`([[1,2,1],[2,1,1]], 2, 1)` 死循环。

**追问。**
- 还有别的写法吗？：用字典 `dist` 记已确定的点，出堆时若已在 `dist` 里就跳过，首次出堆即最短，入堆时不比较；同样 `O(E log E)`。
- 为什么权重非负才能用 Dijkstra？：弹出时距离才最终确定，负权会让后弹出的更短。
- 边权全为 `1` 怎么办？：直接 BFS 即可。

**同模式。** LC 787 K 站中转内最便宜的航班、LC 1631 最小体力消耗路径、LC 1514 概率最大的路径、LC 778 水位上升的泳池中最短时间
