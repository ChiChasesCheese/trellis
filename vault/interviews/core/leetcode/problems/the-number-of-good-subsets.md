---
slug: the-number-of-good-subsets
---
## Q
**LC 1994 好子集的数目**｜Hard

数组 `nums` 的元素在 1 到 30 之间。子集元素之积若能写成若干个互不相同的质数之积，称为好子集（按下标区分子集）。求好子集个数，对 `10^9+7` 取余。

## A
**一句话。** 30 以内只有 10 个质数，含平方因子的数永远不能选；按值处理：`dfs(i, s)` 是前 `i` 个可选的值里（每个值最多选一个）质因子集合恰为 `s` 的方案数，选 `x` 就乘上 `cnt[x]`（选哪一个），最后乘上 `2^{cnt[1]}`。

**预处理（三种写法共用）。**

```python
M = 10 ** 9 + 7
PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]

def prepare(nums):
    cnt = Counter(nums)
    items = []                   # 可选的值：(质因子集合, 出现次数)
    for x in range(2, 31):
        mask = 0
        for i, p in enumerate(PRIMES):
            if x % (p * p) == 0:
                mask = -1        # 有平方因子，不能选
                break
            if x % p == 0:
                mask |= 1 << i
        if cnt[x] and mask > 0:
            items.append((mask, cnt[x]))
    return items, cnt[1]
```

**① 记忆化搜索。**

```python
def number_of_good_subsets(nums):
    items, ones = prepare(nums)
    @cache
    def dfs(i, s):               # 前 i 个值里选若干个（每值至多一个），质因子集合恰为 s 的方案数
        if i == 0:
            return 1 if s == 0 else 0
        m, c = items[i - 1]
        res = dfs(i - 1, s)                    # 不选这个值
        if s & m == m:                         # 选：c 种选法
            res += dfs(i - 1, s ^ m) * c
        return res % M
    total = sum(dfs(len(items), s) for s in range(1, 1024))   # s = 0 是空集
    return total * pow(2, ones, M) % M
```

**② 递推。** `dfs(i, s)` 换成 `f[i][s]`，出口是第 0 行：只有 `f[0][0] = 1`。

```python
def number_of_good_subsets(nums):
    items, ones = prepare(nums)
    n = len(items)
    f = [[0] * 1024 for _ in range(n + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1
    for i, (m, c) in enumerate(items, 1):
        for s in range(1024):
            f[i][s] = f[i - 1][s]              # 不选这个值
            if s & m == m:
                f[i][s] += f[i - 1][s ^ m] * c # 选：只读上一行
            f[i][s] %= M
    return sum(f[n][1:]) * pow(2, ones, M) % M
```

**③ 空间优化。** 压成一行：本行只改含 `m` 的格子，读的 `f[s ^ m]` 不含 `m`，不会读到本行改过的值，所以方向无所谓。

```python
def number_of_good_subsets(nums):
    items, ones = prepare(nums)
    f = [1] + [0] * 1023
    for m, c in items:
        for s in range(1024):
            if s & m == m:
                f[s] = (f[s] + f[s ^ m] * c) % M
    return sum(f[1:]) * pow(2, ones, M) % M
```

**复杂度。** 时间 `O(n + 30 · 2^{10})`；空间 ① ② `O(30 · 2^{10})`，③ `O(2^{10})`。

**易错点。**
- 同一个值选两次：两个 `6` 乘积含 `2²`，所以按值处理，每个值至多选一个，选哪一个乘 `cnt[x]`：漏乘时 `[2,2]` 得 `1`，应为 `2`。
- 最后用 `sum(f)` 而不是 `sum(f[1:])`：空集和全是 `1` 的子集也被算进去，`[1]` 得 `2`，应为 `0`。
- 忘了乘 `2^{cnt[1]}`：`1` 不改变乘积，每个 `1` 选或不选，`[1,1,2]` 得 `1`，应为 `4`。

**追问。**
- 为什么按值而不按下标做背包？：`n` 到 `10^5`，按值只有 30 种，转移量与 `n` 无关。
- 质数多了怎么办？：大于 `√30` 的质数每个数最多含一个，可以按最大质因子分组，小质数状压。

**同模式。** LC 78 子集、LC 2572 无平方子集计数
