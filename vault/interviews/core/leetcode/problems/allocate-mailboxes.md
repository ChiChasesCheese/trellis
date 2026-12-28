---
slug: allocate-mailboxes
---
## Q
**LC 1478 安排邮筒**｜Hard

数轴上 `n` 栋房子（`n ≤ 100`），放 `k` 个邮筒，求每栋房子到最近邮筒的距离之和的最小值。

## A
**一句话。** 排序后每个邮筒管一段连续房子，放在这段中位数最省；划分型 DP：`dfs(b, i)` 为前 `i` 栋用 `b` 个邮筒，枚举最后一段的起点。

**① 记忆化搜索。**

```python
def min_distance(houses, k):
    houses.sort()
    n = len(houses)

    @cache
    def cost(i, j):              # 一个邮筒管 houses[i..j] 的最小距离和
        if i >= j:
            return 0             # 一栋或没有：邮筒放在房子上
        return cost(i + 1, j - 1) + houses[j] - houses[i]  # 外层一对

    @cache
    def dfs(b, i):               # 前 i 栋用 b 个邮筒的最小距离和
        if b == 0:
            return 0 if i == 0 else inf    # 没有邮筒：只管得了 0 栋
        return min((dfs(b - 1, j) + cost(j, i - 1)
                    for j in range(b - 1, i)), default=inf)  # 最后一段 j..i-1

    return dfs(k, n)
```

**② 递推。** `cost(i, j)` 换成 `cost[i][j]`，`i` 倒序、`j` 正序填；`dfs(b, i)` 换成 `f[b][i]`，出口变成第 0 行，`b` 从小到大填。

```python
def min_distance(houses, k):
    houses.sort()
    n = len(houses)
    # cost[i][j]：一个邮筒管 i..j 的最小距离和；i >= j 为 0
    cost = [[0] * n for _ in range(n)]
    for i in range(n - 2, -1, -1):
        for j in range(i + 1, n):
            cost[i][j] = (cost[i + 1][j - 1]
                          + houses[j] - houses[i])  # 外层一对
    # f[b][i]：前 i 栋用 b 个邮筒
    f = [[inf] * (n + 1) for _ in range(k + 1)]
    f[0][0] = 0                  # 出口 dfs(0, 0) = 0
    for b in range(1, k + 1):
        for i in range(1, n + 1):
            for j in range(b - 1, i):     # 最后一段 j..i-1
                f[b][i] = min(f[b][i],
                              f[b - 1][j] + cost[j][i - 1])
    return f[k][n]
```

**③ 空间优化。** `f[b][i]` 只读上一层 `f[b - 1][j]`，`j < i`：压成一行，`i` 倒序，读到的 `f[j]` 还没被本层改过。

```python
def min_distance(houses, k):
    houses.sort()
    n = len(houses)
    cost = [[0] * n for _ in range(n)]
    for i in range(n - 2, -1, -1):
        for j in range(i + 1, n):
            cost[i][j] = (cost[i + 1][j - 1]
                          + houses[j] - houses[i])
    f = [0] + [inf] * n          # 第 0 层
    for b in range(1, k + 1):
        for i in range(n, b - 1, -1):     # 倒序：f[j] 仍是上一层
            f[i] = min(f[j] + cost[j][i - 1]
                       for j in range(b - 1, i))
    return f[n]
```

**复杂度。** 时间 `O(k·n^2)`；空间 ① ② `O(k·n + n^2)`，③ `O(n^2)`（`cost` 表还在）。

**易错点。**
- 忘了排序：一段「连续」房子要按坐标连续，中位数结论才成立。`[7,4,6,1]`、`k = 2` 得 `-8`，应为 `3`。
- 段代价逐个加距离：`O(n)` 一次，总复杂度变 `O(k·n^3)`；用 `cost[i+1][j-1] + h[j] - h[i]` 递推。
- ③ 里 `i` 正序：`f[j]` 已是本层的新值，`[1,4,8,10,20]`、`k = 3` 得 `0`，应为 `5`。

**追问。**
- 为什么中位数最优？：邮筒往一侧挪一格，那侧更近的房子少于另一侧更远的房子，总距离不减。
- 能更快吗？：`cost` 满足四边形不等式，DP 部分可用决策单调性分治降到 `O(k·n log n)`，或用 wqs 二分。

**同模式。** LC 410 分割数组的最大值、LC 1335 工作计划的最低难度、LC 813 最大平均值和的分组、LC 462 最小操作次数使数组元素相等 II
