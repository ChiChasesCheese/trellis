---
slug: number-of-ways-to-stay-in-the-same-place-after-some-steps
---
## Q
**LC 1269 停在原地的方案数**｜Hard

长度为 `arrLen` 的数组，指针从下标 `0` 出发。每步可向左、向右移动一格或原地不动，不能出界。求恰好 `steps` 步后指针回到 `0` 的方案数（对 `1e9+7` 取模）。

## A
**一句话。** `dfs(t, j)` 是走 `t` 步停在 `j` 的方案数，来自上一步的 `j - 1`、`j`、`j + 1`；位置只需保留到 `steps // 2`（走太远回不来）。

**① 记忆化搜索。**

```python
def num_ways(steps, arr_len):
    MOD = 10 ** 9 + 7
    n = min(arr_len, steps // 2 + 1)      # 走太远就回不来了
    @cache
    def dfs(t, j):               # 走 t 步后停在 j 的方案数
        if j < 0 or j >= n:
            return 0             # 出界
        if t == 0:
            return 1 if j == 0 else 0     # 0 步：只停在原点
        # 上一步在原地、左边、右边
        return (dfs(t - 1, j) + dfs(t - 1, j - 1) + dfs(t - 1, j + 1)) % MOD
    return dfs(steps, 0)
```

**② 递推。** `dfs(t, j)` 换成 `f[t][j]`，出口变成第 0 行，出界的邻居不加，`t` 从小到大填。

```python
def num_ways(steps, arr_len):
    MOD = 10 ** 9 + 7
    n = min(arr_len, steps // 2 + 1)
    f = [[0] * n for _ in range(steps + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1，其余是 0
    for t in range(1, steps + 1):
        for j in range(n):
            f[t][j] = f[t - 1][j]             # 原地
            if j > 0:
                f[t][j] += f[t - 1][j - 1]    # 从左边来
            if j + 1 < n:
                f[t][j] += f[t - 1][j + 1]    # 从右边来
            f[t][j] %= MOD
    return f[steps][0]
```

**③ 空间优化。** 第 `t` 行只读第 `t - 1` 行：每步生成一个新列表。

```python
def num_ways(steps, arr_len):
    MOD = 10 ** 9 + 7
    n = min(arr_len, steps // 2 + 1)
    f = [1] + [0] * (n - 1)
    for _ in range(steps):
        # 整体生成新列表，旧行才不会被覆盖
        f = [(f[j]
              + (f[j - 1] if j > 0 else 0)
              + (f[j + 1] if j + 1 < n else 0)) % MOD
             for j in range(n)]
    return f[0]
```

**复杂度。** 时间 `O(steps · min(arrLen, steps/2))`；空间 ① ② `O(steps · min(arrLen, steps/2))`，③ `O(min(arrLen, steps/2))`。

**易错点。**
- 位置维度开到 `arrLen`：`arrLen` 可达 `10^6`，会超时爆内存，只需到 `steps // 2`。
- 忘了出界判断：`j - 1` 要检查 `j > 0`，`j + 1` 要检查 `j + 1 < n`。
- 只取模一次：每个格子累加三项后立刻取模，避免大整数拖慢。
- ① 漏了 `@cache`：同一个 `dfs(t, j)` 被反复算，`steps = 12` 时 `dfs` 体执行 223384 次。
- ③ 在原列表上逐格改：`f[j - 1]` 读到本步刚改的值，`steps = 3`、`arrLen = 2` 得 `5`，应为 `4`。

**追问。**
- 为什么只需 `steps // 2` 个位置？：走出去还要走回来，最远只能到 `steps // 2`。

**同模式。** LC 70 爬楼梯、LC 62 不同路径、LC 576 出界的路径数
