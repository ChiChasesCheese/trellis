---
slug: knight-probability-in-chessboard
---
## Q
**LC 688 骑士在棋盘上的概率**｜Medium

`n×n` 的棋盘上，骑士从 `(row, column)` 出发，每步等概率地（各 `1/8`）选 8 种走法之一，即使会走出棋盘也照走，共走 `k` 步，或走出棋盘就停。求走完 `k` 步后仍在棋盘上的概率。

## A
**一句话。** `dfs(left, r, c)` 是从 `(r, c)` 还要走 `left` 步仍在棋盘内的概率，等于 8 个方向的 `dfs(left - 1, …)` 之和除以 8；出界为 0，没步数了为 1。

**图解。** 每走一步概率拆成 8 份，各自递归。

```mermaid
flowchart TB
    a["当前格，剩 left 步"] -->|"8 个方向各 1/8"| b["8 邻格，剩 left-1"]
    b -->|"出界"| z["0"]
    b -->|"剩 0 步且在盘内"| o["1"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class a hot
```

**① 记忆化搜索。**

```python
def knight_probability(n, k, row, column):
    moves = ((1, 2), (2, 1), (-1, 2), (-2, 1),
             (1, -2), (2, -1), (-1, -2), (-2, -1))
    @cache
    def dfs(left, r, c):         # 还剩 left 步，仍在盘内的概率
        if not (0 <= r < n and 0 <= c < n):
            return 0.0           # 已出界
        if left == 0:
            return 1.0           # 走完且在盘内
        return sum(dfs(left - 1, r + dr, c + dc)
                   for dr, dc in moves) / 8
    return dfs(k, row, column)
```

**② 递推。** `dfs(left, r, c)` 换成 `f[left][r][c]`，出口变成 `left = 0` 那一层：盘内全是 `1`；出界的邻格不进求和（贡献 `0`）；`left` 从小到大填。

```python
def knight_probability(n, k, row, column):
    moves = ((1, 2), (2, 1), (-1, 2), (-2, 1),
             (1, -2), (2, -1), (-1, -2), (-2, -1))
    f = [[[0.0] * n for _ in range(n)] for _ in range(k + 1)]
    for r in range(n):
        for c in range(n):
            f[0][r][c] = 1.0     # 出口 dfs(0, r, c) = 1
    for left in range(1, k + 1):
        for r in range(n):
            for c in range(n):
                for dr, dc in moves:
                    if 0 <= r + dr < n and 0 <= c + dc < n:   # 出界贡献 0
                        f[left][r][c] += f[left - 1][r + dr][c + dc] / 8
    return f[k][row][column]
```

**③ 空间优化。** `f[left]` 只读 `f[left - 1]`：每步新建一层 `g`，算完换掉旧层，只留两层。

```python
def knight_probability(n, k, row, column):
    moves = ((1, 2), (2, 1), (-1, 2), (-2, 1),
             (1, -2), (2, -1), (-1, -2), (-2, -1))
    f = [[1.0] * n for _ in range(n)]     # 出口 left = 0
    for _ in range(k):
        g = [[0.0] * n for _ in range(n)]
        for r in range(n):
            for c in range(n):
                for dr, dc in moves:
                    if 0 <= r + dr < n and 0 <= c + dc < n:
                        g[r][c] += f[r + dr][c + dc] / 8
        f = g
    return f[row][column]
```

**复杂度。** 时间 `O(k·n²)`；空间 ① ② `O(k·n²)`，③ `O(n²)`。

**易错点。**
- 先判步数再判出界：步数为 0 时如果已经在界外，应为 0，所以先判出界。
- 概率相加忘了除以 8：每个方向概率是 `1/8`，`n = 3, k = 2, (0, 0)` 得 `4.0`，应为 `0.0625`。
- 统计「走法数」再除以 `8^k`：数字会很大，直接传概率更稳。
- ③ 里不新建 `g`、原地改 `f`：同一层的格子读到已被本层改过的值，`n = 3, k = 2, (0, 0)` 得 `0.02734375`，应为 `0.0625`。

**追问。**
- 想从起点向前推？：`dp[step][r][c]` 为 `step` 步后在 `(r, c)` 且从未出界的概率，最后对整盘求和；与 ② 方向相反，结果相同。
- 和「出界的路径数」的关系？：同一类格子上的计数 DP，一个数出界，一个数留在界内。

**同模式。** LC 576 出界的路径数、LC 935 骑士拨号器、LC 837 新 21 点、LC 1220 统计元音字母序列的数目
