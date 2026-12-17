---
slug: out-of-boundary-paths
---
## Q
**LC 576 出界的路径数**｜Medium

`m×n` 网格里一个球从 `(startRow, startColumn)` 出发，每次可上下左右移动一格，最多移动 `maxMove` 次。求让球出界的路径条数，对 `10⁹+7` 取模。

## A
**一句话。** 记忆化搜索：`dfs(i, j, k)` 是从 `(i, j)` 出发还剩 `k` 步的出界方案数，出界即返回 1，步数用完返回 0，其余是四个方向之和。

**① 记忆化搜索。**

```python
def find_paths(m, n, maxMove, startRow, startColumn):
    MOD = 10**9 + 7
    @cache
    def dfs(i, j, k):            # 从 (i, j) 出发还剩 k 步的出界方案数
        if not (0 <= i < m and 0 <= j < n):
            return 1             # 已出界：这条路径成立
        if k == 0:
            return 0             # 步数用完还在界内
        res = 0
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            res += dfs(a, b, k - 1)
        return res % MOD
    return dfs(startRow, startColumn, maxMove)
```

**② 递推。** `dfs(i, j, k)` 换成 `f[k][i][j]`，出口变成第 0 层全是 `0`，邻居出界时直接加 `1`，`k` 从小到大填。

```python
def find_paths(m, n, maxMove, startRow, startColumn):
    MOD = 10**9 + 7
    f = [[[0] * n for _ in range(m)] for _ in range(maxMove + 1)]
    for k in range(1, maxMove + 1):      # 出口 dfs(i, j, 0) = 0
        for i in range(m):
            for j in range(n):
                for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                    if 0 <= a < m and 0 <= b < n:
                        f[k][i][j] += f[k - 1][a][b]
                    else:
                        f[k][i][j] += 1          # 走出界：一条路径
                f[k][i][j] %= MOD
    return f[maxMove][startRow][startColumn]
```

**③ 空间优化。** 第 `k` 层只读第 `k - 1` 层：每步生成一张新表。

```python
def find_paths(m, n, maxMove, startRow, startColumn):
    MOD = 10**9 + 7
    f = [[0] * n for _ in range(m)]      # 剩 0 步
    for _ in range(maxMove):
        g = [[0] * n for _ in range(m)]  # 新表，旧表 f 不能被覆盖
        for i in range(m):
            for j in range(n):
                for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                    if 0 <= a < m and 0 <= b < n:
                        g[i][j] += f[a][b]
                    else:
                        g[i][j] += 1
                g[i][j] %= MOD
        f = g
    return f[startRow][startColumn]
```

**复杂度。** 时间 `O(m·n·maxMove)`；空间 ① ② `O(m·n·maxMove)`，③ `O(m·n)`。

**易错点。**
- 先判步数再判出界：出界发生在最后一步时也要计 1，必须先判出界。
- 出界后继续搜索：出界就结束，不能再从界外走。
- 忘了取模：路径数增长很快，每次相加后取模。
- ③ 在旧表上清零重算（不开 `g`）：同一步里已更新的格子被邻居读到，`m = 2`、`n = 2`、`maxMove = 2`、起点 `(0, 0)` 得 `10`，应为 `6`。

**追问。**
- 求概率而非条数？：每步每个方向乘 `1/4`，如骑士概率那题。

**同模式。** LC 688 骑士在棋盘上的概率、LC 935 骑士拨号器、LC 62 不同路径、LC 1220 统计元音字母序列的数目
