---
slug: climbing-stairs
---
## Q
**LC 70 爬楼梯**｜Easy

每次爬 `1` 或 `2` 阶，爬到第 `n` 阶有多少种方法。

## A
**一句话。** 最后一步迈 `1` 或 `2` 阶：`dfs(i)` 由 `dfs(i - 1)`、`dfs(i - 2)` 相加，出口 `dfs(0) = 1`。

**① 记忆化搜索。**

```python
def climb_stairs(n):
    @cache
    def dfs(i):                   # 爬到第 i 阶的走法数
        if i == 0:
            return 1              # 站在起点：一种（什么都不做）
        return sum(dfs(i - s) for s in (1, 2) if s <= i)   # 最后一步迈了 s 阶
    return dfs(n)
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0]`，`i` 从小到大填。

```python
def climb_stairs(n):
    f = [0] * (n + 1)
    f[0] = 1                      # 出口 dfs(0) = 1
    for i in range(1, n + 1):
        f[i] = sum(f[i - s] for s in (1, 2) if s <= i)
    return f[n]
```

**③ 空间优化。** `f[i]` 只用到前两项，留两个变量。

```python
def climb_stairs(n):
    a, b = 0, 1                   # f[i-1]、f[i]，从 i = 0 起（f[-1] 记 0）
    for _ in range(n):
        a, b = b, a + b           # 往上一阶
    return b
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- `f[0]` 写成 `0`：整张表全是 `0`，`n=3` 得 `0`，应为 `3`。
- 返回 `f[n - 1]`：`n=3` 得 `2`，应为 `3`，`f[i]` 的下标就是台阶数。
- ① 漏了 `@cache`：同一个 `dfs(i)` 被反复算，`n=40` 要调用上亿次。

**追问。**
- `n` 到 `10^18`（取模）怎么办？：`2x2` 矩阵快速幂 `[[1,1],[1,0]]^n`，`O(log n)`。
- 一次可爬 `1..k` 阶？：`(1, 2)` 换成 `range(1, k + 1)`，`f[i]` 是前 `k` 项之和。

**同模式。** LC 746 使用最小花费爬楼梯、LC 198 打家劫舍、LC 509 斐波那契数、LC 62 不同路径
