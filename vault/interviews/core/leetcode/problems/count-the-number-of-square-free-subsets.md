---
slug: count-the-number-of-square-free-subsets
---
## Q
**LC 2572 无平方子集计数**｜Medium

整数数组 `nums`（每个数在 `1` 到 `30` 之间）。若一个子集的乘积不能被任何大于 `1` 的完全平方数整除，它就是"无平方子集"。求非空无平方子集的个数，对 `10^9 + 7` 取模（下标不同的子集算不同）。

## A
**一句话。** 只有 `10` 个质数 `≤ 30`：用 `10` 位掩码记已用的质数；`dfs(i, s)` 是前 `i` 个数里选若干个、乘积质因子集合恰为 `s` 的方案数，第 `i` 个数选或不选；含平方因子的数不能选。

**预处理（三种写法共用）。**

```python
M = 10 ** 9 + 7
PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]

def prime_mask(x):               # x 的质因子集合；含平方因子返回 -1
    mask = 0
    for i, p in enumerate(PRIMES):
        if x % (p * p) == 0:
            return -1
        if x % p == 0:
            mask |= 1 << i
    return mask
```

**① 记忆化搜索。**

```python
def square_free_subsets(nums):
    @cache
    def dfs(i, s):               # 前 i 个数里选若干个，质因子集合恰为 s 的方案数
        if i == 0:
            return 1 if s == 0 else 0     # 一个都不选，只对应 s = 0
        res = dfs(i - 1, s)               # 不选第 i 个数
        m = prime_mask(nums[i - 1])
        if m >= 0 and s & m == m:         # 选它：它的质因子都在 s 里
            res += dfs(i - 1, s ^ m)      # 前面的数凑出 s 去掉 m
        return res % M
    n = len(nums)
    return (sum(dfs(n, s) for s in range(1024)) - 1) % M   # 去掉空集
```

**② 递推。** `dfs(i, s)` 换成 `f[i][s]`，出口是第 0 行：只有 `f[0][0] = 1`。

```python
def square_free_subsets(nums):
    n = len(nums)
    f = [[0] * 1024 for _ in range(n + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1
    for i, x in enumerate(nums, 1):
        m = prime_mask(x)
        for s in range(1024):
            f[i][s] = f[i - 1][s]             # 不选 x
            if m >= 0 and s & m == m:
                f[i][s] += f[i - 1][s ^ m]    # 选 x，只读上一行
            f[i][s] %= M
    return (sum(f[n]) - 1) % M
```

**③ 空间优化。** 压成一行：本行只改含 `m` 的格子，读的 `f[s ^ m]` 不含 `m`，不会读到本行改过的值，所以方向无所谓（`m = 0` 的数读写同一格，正好翻倍）。

```python
def square_free_subsets(nums):
    f = [1] + [0] * 1023
    for x in nums:
        m = prime_mask(x)
        if m < 0:
            continue                          # 含平方因子，不能选
        for s in range(1024):
            if s & m == m:
                f[s] = (f[s] + f[s ^ m]) % M
    return (sum(f) - 1) % M
```

**复杂度。** 时间 `O(n · 2^10)`；空间 ① ② `O(n · 2^10)`，③ `O(2^10)`。

**易错点。**
- 最后忘了减去空集：`[1]` 得 `2`，应为 `1`。
- 把数字 `1` 当没用的数跳过：`1` 的 `mask` 为 `0`，每个 `1` 让方案数翻倍，`[1,3]` 得 `1`，应为 `3`。
- ① 漏了 `@cache`：`[2,3,5,7,1,1]` 的 `dfs` 调用 `57088` 次，加了只要 `7168` 次。
- ① 递归深度是 `n`：`n = 1000` 超过 Python 默认递归上限，报 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 为什么只需要 `10` 个质数？：`30` 以内的质数只有 `2 3 5 7 11 13 17 19 23 29`。

**同模式。** LC 78 子集、LC 1994 好子集的数目
