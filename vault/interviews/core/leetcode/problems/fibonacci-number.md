---
slug: fibonacci-number
---
## Q
**LC 509 斐波那契数**｜Easy

`F(0)=0`，`F(1)=1`，`F(n)=F(n-1)+F(n-2)`，求 `F(n)`（`n <= 30`）。

## A
**一句话。** 矩阵快速幂优化 DP：`dfs(i) = dfs(i-1) + dfs(i-2)` 按定义写是 `O(n)`；`(F(n+1), F(n))` 由 `(F(n), F(n-1))` 左乘固定矩阵 `M = [[1,1],[1,0]]` 得到，所以 `F(n)` 是 `M^n` 的右上角，用快速幂（平方法）`O(log n)` 算。

**① 记忆化搜索。**

```python
def fib(n):
    MOD = 10**9 + 7
    @cache
    def dfs(i):                  # F(i)
        if i < 2:
            return i             # F(0) = 0，F(1) = 1
        return (dfs(i - 1) + dfs(i - 2)) % MOD
    return dfs(n)
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口 `f[0] = 0`、`f[1] = 1`，`i` 从小到大填，`O(n)`。

```python
def fib(n):
    MOD = 10**9 + 7
    f = [0] * (n + 2)
    f[1] = 1                     # 出口 F(0) = 0，F(1) = 1
    for i in range(2, n + 1):
        f[i] = (f[i - 1] + f[i - 2]) % MOD
    return f[n]
```

**③ 矩阵快速幂。** 转移固定：`(F(i+1), F(i))` 是 `(F(i), F(i-1))` 左乘同一个矩阵 `M`，`n` 步就是 `M^n`；快速幂把 `n` 拆成二进制，只做 `log n` 次矩阵乘法。

```python
MOD = 10**9 + 7                      # LC 509 的 n 小，取不取模都行

def mul(A, B):
    return [[sum(a * b for a, b in zip(row, col)) % MOD
             for col in zip(*B)] for row in A]

def fib(n):
    # M^n = [[F(n+1), F(n)], [F(n), F(n-1)]]
    M = [[1, 1], [1, 0]]
    res = [[1, 0], [0, 1]]           # 单位矩阵
    while n:                         # 快速幂：log n 轮
        if n & 1:
            res = mul(res, M)
        M = mul(M, M)
        n >>= 1
    return res[0][1]
```

**复杂度。** 时间 ① ② `O(n)`，③ `O(log n)`（`2×2` 矩阵乘法为常数）；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- `res` 初值写成零矩阵：结果恒为 `0`，要用单位矩阵。
- 返回 `res[0][0]`：那是 `F(n+1)`，`n=4` 得 `5`，应为 `3`。
- 先平方 `M` 再判断 `n & 1`：乘进去的是平方过的 `M`，`n=2` 得 `3`，应为 `1`。
- ① 漏了 `@cache`：`fib(30)` 要调用 2692537 次，加了只要 31 次。

**追问。**
- 为什么不用通项公式？：浮点数在 `n` 约 `70` 以后精度不够。

**同模式。** LC 70 爬楼梯、LC 1137 第 N 个泰波那契数、LC 746 使用最小花费爬楼梯、LC 198 打家劫舍
