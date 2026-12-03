---
slug: redundant-connection
---
## Q
**LC 684 冗余连接（Redundant Connection）**｜Medium

一棵 `n` 个节点（编号 `1..n`）的树多加了一条边。返回可以删去使其重新成树的边，有多个答案取 `edges` 中最后出现的。

## A
**一句话。** 并查集（`UnionFind(n + 1)`）按顺序加边，第一条 `merge` 返回 `False`（两端已连通）的边就是闭合环的那条。

**图解。** 按顺序加边并合并；边 `2-3` 加入时两端已同根，它就是闭合环的那条。

```mermaid
flowchart TB
    n1["1"] -->|"边 1-2：fa[1]=2"| n2["2"]
    n2 -->|"边 1-3：fa[2]=3"| n3["3 · 根"]
    e["边 2-3<br>两端的根都是 3"] -.->|已连通 → 冗余| n3
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class e hot
```

```python
class UnionFind:
    def __init__(self, n):
        self.fa = list(range(n))  # 每个元素自成一个集合
        self.size = [1] * n       # 只在代表元上有效
        self.cc = n               # 连通块数

    def find(self, x):            # 路径压缩
        if self.fa[x] != x:
            self.fa[x] = self.find(self.fa[x])
        return self.fa[x]

    def merge(self, a, b):        # 返回是否真的合并
        x, y = self.find(a), self.find(b)
        if x == y:
            return False          # 已在一起：这条边成环
        if self.size[x] > self.size[y]:
            x, y = y, x           # 小挂大
        self.fa[x] = y
        self.size[y] += self.size[x]
        self.cc -= 1              # 成功合并，块数减一
        return True

def find_redundant_connection(edges):
    uf = UnionFind(len(edges) + 1)    # 编号 1..n，多开一位
    for a, b in edges:
        if not uf.merge(a, b):
            return [a, b]         # 两端已连通：这条边闭合了环
```

**复杂度。** 时间 `O(n α(n))`，空间 `O(n)`。

**易错点。**
- 数组按 `0..n-1` 建：节点编号是 `1..n`，`[[1,2],[1,3],[2,3]]` 访问下标 `3` 越界；长度要 `n + 1`。
- 返回环里随便一条边：`[[1,2],[2,3],[3,4],[1,4],[1,5]]` 要求 `[1,4]`，不是 `[1,2]`。
- 合并时写 `fa[a] = b` 而不是 `fa[find(a)]`：连通块被拆散，判断出错。

**追问。**
- 有向图版本（LC 685）？：还要处理入度为 `2` 的节点，两条候选边分别试。
- 能用 DFS 吗？：每加一条边先 DFS 查两端是否已连通，`O(n^2)`。

**同模式。** LC 261 以图判树、LC 323 无向图中连通分量的数目、LC 685 冗余连接 II、LC 547 省份数量
