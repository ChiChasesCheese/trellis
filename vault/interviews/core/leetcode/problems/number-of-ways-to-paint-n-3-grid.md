---
slug: number-of-ways-to-paint-n-3-grid
---
## Q
**LC 1411 给 N x 3 网格图涂色的方案数**｜Hard

`n × 3` 网格用红黄绿三色涂色，上下左右相邻格颜色不同，求方案数，对 `10^9+7` 取余。

## A
**一句话。** 一行只有两类：两端同色的 `ABA`（6 种）和三色全不同的 `ABC`（6 种）；下一行接在 `ABA` 后有 3 种 `ABA`、2 种 `ABC`，接在 `ABC` 后各有 2 种。`dfs(i, t)` 是前 `i` 行、第 `i` 行是 `t` 类的方案数，按两类递推。

**图解。** 箭头上是「一行接一行」的方案数，只要记两类的个数。

```mermaid
flowchart TB
    A["ABA 型（6 种）"] -->|"3 种"| A
    A -->|"2 种"| B["ABC 型（6 种）"]
    B -->|"2 种"| A
    B -->|"2 种"| B
```

**① 记忆化搜索。**

```python
def num_of_ways(n):
    MOD = 10**9 + 7
    @cache
    def dfs(i, t):               # 前 i 行、第 i 行是 t 类的方案数
        if i == 1:               # t = 0：ABA 型，t = 1：ABC 型
            return 6             # 第一行每类 6 种
        if t == 0:               # 上一行 ABA 来 3 种，ABC 来 2 种
            return (3 * dfs(i - 1, 0) + 2 * dfs(i - 1, 1)) % MOD
        return (2 * dfs(i - 1, 0) + 2 * dfs(i - 1, 1)) % MOD
    return (dfs(n, 0) + dfs(n, 1)) % MOD
```

**② 递推。** `dfs(i, t)` 换成 `f[i][t]`，出口是第 1 行 `f[1] = [6, 6]`，`i` 从小到大填。

```python
def num_of_ways(n):
    MOD = 10**9 + 7
    f = [[0, 0] for _ in range(n + 1)]
    f[1] = [6, 6]                # 出口 dfs(1, t) = 6
    for i in range(2, n + 1):
        f[i][0] = (3 * f[i - 1][0] + 2 * f[i - 1][1]) % MOD
        f[i][1] = (2 * f[i - 1][0] + 2 * f[i - 1][1]) % MOD
    return (f[n][0] + f[n][1]) % MOD
```

**③ 空间优化。** 第 `i` 行只读第 `i - 1` 行，压成两个变量。

```python
def num_of_ways(n):
    MOD = 10**9 + 7
    aba, abc = 6, 6            # 两端同色 / 三色全不同
    for _ in range(n - 1):
        aba, abc = ((3 * aba + 2 * abc) % MOD,
                    (2 * aba + 2 * abc) % MOD)
    return (aba + abc) % MOD
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 先算出新的 `aba` 再用它算 `abc`：③ 里两者要同时更新，用元组赋值，`n = 2` 得 `102`，应为 `54`。
- 以为只有 6 种行：`ABA` 型也合法（两端不相邻），一行共 12 种，只数 `ABC` 型时 `n = 1` 得 `6`，应为 `12`。
- ① 递归深度是 `n`：`n = 5000` 超过 Python 默认递归上限，报 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 系数怎么来的？：固定上一行，枚举下一行 12 种里与它每列都不同的，按类型数一遍即可。
- 列数 `m` 变大？：状态是一行的 `3^m` 种合法涂法，做状压 DP，就是 LC 1931。

**同模式。** LC 70 爬楼梯、LC 1931 用三种不同颜色为网格涂色、LC 256 粉刷房子
