---
slug: keys-and-rooms
---
## Q
**LC 841 钥匙和房间**｜Medium

有 `n` 个房间，房间 `0` 开着，其余上锁。`rooms[i]` 是房间 `i` 里能找到的钥匙（每把钥匙对应一个房间号）。判断能否进入所有房间。

## A
**一句话。** 把房间当结点、钥匙当有向边，从 `0` 出发 DFS，返回值是这个块的大小，等于 `n` 就能进所有房间。

**图解。** 从房间 0 拿到钥匙 1、3，逐个深入；若某个房间的钥匙都在已访问过的房间里，就是没人能打开它。

```mermaid
flowchart TB
    r0["房间 0"] --> r1["房间 1"]
    r0 --> r3["房间 3"]
    r1 --> r2["房间 2"]
    r4["房间 4 · 没有钥匙指向它"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class r4 hot
```

```python
def can_visit_all_rooms(rooms):
    n = len(rooms)
    vis = [False] * n
    def dfs(x):
        vis[x] = True            # 进门先标记
        size = 1
        for y in rooms[x]:       # 每把钥匙开一个房间
            if not vis[y]:
                size += dfs(y)
        return size              # 从 x 出发能到的房间数
    return dfs(0) == n           # 房间 0 所在的块是整张图
```

**复杂度。** 时间 `O(n + k)`（`k` 为钥匙总数），空间 `O(n)`。

**易错点。**
- 进门忘了先标记：`rooms = [[1],[0]]` 会在 `0`、`1` 之间无限递归。
- 把 `dfs(0)` 当成对每个点都启动：这题只问 `0` 出发，不要数连通块。

**追问。**
- 用 BFS 行吗？：行，队列代替递归，只关心可达性，两者等价。
- 要找哪些房间进不去？：返回 `vis` 里仍为 `False` 的下标。

**同模式。** LC 547 省份数量、LC 133 克隆图、LC 1334 阈值距离内邻居最少的城市、LC 797 所有可能的路径
