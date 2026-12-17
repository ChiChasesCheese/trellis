---
slug: super-egg-drop
---
## Q
**LC 887 鸡蛋掉落**｜Hard

`k` 枚鸡蛋、`n` 层楼，存在临界层 `f`，求最坏情况下确定 `f` 的最少操作次数。

## A
**一句话。** 倒过来问：`dfs(m, j)` 是 `m` 次操作、`j` 枚蛋最多能确定几层，`dfs(m, j) = dfs(m - 1, j - 1) + dfs(m - 1, j) + 1`，`m` 从 0 起加到 `>= n`。

**① 记忆化搜索。**

```python
def super_egg_drop(k, n):
    @cache
    def dfs(m, j):               # m 次操作、j 枚蛋最多能确定的层数
        if m == 0 or j == 0:
            return 0             # 没有操作或没有蛋：什么也确定不了
        # 碎了 + 没碎 + 被扔的这一层
        return dfs(m - 1, j - 1) + dfs(m - 1, j) + 1
    m = 0
    while dfs(m, k) < n:
        m += 1
    return m
```

**② 递推。** `dfs(m, j)` 换成 `f[m][j]`，出口变成第 0 行和第 0 列，一行一行加，直到 `f[m][k] >= n`。

```python
def super_egg_drop(k, n):
    f = [[0] * (k + 1)]          # 出口 dfs(0, j) = 0
    while f[-1][k] < n:
        m = len(f)
        f.append([0] * (k + 1))  # f[m][0] = 0：出口 dfs(m, 0) = 0
        for j in range(1, k + 1):
            f[m][j] = f[m - 1][j - 1] + f[m - 1][j] + 1
    return len(f) - 1
```

**③ 空间优化。** 第 `m` 行只读第 `m - 1` 行，`j` 倒序，`f[j - 1]` 还没被本行改过。

```python
def super_egg_drop(k, n):
    f = [0] * (k + 1)            # f[j]：当前 m 次操作、j 枚蛋能确定的层数
    m = 0
    while f[k] < n:
        m += 1
        for j in range(k, 0, -1):    # 倒序：f[j - 1] 还是上一次操作的值
            f[j] += f[j - 1] + 1
    return m
```

**复杂度。** 时间 `O(k·m)`（`m` 为答案）；空间 ① ② `O(k·m)`，③ `O(k)`。

**易错点。**
- 当二分查找：`k=2`、`n=100` 得 `50`，应为 `14`；蛋少时靠递减步长。
- ② 转移读本行 `f[m][j-1]`：同一次操作用了两次，`k=3`、`n=14` 得 `3`，应为 `4`。
- 漏掉 `+ 1`：表全是 `0`，`while` 永不结束。
- ③ `j` 正序：`f[j - 1]` 已是本次操作的值，`k=3`、`n=14` 得 `3`，应为 `4`。

**追问。**
- 蛋足够多时？：退化为二分，答案 `ceil(log2(n+1))`，可先 `k = min(k, n.bit_length())`。
- `n` 到 `10^18`？：`f(m,k) = Σ C(m,i)`（`i=1..k`），对 `m` 二分。

**同模式。** LC 1884 鸡蛋掉落两枚鸡蛋、LC 375 猜数字大小 II、LC 410 分割数组的最大值、LC 1140 石子游戏 II
