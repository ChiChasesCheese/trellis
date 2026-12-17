---
slug: painting-a-grid-with-three-different-colors
---
## Q
**LC 1931 用三种不同颜色为网格涂色**｜Hard

`m × n` 的网格（`m ≤ 5`，`n ≤ 1000`），每格涂红、绿、蓝之一，相邻格（上下左右）颜色必须不同。返回涂色方案数，对 `10^9 + 7` 取模。

## A
**一句话。** 按列做 DP：先枚举单列所有合法涂法（竖向不相邻同色，至多 48 种），两列相容当且仅当同一行颜色不同；`dfs(i, c)` 是前 `i` 列、第 `i` 列涂成 `c` 的方案数，从相容的上一列转来。

**图解。** 单列状态是一个长度 `m` 的颜色串，左右两列相容就连一条边，每加一列就沿边累加方案数。

```mermaid
flowchart TB
    c0["列 RGR"] -->|"每行颜色都不同"| c1["列 GRG"]
    c0 -->|相容| c2["列 GBG"]
    c1 -->|相容| c3["列 RGR"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class c1,c2 hot
```

**预处理（三种写法共用）。**

```python
def prepare(m):
    cols = [c for c in product(range(3), repeat=m)
            if all(c[i] != c[i + 1] for i in range(m - 1))]
    ok = {c: [d for d in cols
              if all(x != y for x, y in zip(c, d))]
          for c in cols}         # 能放在 c 旁边的列
    return cols, ok
```

**① 记忆化搜索。**

```python
def color_the_grid(m, n):
    MOD = 10 ** 9 + 7
    cols, ok = prepare(m)
    @cache
    def dfs(i, c):               # 前 i 列、第 i 列涂成 c 的方案数
        if i == 1:
            return 1             # 只有一列：每种合法涂法 1 种
        return sum(dfs(i - 1, d) for d in ok[c]) % MOD   # 上一列是相容的 d
    return sum(dfs(n, c) for c in cols) % MOD
```

**② 递推。** `dfs(i, c)` 换成 `f[i][c]`，出口是第 1 列全为 `1`，`i` 从小到大填。

```python
def color_the_grid(m, n):
    MOD = 10 ** 9 + 7
    cols, ok = prepare(m)
    f = [dict.fromkeys(cols, 0) for _ in range(n + 1)]
    f[1] = dict.fromkeys(cols, 1)          # 出口 dfs(1, c) = 1
    for i in range(2, n + 1):
        for c in cols:
            f[i][c] = sum(f[i - 1][d] for d in ok[c]) % MOD
    return sum(f[n].values()) % MOD
```

**③ 空间优化。** 第 `i` 列只读第 `i - 1` 列，只留当前一列。

```python
def color_the_grid(m, n):
    MOD = 10 ** 9 + 7
    cols, ok = prepare(m)
    f = dict.fromkeys(cols, 1)
    for _ in range(n - 1):
        f = {c: sum(f[d] for d in ok[c]) % MOD
             for c in cols}
    return sum(f.values()) % MOD
```

**复杂度。** 时间 `O(S^2 m + n S^2)`（`S ≤ 48` 为单列状态数）；空间 ① ② `O(nS + S^2)`，③ `O(S^2)`。

**易错点。**
- 列内合法性不查：同一列的相邻格必须不同，列间则逐行比较；漏掉列内检查，`m = 2`、`n = 1` 得 `9`，应为 `6`。
- 最后求和忘了取模：`m = 5`、`n = 1000` 得 `14408208546`，应为 `408208448`。
- ① 递归深度是 `n`：`n = 1000` 报 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 怎样更快？：状态转移是固定的 `S × S` 矩阵，用矩阵快速幂可做到 `O(S^3 log n)`。
- 与 LC 1411 的关系？：那题 `m = 3` 的特例，状态只有 12 种。

**同模式。** LC 1411 给 N x 3 网格图涂色的方案数、LC 1349 参加考试的最大学生数、LC 935 骑士拨号器、LC 576 出界的路径数
