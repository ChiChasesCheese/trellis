---
slug: perfect-squares
---
## Q
**LC 279 完全平方数**｜Medium

给整数 `n`，求和为 `n` 的完全平方数的最少个数（同一个数可重复使用）。

## A
**一句话。** 把 `1², 2², 3², …` 当作硬币的完全背包：`dfs(i, j)` 是只用前 `i` 个平方数凑 `j` 的最少个数，再用一个 `i²` 递归到 `dfs(i, j - i²)`。

**① 记忆化搜索。**

```python
def num_squares(n):
    @cache
    def dfs(i, j):               # 只用 1², …, i² 凑 j 的最少个数
        if i == 0:
            return 0 if j == 0 else inf     # 没有平方数：只凑得出 0
        res = dfs(i - 1, j)                 # 不用 i²
        if j >= i * i:
            res = min(res, dfs(i, j - i * i) + 1)   # 再用一个 i²：i 不变
        return res
    return dfs(isqrt(n), n)      # isqrt(n)：不超过 n 的最大平方数的底
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行：只有 `f[0][0] = 0`，其余 `inf`。

```python
def num_squares(n):
    r = isqrt(n)
    f = [[inf] * (n + 1) for _ in range(r + 1)]
    f[0][0] = 0                  # 出口 dfs(0, 0) = 0
    for i in range(1, r + 1):
        for j in range(n + 1):
            f[i][j] = f[i - 1][j]                # 不用 i²
            if j >= i * i:
                f[i][j] = min(f[i][j], f[i][j - i * i] + 1)   # 再用一个：读本行
    return f[r][n]
```

**③ 空间优化。** 压成一行，`j` 正序：算 `f[j]` 时 `f[j - i²]` 已经是本行的值，所以同一个平方数能重复用。

```python
def num_squares(n):
    f = [0] + [inf] * n
    for i in range(1, isqrt(n) + 1):
        for j in range(i * i, n + 1):      # 正序：同一个平方数可重复用
            f[j] = min(f[j], f[j - i * i] + 1)
    return f[n]
```

**复杂度。** 时间 `O(n√n)`；空间 ① ② `O(n√n)`，③ `O(n)`。

**易错点。**
- 贪心取最大平方数：`12` 得 `9+1+1+1` 共 `4` 个，应为 `3`（`4+4+4`）。
- 用 `int(n ** 0.5)` 开方：大数上浮点误差会差 `1`，用 `isqrt`。
- `f[0][0]` 写成 `inf`：任何完全平方数都凑不出来。
- ① 递归深度可到 `n`（全用 `1²`）：`n = 2000` 抛 `RecursionError`，提交时用 ③。

**追问。**
- 有更快的做法吗？：四平方和定理，答案至多 `4`；去掉因子 `4` 后模 `8` 余 `7` 则为 `4`，否则按是否为平方数、两平方和判 `1`、`2`、`3`，`O(√n)`。
- BFS 怎么做？：从 `n` 每层减一个平方数，第一次到 `0` 的层数即答案，每层用集合去重。

**同模式。** LC 322 零钱兑换、LC 518 零钱兑换 II、LC 377 组合总和 IV、LC 139 单词拆分
