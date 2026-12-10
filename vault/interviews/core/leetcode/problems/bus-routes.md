---
slug: bus-routes
---
## Q
**LC 815 公交路线**｜Hard

`routes[i]` 是第 `i` 条循环公交线路经过的站。从站 `source` 出发到站 `target`，求最少乘几辆公交，到不了返回 `-1`。

## A
**一句话。** 以线路为点做 BFS：`dis[r]` 是坐上线路 `r` 至少乘几辆车，起点站的线路都是 `1`，从线路经过的站换到别的线路就加一；第一次走到 `target` 的层数就是答案。

```python
def num_buses_to_destination(routes, source, target):
    if source == target:
        return 0
    stop_routes = defaultdict(list)   # 站 -> 经过它的线路
    for r, stops in enumerate(routes):
        for stop in stops:
            stop_routes[stop].append(r)
    dis = [-1] * len(routes)     # -1 表示还没坐过
    q = deque()
    for r in stop_routes[source]:
        dis[r] = 1
        q.append(r)
    while q:
        x = q.popleft()
        for stop in routes[x]:
            if stop == target:
                return dis[x]    # 第一次到达就是最短
            for y in stop_routes[stop]:
                if dis[y] < 0:   # 换乘到没坐过的线路
                    dis[y] = dis[x] + 1
                    q.append(y)
            stop_routes[stop] = []   # 这个站用过了，清空防重复扩展
    return -1
```

**复杂度。** 时间 `O(S)`，空间 `O(S)`（`S` 为所有线路站数之和）。

**易错点。**
- 漏掉 `source == target`：`([[1,2]], 1, 1)` 会返回 `1`，应为 `0`。
- 起点线路的 `dis` 记成 `0`：少数一辆车，`([[1,2]], 1, 2)` 得 `0`，应为 `1`。
- 不清空用过的站：同一站被每条经过它的线路各展开一次，线路多时超时。
- 把答案当站数：`[[1,2,3,4,5]]` 从 `1` 到 `5` 应为 `1`，不是 `4`。

**追问。**
- 还有别的写法吗？：以站为点，`for _ in range(len(q))` 按层展开，每层多乘一辆车，用 `seen_routes` 保证每条线路只展开一次；同样 `O(S)`。
- 换乘有不同代价，或有班次时刻表？：不再是无权图，改用 Dijkstra，状态是 `(站, 时刻)`。
- 如何加速搜索？：双向 BFS，从 `source` 和 `target` 同时出发，中间相遇。

**同模式。** LC 127 单词接龙、LC 752 打开转盘锁、LC 1091 二进制矩阵中的最短路径、LC 787 K 站中转内最便宜的航班
