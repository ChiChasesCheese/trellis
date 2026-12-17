---
slug: number-of-zigzag-arrays-i
---
## Q
**LC 3699 锯齿形数组的总数 I**｜Hard

长度 `n` 的数组，每个值在 `[l, r]`，相邻不等，且任意连续三个数不能严格单调（升降交替）。求个数 `mod 10^9+7`。`n, r ≤ 2000`。

## A
**一句话。** 前缀和优化 DP：`dfs(i, v, up)` 是长 `i`、末值为第 `v` 小、最后一步上升 / 下降的个数；上升只能接在下降后且前值更小，所以是上一层一段前缀（或后缀）的和，换成前缀和降到 `O(1)`。

**① 记忆化搜索。**

```python
def zig_zag_arrays(n, l, r):
    MOD = 10**9 + 7
    m = r - l + 1                # 只和值的个数有关
    @cache
    def dfs(i, v, up):           # 长 i，末值第 v 小，最后一步上升(up)/下降
        if i == 1:
            return 1             # 长 1：两种方向都可接
        if up:                   # 上一步是下降，前值 u < v
            return sum(dfs(i - 1, u, False) for u in range(v)) % MOD
        return sum(dfs(i - 1, u, True) for u in range(v + 1, m)) % MOD
    return sum(dfs(n, v, up) for v in range(m)
               for up in (True, False)) % MOD
```

**② 递推。** `dfs(i, v, up)` 换成 `up[i][v]`、`down[i][v]`，出口是第 1 行全 `1`；每格对上一层现求和，`O(m)`。

```python
def zig_zag_arrays(n, l, r):
    MOD = 10**9 + 7
    m = r - l + 1
    up = [[1] * m for _ in range(n + 1)]     # 出口：第 1 行全 1
    down = [[1] * m for _ in range(n + 1)]
    for i in range(2, n + 1):
        for v in range(m):
            up[i][v] = sum(down[i - 1][:v]) % MOD
            down[i][v] = sum(up[i - 1][v + 1:]) % MOD
    return (sum(up[n]) + sum(down[n])) % MOD
```

**③ 前缀和优化。** 每层先对上一层做一遍前缀和，`up[i][v]` 就是 `down[i-1][:v]` 的和，`down[i][v]` 是 `up[i-1][v+1:]` 的和，两项相减 `O(1)`。

```python
def zig_zag_arrays(n, l, r):
    MOD = 10**9 + 7
    m = r - l + 1
    up = [[1] * m for _ in range(n + 1)]     # 出口：第 1 行全 1
    down = [[1] * m for _ in range(n + 1)]
    for i in range(2, n + 1):
        pre = list(accumulate(down[i - 1], initial=0))   # pre[v]：前 v 个的和
        suf = list(accumulate(up[i - 1][::-1], initial=0))   # suf[t]：最大的 t 个的和
        for v in range(m):
            up[i][v] = pre[v] % MOD
            down[i][v] = suf[m - 1 - v] % MOD
    return (sum(up[n]) + sum(down[n])) % MOD
```

**复杂度。** 时间 ① ② `O(n·m²)`，③ `O(n·m)`；空间 `O(n·m)`，`m = r - l + 1`。

**易错点。**
- 转移时对每个 `v` 枚举前一个值（①②）：`O(n·m²)`，`n = m = 2000` 约 `8·10^9`，超时。
- 上升接上升：要求方向交替，`up[i]` 只能从 `down[i-1]` 来，`n=3, l=1, r=3` 得 `2`，应为 `10`。
- ① 递归深度是 `n`：`n` 上千就超过 Python 默认的递归上限，实测 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- `n` 到 `10^9`（LC 3700）？：一层转移是对向量乘一个固定矩阵，矩阵快速幂 `O(m^3 log n)`，`m` 小时可行。
- 能省空间吗？：只用上一层，每层覆盖即可。

**同模式。** LC 376 摆动序列、LC 629 K 个逆序对数组、LC 3700 锯齿形数组的总数 II
