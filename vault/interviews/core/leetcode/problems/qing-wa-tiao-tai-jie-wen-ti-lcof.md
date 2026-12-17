---
slug: qing-wa-tiao-tai-jie-wen-ti-lcof
---
## Q
**剑指 Offer 10- II 青蛙跳台阶问题**｜Easy

青蛙每次跳 1 级或 2 级，求跳上 `n` 级台阶的不同跳法数，结果对 `1000000007` 取模。

## A
**一句话。** `dfs(i)` 是跳上 `i` 级的跳法数：最后一跳是 1 级或 2 级，`dfs(i) = dfs(i-1) + dfs(i-2)`，出口 `dfs(0) = dfs(1) = 1`。

**① 记忆化搜索。**

```python
def num_ways(n):
    MOD = 10**9 + 7
    @cache
    def dfs(i):                   # 跳上 i 级的跳法数
        if i < 2:
            return 1              # 0 级、1 级都只有一种
        return (dfs(i - 1) + dfs(i - 2)) % MOD   # 最后一跳 1 级 / 2 级
    return dfs(n)
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0]`、`f[1]`，`i` 从小到大填。

```python
def num_ways(n):
    MOD = 10**9 + 7
    f = [1] * (n + 1)             # 出口 dfs(0) = dfs(1) = 1
    for i in range(2, n + 1):
        f[i] = (f[i - 1] + f[i - 2]) % MOD
    return f[n]
```

**③ 空间优化。** `f[i]` 只读前两项，留两个变量。

```python
def num_ways(n):
    MOD = 10**9 + 7
    a, b = 1, 1                   # a = f(i), b = f(i+1)
    for _ in range(n):
        a, b = b, (a + b) % MOD
    return a
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 初值写成 `0, 1`：`n = 0` 得 `0`，应为 `1`；`n = 2` 得 `1`，应为 `2`。
- 忘了每步取模：Java / C++ 中间值会溢出。
- ① 漏了 `@cache`：同一个 `dfs(i)` 被反复算，`n=40` 要调用 `331160281` 次。

**追问。**
- 每次可跳 `1..n` 级？：`f(n) = 2^(n-1)`，每个中间级「落或不落」。
- `n` 到 `10^18`？：矩阵快速幂，`[[1,1],[1,0]]` 的 `n` 次方，`O(log n)`。

**同模式。** LC 70 爬楼梯、LC 509 斐波那契数、LC 746 使用最小花费爬楼梯、LC 91 解码方法
