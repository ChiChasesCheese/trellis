---
slug: accounts-merge
---
## Q
**LC 721 账户合并**｜Medium

每个账户是「名字 + 若干邮箱」，有共同邮箱的账户属于同一人（同名不一定同人）。合并后每个账户输出名字加排序后的邮箱。

## A
**一句话。** 并查集（`UnionFind(len(accounts))`）：账户为元素，邮箱第一次出现处记为主人，再遇到就 `merge`，最后按 `find` 的根给邮箱分组、排序。

**图解。** 邮箱 `b` 第一次出现记主人 0，账户 1 再遇到 `b` 就并到 0；同名的账户 3 没有共同邮箱，不合并。

```mermaid
flowchart TB
    a0["账户 0 John：a b"] -->|"b 首见，主人 0"| o["owner[b] = 0"]
    a1["账户 1 John：b c"] -->|"再遇 b：并到 0"| o
    o --> m["John：a b c"]
    a2["账户 2 Mary：d"] --> m2["Mary：d"]
    a3["账户 3 John：e"] --> m3["John：e，另一人"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class m hot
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

def accounts_merge(accounts):
    uf = UnionFind(len(accounts))
    owner = {}                    # 邮箱 -> 首次出现的账户
    for i, (_, *emails) in enumerate(accounts):   # _ 是姓名，先不用
        for e in emails:
            j = owner.setdefault(e, i)
            uf.merge(i, j)        # 同一账户时 merge 返回 False，无害
    groups = defaultdict(list)
    for e, i in owner.items():
        groups[uf.find(i)].append(e)
    return [[accounts[r][0], *sorted(es)]
            for r, es in groups.items()]
```

**复杂度。** 时间 `O(N·α + E log E)`，空间 `O(N + E)`。

**易错点。**
- 不传递合并：`a-b`、`b-c` 要并成一个，`merge` 里先 `find` 两端的根，不能直接改 `fa[a]`。
- 忘了给邮箱排序：要求 ASCII 序，`sorted` 即可。
- 用名字当元素：`[["John","a@x"],["John","b@x"]]` 是两个人，应得 `2` 个账户，不是 `1` 个。

**追问。**
- 用图 DFS 怎么做？：邮箱为结点，同账户邮箱连边，一个连通分量就是一人。
- 数据流式到来、随时查主人？：并查集是在线的，来一个 `union`，查询 `find`。

**同模式。** LC 547 省份数量、LC 684 冗余连接、LC 990 等式方程的可满足性、LC 1202 交换字符串中的元素
