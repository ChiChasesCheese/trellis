---
slug: tt-ring-walk-count
---
## Q
**圆环上走 n 步回到原点的方案数**｜Medium

环上 `10` 个点（编号 `0` 到 `9`），从 `0` 出发，每步顺时针或逆时针走一格。求恰好 `n` 步回到 `0` 的走法数，对 `10^9 + 7` 取模。例：`n = 2` → `2`，`n = 4` → `6`。

## A
**一句话。** 动态规划：`dfs(t, p)` 是走 `t` 步后停在 `p` 的走法数，等于上一步停在 `p - 1` 与 `p + 1` 的走法数之和（环取模），答案是 `dfs(n, 0)`。

**① 记忆化搜索。**

```python
def ring_walks(n, size=10, mod=10**9 + 7):
    @cache
    def dfs(t, p):               # 走 t 步后停在 p 的走法数
        if t == 0:
            return 1 if p == 0 else 0     # 0 步：只停在原点
        # 上一步在左邻或右邻；% size 让 0 和 size - 1 首尾相接
        return (dfs(t - 1, (p - 1) % size) + dfs(t - 1, (p + 1) % size)) % mod
    return dfs(n, 0)
```

**② 递推。** `dfs(t, p)` 换成 `f[t][p]`，出口变成第 0 行，`t` 从小到大填。

```python
def ring_walks(n, size=10, mod=10**9 + 7):
    f = [[0] * size for _ in range(n + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1，其余是 0
    for t in range(1, n + 1):
        for p in range(size):
            # p = 0 时 p - 1 是 -1，Python 自动绕到末尾
            f[t][p] = (f[t - 1][p - 1] + f[t - 1][(p + 1) % size]) % mod
    return f[n][0]
```

**③ 空间优化。** 第 `t` 行只读第 `t - 1` 行：每步生成一个新列表。

```python
def ring_walks(n, size=10, mod=10**9 + 7):
    f = [1] + [0] * (size - 1)
    for _ in range(n):
        # 整体生成新列表，旧行才不会被覆盖
        f = [(f[p - 1] + f[(p + 1) % size]) % mod for p in range(size)]
    return f[0]
```

**复杂度。** 时间 `O(10n)`；空间 ① ② `O(10n)`，③ `O(10)`。

**易错点。**
- ③ 更新时覆盖旧数组：原地改会让后面的 `p` 读到本步新值，`n = 2` 得 `0`，应为 `2`。
- `(p + 1)` 忘了取模：`p = 9` 时下标越界；C++/Java 里 `p - 1` 还要写 `(p - 1 + size) % size`。
- ① 里写 `dfs(t - 1, p - 1)` 不取模：下标一路减成负数，`size = 3`、`n = 3` 得 `1`，应为 `2`。
- ① 递归深度等于 `n`：`n = 1000` 报 `RecursionError`，提交时用 ②。

**追问。**
- `n` 到 `10^18`？：转移是固定的 `10 x 10` 矩阵，用矩阵快速幂。
- 有没有闭式？：顺时针 `j` 步使净位移 `2j - n` 是 `10` 的倍数，答案是对这些 `j` 的 `C(n, j)` 求和。

**同模式。** LC 70 爬楼梯、LC 576 出界的路径数、LC 1269 停在原地的方案数、LC 935 骑士拨号器
