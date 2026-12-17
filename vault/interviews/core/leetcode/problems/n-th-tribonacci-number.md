---
slug: n-th-tribonacci-number
---
## Q
**LC 1137 第 N 个泰波那契数**｜Easy

`T0 = 0`、`T1 = 1`、`T2 = 1`，且 `Tn = T(n-1) + T(n-2) + T(n-3)`。返回 `Tn`。

## A
**一句话。** 矩阵快速幂优化 DP：`dfs(i) = dfs(i-1) + dfs(i-2) + dfs(i-3)` 按定义写是 `O(n)`；`(T(n+2), T(n+1), T(n))` 由上一组左乘固定的 `3×3` 矩阵 `[[1,1,1],[1,0,0],[0,1,0]]` 得到，`T(n)` 是 `M^n` 的右上角，用快速幂（平方法）`O(log n)` 算。

**① 记忆化搜索。**

```python
def tribonacci(n):
    @cache
    def dfs(i):                  # T(i)
        if i == 0:
            return 0
        if i <= 2:
            return 1             # T(1) = T(2) = 1
        return dfs(i - 1) + dfs(i - 2) + dfs(i - 3)
    return dfs(n)
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口 `f[0] = 0`、`f[1] = f[2] = 1`，`i` 从小到大填，`O(n)`。

```python
def tribonacci(n):
    f = [0] * max(n + 1, 3)
    f[1] = f[2] = 1              # 出口 T(0) = 0，T(1) = T(2) = 1
    for i in range(3, n + 1):
        f[i] = f[i - 1] + f[i - 2] + f[i - 3]
    return f[n]
```

**③ 矩阵快速幂。** 转移固定：三项向量左乘同一个 `3×3` 矩阵，`n` 步就是 `M^n`；快速幂把 `n` 拆成二进制，只做 `log n` 次矩阵乘法。

```python
def mul(A, B):
    return [[sum(a * b for a, b in zip(row, col))
             for col in zip(*B)] for row in A]

def tribonacci(n):
    M = [[1, 1, 1], [1, 0, 0], [0, 1, 0]]  # 三项递推的转移矩阵
    res = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]  # 单位矩阵
    while n:                      # 快速幂：log n 轮
        if n & 1:
            res = mul(res, M)
        M = mul(M, M)
        n >>= 1
    return res[0][2]              # M^n 的右上角是 T(n)
```

**复杂度。** 时间 ① ② `O(n)`，③ `O(log n)`（`3×3` 矩阵乘法为常数）；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- `res` 初值写成零矩阵：结果恒为 `0`，要用单位矩阵。
- 返回 `res[0][0]`：那是 `T(n+1)`，`n=3` 得 `4`，应为 `2`。
- ② 的数组只开 `n + 1` 格：`n = 0` 时 `f[2] = 1` 下标越界，要开 `max(n + 1, 3)`。

**追问。**
- 只要 `n <= 37`？：`a, b, c = b, c, a + b + c` 三个变量滚动，`O(n)`；必须用元组同时赋值，逐条赋值会用到新值。

**同模式。** LC 509 斐波那契数、LC 70 爬楼梯、LC 1220 统计元音字母序列的数目、LC 746 使用最小花费爬楼梯
