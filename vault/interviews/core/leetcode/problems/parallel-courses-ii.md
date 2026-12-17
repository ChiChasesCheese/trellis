---
slug: parallel-courses-ii
---
## Q
**LC 1494 并行课程 II**｜Hard

`n` 门课，`relations[i] = [a, b]` 表示 `a` 是 `b` 的先修课。每学期最多上 `k` 门，且只能上先修课已全部修完的课。求修完全部课程的最少学期数。

## A
**一句话。** 状态压缩 DP：`dfs(mask)` 是已修集合 `mask` 时，修完剩下的课还要几学期；每学期从「先修都满足的课」里选一个不超过 `k` 门的子集，转到 `mask | sub`。

**预处理（两种写法共用）。**

```python
def prepare(n, relations):
    pre = [0] * n
    for a, b in relations:
        pre[b - 1] |= 1 << (a - 1)       # b 的先修课集合
    avail = [0] * (1 << n)               # avail[mask]：此时能上的课
    for mask in range(1 << n):
        for i in range(n):
            if pre[i] & mask == pre[i] and not mask >> i & 1:
                avail[mask] |= 1 << i    # 先修课都修完，且自己还没修
    return avail
```

**① 记忆化搜索。**

```python
def min_number_of_semesters(n, relations, k):
    avail = prepare(n, relations)
    full = (1 << n) - 1
    @cache
    def dfs(mask):               # 已修 mask，修完剩下的还要几学期
        if mask == full:
            return 0
        res = inf
        sub = avail[mask]
        while sub:               # 枚举 avail 的非空子集
            if sub.bit_count() <= k:
                res = min(res, dfs(mask | sub) + 1)
            sub = (sub - 1) & avail[mask]
        return res
    return dfs(0)
```

**② 递推。** `dfs(mask)` 换成 `f[mask]`，出口 `f[full] = 0`；`mask | sub > mask`，`mask` 从大到小填。

```python
def min_number_of_semesters(n, relations, k):
    avail = prepare(n, relations)
    full = (1 << n) - 1
    f = [inf] * (1 << n)
    f[full] = 0                  # 出口 dfs(full) = 0
    for mask in range(full - 1, -1, -1):
        sub = avail[mask]
        while sub:
            if sub.bit_count() <= k:
                f[mask] = min(f[mask], f[mask | sub] + 1)
            sub = (sub - 1) & avail[mask]
    return f[0]
```

**复杂度。** 时间 `O(3^n)`；空间 ① ② `O(2^n)`。

**易错点。**
- 子集大小不限制：选的门数必须 `≤ k`，`n = 3` 无先修、`k = 1` 得 `1`，应为 `3`。
- 先修判断写成 `pre[i] & mask`：它只表示「修了其中一门」，且没有先修课的课（`pre[i] = 0`）永远判为不可修，`n = 3`、`[[1,3],[2,3]]`、`k = 2` 得 `inf`，应为 `2`；要求 `pre[i] & mask == pre[i]`。

**追问。**
- 为什么复杂度是 `3^n`？：每门课对一个 `mask`，处于「已修」「可选子集」「其余」三种状态之一。
- 无环保证是什么？：题目保证先修关系是有向无环图，所以终点必可达。

**同模式。** LC 1136 平行课程、LC 207 课程表、LC 210 课程表 II
