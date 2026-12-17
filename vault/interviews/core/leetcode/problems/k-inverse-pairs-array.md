---
slug: k-inverse-pairs-array
---
## Q
**LC 629 K 个逆序对数组**｜Hard

求 `1..n` 的排列中恰有 `k` 个逆序对的个数（`n, k <= 1000`），对 `10^9+7` 取余。

## A
**一句话。** 前缀和优化 DP：`dfs(i, j)` 是 `1..i` 的排列中恰有 `j` 个逆序对的个数；把最大的 `i` 放进 `1..i-1` 的排列，放在倒数第 `t` 个位置新增 `t` 个逆序对（`0 <= t <= i-1`），所以 `dfs(i, j) = Σ dfs(i-1, j-t)`，是上一行 `j-i+1 .. j` 的窗口和，边扫边维护。

**① 记忆化搜索。**

```python
def k_inverse_pairs(n, k):
    MOD = 10**9 + 7
    @cache
    def dfs(i, j):               # 1..i 的排列中恰有 j 个逆序对的个数
        if i == 0:
            return 1 if j == 0 else 0
        # i 放在倒数第 t 个位置，新增 t 个逆序对
        return sum(dfs(i - 1, j - t)
                   for t in range(min(i - 1, j) + 1)) % MOD
    return dfs(n, k)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行：只有 `f[0][0] = 1`；每格对上一行现求和，`O(i)`。

```python
def k_inverse_pairs(n, k):
    MOD = 10**9 + 7
    f = [[0] * (k + 1) for _ in range(n + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1
    for i in range(1, n + 1):
        for j in range(k + 1):
            f[i][j] = sum(f[i - 1][j - t]
                          for t in range(min(i - 1, j) + 1)) % MOD
    return f[n][k]
```

**③ 前缀和优化。** 窗口 `f[i-1][j-i+1 .. j]` 随 `j` 右移：加进 `f[i-1][j]`，移出 `f[i-1][j-i]`，每格 `O(1)`。

```python
def k_inverse_pairs(n, k):
    MOD = 10**9 + 7
    f = [[0] * (k + 1) for _ in range(n + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1
    for i in range(1, n + 1):
        win = 0                  # f[i-1][j-i+1 .. j] 的和
        for j in range(k + 1):
            win += f[i - 1][j]
            if j >= i:
                win -= f[i - 1][j - i]   # 移出窗口
            f[i][j] = win % MOD
    return f[n][k]
```

**复杂度。** 时间 ① ② `O(n²k)`，③ `O(nk)`；空间 `O(nk)`。

**易错点。**
- 窗口宽度写成 `i+1`：新增逆序对只有 `0..i-1` 共 `i` 种，`n=3, k=1` 得 `3`，应为 `2`。
- ③ 漏掉移出窗口那一项：`n=3, k=3` 得 `10`，应为 `1`。
- ① 递归深度是 `n`：`n=1000` 超过 Python 默认的递归上限，实测 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 为什么插入最大的数而不是最小的？：插最大数时它和后面每个数都构成逆序对，新增个数只看位置，与原排列无关。
- 只求 `k <= n(n-1)/2` 以外？：`k` 超过 `n(n-1)/2` 直接为 0，可提前返回。

**同模式。** LC 70 爬楼梯、LC 1155 掷骰子等于目标和的方法数、LC 2327 知道秘密的人数
