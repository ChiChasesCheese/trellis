---
slug: campus-bikes-ii
---
## Q
**LC 1066 校园自行车分配 II**｜Medium

`n` 个工人、`m` 辆自行车（`n ≤ m ≤ 10`）在二维网格上。给每个工人分一辆不同的车，使工人与分到的车的曼哈顿距离之和最小，返回最小和。

## A
**一句话。** 状态压缩 DP：`dfs(mask)` 是已用车集合恰为 `mask`、前 `popcount(mask)` 个工人都分到车的最小总距离，最后一个工人选了 `mask` 里的哪辆车，就从去掉它的状态转来。

**① 记忆化搜索。**

```python
def assign_bikes(workers, bikes):
    n, m = len(workers), len(bikes)
    d = [[abs(a - c) + abs(b - e) for c, e in bikes]
         for a, b in workers]        # d[i][j]：工人 i 到车 j 的距离

    @cache
    def dfs(mask):               # 已用车集合为 mask 的最小距离和
        i = mask.bit_count()     # 前 i 个工人已分配
        if i == 0:
            return 0             # 一个都没分
        # 工人 i - 1 骑的是 mask 里的车 j
        return min(dfs(mask ^ 1 << j) + d[i - 1][j]
                   for j in range(m) if mask >> j & 1)
    return min(dfs(mask) for mask in range(1 << m)
               if mask.bit_count() == n)
```

**② 递推。** `dfs(mask)` 换成 `f[mask]`，出口 `f[0] = 0`；`mask ^ 1 << j` 比 `mask` 小，从小到大填；`1` 的个数大于 `n` 的 `mask` 不会被答案用到，跳过。

```python
def assign_bikes(workers, bikes):
    n, m = len(workers), len(bikes)
    d = [[abs(a - c) + abs(b - e) for c, e in bikes]
         for a, b in workers]
    f = [inf] * (1 << m)
    f[0] = 0                     # 出口 dfs(0) = 0
    for mask in range(1, 1 << m):
        i = mask.bit_count()
        if i > n:
            continue             # 工人只有 n 个
        f[mask] = min(f[mask ^ 1 << j] + d[i - 1][j]
                      for j in range(m) if mask >> j & 1)
    return min(f[mask] for mask in range(1 << m)
               if mask.bit_count() == n)
```

**复杂度。** 时间 `O(2^m · m)`；空间 ① ② `O(2^m)`，没有 ③。

**易错点。**
- 贪心每个工人选最近的车：先到先得会让后面的工人更差，`workers = [[0,2],[0,3]]`、`bikes = [[3,3],[3,1]]` 得 `9`，应为 `7`。
- 答案取 `f[(1<<m)-1]`：车比工人多，那一格是 `inf`（`n = 2, m = 3` 的例子），答案是所有恰有 `n` 位的 `mask` 里的最小值。
- 额外维护工人下标：位数 `popcount(mask)` 已经给出下一个工人，不需要再多一维。

**追问。**
- 为什么能省掉工人这一维？：工人按固定顺序分配，已用车数就是已分配工人数。
- 还有别的解法吗？：最小费用二分图匹配（匈牙利算法 / 费用流），`n`、`m` 大时才需要。

**同模式。** LC 1879 两个数组最小的异或值之和、LC 2172 数组的最大与和、LC 1349 参加考试的最大学生数
