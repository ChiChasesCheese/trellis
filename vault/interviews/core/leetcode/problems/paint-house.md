---
slug: paint-house
---
## Q
**LC 256 粉刷房子**｜Medium

一排 `n` 栋房子，每栋可刷红、蓝、绿三色之一，`costs[i][c]` 是第 `i` 栋刷颜色 `c` 的花费。相邻两栋颜色不能相同，求刷完所有房子的最小花费。

## A
**一句话。** `dfs(i, c)` 表示第 `i` 栋刷颜色 `c` 时，从它到最后的最小花费：加上下一栋在另外两种颜色里取小的那个。

**① 记忆化搜索。**

```python
def min_cost(costs):
    n = len(costs)
    @cache
    def dfs(i, c):               # 第 i 栋刷 c，从它到最后的最小花费
        if i == n:
            return 0             # 没有房子了
        # 下一栋换另外两色
        return costs[i][c] + min(dfs(i + 1, d) for d in range(3) if d != c)
    return min(dfs(0, c) for c in range(3))
```

**② 递推。** `dfs(i, c)` 换成 `f[i][c]`，出口变成 `f[n]` 全是 `0`，`i` 从大到小填。

```python
def min_cost(costs):
    n = len(costs)
    f = [[0] * 3 for _ in range(n + 1)]   # 出口 dfs(n, c) = 0
    for i in range(n - 1, -1, -1):
        for c in range(3):
            f[i][c] = costs[i][c] + min(f[i + 1][d] for d in range(3) if d != c)
    return min(f[0])
```

**③ 空间优化。** 第 `i` 行只读第 `i + 1` 行，只留一行三个数，从最后一栋往前走。

```python
def min_cost(costs):
    f = [0] * 3                  # f[c]：后面那栋刷 c 时从它到最后的最小花费
    for cost in reversed(costs):
        f = [cost[c] + min(f[d] for d in range(3) if d != c) for c in range(3)]
    return min(f)
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 贪心每栋选最便宜的颜色：会和前一栋冲突，或为眼前省钱而让后面更贵，必须记住上一栋的颜色。
- 另外两种颜色写成 `c-1`、`c+1`：越界，用 `d != c` 过滤更稳。
- 终止条件：`i == n` 返回 `0`，最后一栋只加自己的花费。
- ① 漏了 `@cache`：同一个 `dfs(i, c)` 被反复算，`n = 20` 时 `dfs` 体执行 6291453 次。
- ③ 在原列表上逐色改：`f[1]` 读到刚改过的 `f[0]`，`[[1,5,3],[2,9,4]]` 得 `7`，应为 `5`。

**追问。**
- 颜色数是 `k` 呢？：枚举法 `O(n·k²)`，记住上一栋的最小和次小花费可降到 `O(n·k)`，即 LC 265。

**同模式。** LC 265 粉刷房子 II、LC 1473 粉刷房子 III、LC 1411 给 N x 3 网格图涂色的方案数、LC 198 打家劫舍
