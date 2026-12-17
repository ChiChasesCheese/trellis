---
slug: number-of-paths-with-max-score
---
## Q
**LC 1301 最大得分的路径数目**｜Hard

正方形棋盘，从右下角 `S` 出发，每步向上、向左或向左上走一格，到左上角 `E`。数字格加分，`X` 是障碍。求最大得分，以及得到最大得分的路径数（对 `1e9+7` 取模）；到不了返回 `[0, 0]`。

## A
**一句话。** `dfs(i, j)` 是从 `board[i-1][j-1]` 走到 `E` 的 `(最大得分, 方案数)`：从上、左、左上三个去向取得分最大者，方案数把得分等于最大的去向相加，再加本格分数。

**① 记忆化搜索。**

```python
def paths_with_max_score(board):
    MOD = 10 ** 9 + 7
    n = len(board)
    @cache
    def dfs(i, j):               # 从 board[i-1][j-1] 到 E 的 (最大得分, 方案数)，-1 不可达
        if i == 0 or j == 0 or board[i - 1][j - 1] == "X":
            return -1, 0         # 出界或障碍
        if i == j == 1:
            return 0, 1          # E
        src = [dfs(i - 1, j), dfs(i, j - 1), dfs(i - 1, j - 1)]
        best = max(s for s, _ in src)
        if best < 0:
            return -1, 0         # 三个去向都不可达
        ways = sum(c for s, c in src if s == best) % MOD   # 只加得分最大的去向
        ch = board[i - 1][j - 1]
        return best + (0 if ch == "S" else int(ch)), ways
    s, c = dfs(n, n)
    return [s, c] if s >= 0 else [0, 0]
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行、第 0 列和 `f[1][1]`；`i`、`j` 从小到大填。

```python
def paths_with_max_score(board):
    MOD = 10 ** 9 + 7
    n = len(board)
    f = [[(-1, 0)] * (n + 1) for _ in range(n + 1)]   # 出口：第 0 行、第 0 列不可达
    for i in range(1, n + 1):
        for j in range(1, n + 1):
            ch = board[i - 1][j - 1]
            if ch == "X":
                continue
            if i == j == 1:
                f[i][j] = (0, 1)          # 出口 dfs(1, 1) = (0, 1)
                continue
            src = [f[i - 1][j], f[i][j - 1], f[i - 1][j - 1]]
            best = max(s for s, _ in src)
            if best < 0:
                continue                  # 三个去向都不可达
            ways = sum(c for s, c in src if s == best) % MOD
            f[i][j] = (best + (0 if ch == "S" else int(ch)), ways)
    s, c = f[n][n]
    return [s, c] if s >= 0 else [0, 0]
```

**③ 空间优化。** 每格读上、左、左上三格，压成一行：`f[j]` 没覆盖前是上一行，`f[j - 1]` 已是本行，左上角用 `pre` 在覆盖前存下；障碍格要清成不可达。

```python
def paths_with_max_score(board):
    MOD = 10 ** 9 + 7
    n = len(board)
    f = [(-1, 0)] * (n + 1)       # f[j]：还没覆盖时是上一行的值
    for i in range(1, n + 1):
        pre = f[0]                # 左上角 f[i-1][j-1]
        for j in range(1, n + 1):
            tmp = f[j]            # 覆盖前存下：它是下一格的左上角
            ch = board[i - 1][j - 1]
            if ch == "X":
                f[j] = (-1, 0)    # 障碍：别留着上一行的值
            elif i == j == 1:
                f[j] = (0, 1)
            else:
                src = [f[j], f[j - 1], pre]
                best = max(s for s, _ in src)
                if best < 0:
                    f[j] = (-1, 0)
                else:
                    ways = sum(c for s, c in src if s == best) % MOD
                    f[j] = (best + (0 if ch == "S" else int(ch)), ways)
            pre = tmp
    s, c = f[n]
    return [s, c] if s >= 0 else [0, 0]
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 只保留得分不记方案数：最大得分相同的去向要把方案数相加，得分小的去向方案数不算。
- 用 `0` 表示不可达：得分可以是 `0`（只有 `E`、`S`），要用 `-1` 区分不可达。
- 起点、终点当成数字：`S`、`E` 的分数为 `0`，要单独处理，不能 `int("E")`。
- ③ 障碍格不清成 `(-1, 0)`：它还留着上一行的值，被当成能走，`["EX","XS"]` 得 `[0,2]`，应为 `[0,1]`。

**同模式。** LC 62 不同路径、LC 63 不同路径 II
