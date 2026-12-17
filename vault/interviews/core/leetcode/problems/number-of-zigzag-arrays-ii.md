---
slug: number-of-zigzag-arrays-ii
---
## Q
**LC 3700 锯齿形数组的总数 II**｜Hard

给整数 `n`、`l`、`r`，构造长度为 `n` 的整数数组，元素在 `[l, r]` 内，相邻元素不相等且整个数组"锯齿"（升降交替，每三个相邻元素中间的一个是峰或谷）。求这样的数组数，对 `10^9 + 7` 取模，`n` 最大 `10^9`，`r - l` 不超过 `74`。

## A
**一句话。** 矩阵快速幂优化 DP：设 `dfs(i, v)` 为长度 `i`、以第 `v` 小的值结尾且最后一步是上升的方案数，下降的方案由镜像对称得到；转移是固定的 `m × m` 矩阵（`m = r - l + 1`），按定义写要走 `n` 步，用矩阵快速幂跳到第 `n` 步，答案乘 `2`。

```mermaid
flowchart TD
    A["初始全 1 向量"] --> B["每步固定矩阵转移"]
    B --> C["矩阵快速幂跳 n-1 步"]
    C --> D["答案 2 倍总和"]
```

**① 记忆化搜索。**

```python
def zig_zag_arrays(n, l, r):
    MOD = 10 ** 9 + 7
    m = r - l + 1
    @cache
    def dfs(i, v):               # 长 i、末值第 v 小、最后一步是上升
        if i == 1:
            return 1
        # 前一步是下降，值 u < v；镜像后下降等价于上升，
        # u 变成 m-1-u，所以对 w = m-1-u > m-1-v 求和
        return sum(dfs(i - 1, w) for w in range(m - v, m)) % MOD
    return 2 * sum(dfs(n, v) for v in range(m)) % MOD   # 乘 2：先降的镜像
```

**② 递推。** `dfs(i, v)` 换成 `f[i][v]`，出口是第 1 行全 `1`，`i` 从小到大填；每格对上一行现求和，`O(m)`。

```python
def zig_zag_arrays(n, l, r):
    MOD = 10 ** 9 + 7
    m = r - l + 1
    f = [[1] * m for _ in range(n + 1)]      # 出口：第 1 行全 1
    for i in range(2, n + 1):
        for v in range(m):
            f[i][v] = sum(f[i - 1][m - v:]) % MOD
    return 2 * sum(f[n]) % MOD
```

**③ 矩阵快速幂。** 每步的转移都是同一个 `m × m` 矩阵 `A`：`A[v][w] = 1` 当且仅当 `w > m-1-v`，向量乘 `n - 1` 次就是 `A^(n-1)`，快速幂只做 `log n` 轮。

```python
def zig_zag_arrays(n, l, r):
    MOD = 10 ** 9 + 7
    m = r - l + 1
    A = [[1 if w > m - 1 - v else 0 for w in range(m)]
         for v in range(m)]

    def mul(X, Y):
        Yt = list(zip(*Y))
        return [[sum(a * b for a, b in zip(row, col)) % MOD
                 for col in Yt] for row in X]

    vec = [[1] for _ in range(m)]            # 长 1：每个值一种
    p = n - 1
    while p:                                 # 快速幂：log n 轮
        if p & 1:
            vec = mul(A, vec)
        A = mul(A, A)
        p >>= 1
    return 2 * sum(x[0] for x in vec) % MOD
```

**复杂度。** 时间 ① ② `O(n·m²)`，③ `O(m³ log n)`；空间 ① ② `O(n·m)`，③ `O(m²)`。

**易错点。**
- 按 `n` 做 DP（①②）：`n` 到 `10^9`，只能矩阵快速幂。
- 忘了乘 `2`：先升和先降两种起手对称，各占一半，`n=3, l=1, r=3` 得 `5`，应为 `10`。
- 状态同时存升降两个向量：用镜像只存一个，矩阵小一半。

**追问。**
- 为什么能用镜像？：把每个值 `v` 换成 `m-1-v`，上升的数组变成下降的数组，个数相同。

**同模式。** LC 376 摆动序列、LC 629 K 个逆序对数组、LC 3699 锯齿形数组的总数 I
