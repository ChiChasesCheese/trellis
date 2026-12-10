---
slug: collect-coins-in-a-tree
---
## Q
**LC 2603 收集树中金币**｜Hard

`n` 个节点的无向树，`coins[i] = 1` 表示节点 `i` 有金币。从任意节点出发，每一步可以收走距离当前节点 ≤ 2 的全部金币，或走到相邻节点。收完所有金币并回到出发点，最少走几条边？

## A
**一句话。** 拓扑排序剥叶子两轮：先反复删掉没有金币的叶子，再把剩下的树统一剥掉两层叶子（站在内侧就能收到）；剩下的每条边都要走一去一回，答案是剩余边数乘 2。

```python
def collect_the_coins(coins, edges):
    n = len(coins)
    g = [[] for _ in range(n)]
    in_deg = [0] * n
    for x, y in edges:
        g[x].append(y)
        g[y].append(x)
        in_deg[x] += 1               # 无向树：度数当入度用
        in_deg[y] += 1
    left = n - 1                     # 还没删的边
    q = deque(i for i in range(n)
              if in_deg[i] == 1 and coins[i] == 0)
    while q:                         # 第一轮：无币叶子删到底
        x = q.popleft()
        left -= 1
        for y in g[x]:
            in_deg[y] -= 1
            if in_deg[y] == 1 and coins[y] == 0:
                q.append(y)
    # 有币的叶子：它往里 2 条边内的币不用走过去拿，所以再剥两层
    q = [i for i in range(n) if in_deg[i] == 1 and coins[i]]
    left -= len(q)                   # 第二轮：剥第一层有币叶子
    for x in q:
        for y in g[x]:
            in_deg[y] -= 1
            if in_deg[y] == 1:       # 再剥一层，不看金币
                left -= 1
    return max(left * 2, 0)          # 剩下的边来回各走一次；剥空了就是 0
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 两轮顺序反了：没金币的长枝会把有币叶子挡在里面，必须先删干净无币叶子，再剥两层。
- 第二轮剥多了：只剥两层，第二层只看度数降到 1，不再看有没有金币。
- 剩余边数可能算成负数（整棵树两层内就剥空）：结果取 `max(·, 0)`。

**追问。**
- 收集距离改成 ≤ `d`？：第二轮按层剥 `d` 层叶子。
- 为什么出发点不影响答案？：剩下的子树每条边都要走一去一回，从子树里任意一点出发总长都是 `2 × 边数`。

**同模式。** LC 207 课程表、LC 310 最小高度树
