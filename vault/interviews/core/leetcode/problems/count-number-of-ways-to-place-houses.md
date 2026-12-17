---
slug: count-number-of-ways-to-place-houses
---
## Q
**LC 2320 统计放置房子的方式数**｜Medium

街道两侧各有 `n` 个地块，编号 `1` 到 `n`。同一侧相邻地块不能都盖房，两侧互不影响，空着也算一种方案。求总方案数，对 `10^9 + 7` 取模。

## A
**一句话。** 两侧独立，只需算一侧的方案数：`dfs(i)` 是前 `i` 个地块的方案数（相邻不能同选，即打家劫舍的计数版），总数是 `dfs(n)²`。

**① 记忆化搜索。**

```python
def count_house_placements(n):
    M = 10 ** 9 + 7
    @cache
    def dfs(i):                   # 一侧前 i 个地块的方案数
        if i <= 1:
            return i + 1          # 0 个地块：1 种；1 个：空着或盖房 2 种
        return (dfs(i - 1) + dfs(i - 2)) % M   # 第 i 块空着 / 盖房（前一块必空）
    return dfs(n) ** 2 % M
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0]`、`f[1]`，`i` 从小到大填。

```python
def count_house_placements(n):
    M = 10 ** 9 + 7
    f = [1, 2] + [0] * (n - 1)    # 出口 dfs(0) = 1，dfs(1) = 2
    for i in range(2, n + 1):
        f[i] = (f[i - 1] + f[i - 2]) % M
    return f[n] ** 2 % M
```

**③ 空间优化。** `f[i]` 只读前两项，留两个变量。

```python
def count_house_placements(n):
    M = 10 ** 9 + 7
    a, b = 1, 2                   # f(0) = 1, f(1) = 2
    for _ in range(n - 1):
        a, b = b, (a + b) % M
    return b * b % M
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 把两侧当作一排 `2n` 个地块：两侧互不影响，是乘法而不是一条链，`n=1` 得 `3`，应为 `4`。
- `f(1) = 2`：空着或盖房，不是 `1`，`n=1` 得 `1`。
- ① 递归深度是 `n`：`n=10^4` 报 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- `n` 到 `10^18` 呢？：矩阵快速幂求斐波那契。

**同模式。** LC 198 打家劫舍、LC 213 打家劫舍 II、LC 740 删除并获得点数
