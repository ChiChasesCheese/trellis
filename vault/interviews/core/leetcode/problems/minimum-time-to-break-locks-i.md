---
slug: minimum-time-to-break-locks-i
---
## Q
**LC 3376 破解锁的最少时间 I**｜Medium

`n <= 8` 把锁，第 `i` 把要剑的能量至少 `strength[i]`。剑能量从 0 起每分钟加 `x`（初始 1）；开一把锁后能量清零、`x` 加 `k`。求开完所有锁的最少分钟数。

## A
**一句话。** 开锁顺序决定 `x`，状压 DP：`dfs(mask)` 是打开 `mask` 这些锁的最少时间，最后一把锁 `i` 是在 `x = 1 + k·(popcount(mask) - 1)` 时开的，要 `ceil(strength[i] / x)` 分钟，从去掉 `i` 的状态转来。

**① 记忆化搜索。**

```python
def find_minimum_time(strength, k):
    n = len(strength)

    @cache
    def dfs(mask):               # 开完 mask 里的锁的最少时间
        c = mask.bit_count()
        if c == 0:
            return 0
        x = 1 + k * (c - 1)      # 开最后一把锁时的每分钟增量
        # 最后开的是 mask 里的锁 i，向上取整
        return min(dfs(mask ^ 1 << i) + (strength[i] + x - 1) // x
                   for i in range(n) if mask >> i & 1)
    return dfs((1 << n) - 1)
```

**② 递推。** `dfs(mask)` 换成 `f[mask]`，出口 `f[0] = 0`；`mask ^ 1 << i` 比 `mask` 小，从小到大填。

```python
def find_minimum_time(strength, k):
    n = len(strength)
    f = [0] * (1 << n)           # 出口 dfs(0) = 0
    for mask in range(1, 1 << n):
        x = 1 + k * (mask.bit_count() - 1)
        f[mask] = min(f[mask ^ 1 << i] + (strength[i] + x - 1) // x
                      for i in range(n) if mask >> i & 1)
    return f[-1]
```

**复杂度。** 时间 `O(2^n·n)`；空间 ① ② `O(2^n)`，没有 ③。

**易错点。**
- 时间写成 `strength[i] // x`：能量要「至少」达到，必须向上取整；`strength = [3,4,1]`、`k = 1` 得 `3`，应为 `4`。
- 按强度排序贪心：先开弱的锁让 `x` 变大不一定最优，`strength = [9,22,14,25,21]`、`k = 2` 得 `26`，应为 `25`。

**追问。**
- `n` 到 80？：这是 II 版，转成锁与「第几个开」的二分图最小权匹配，用费用流或匈牙利算法。
- 直接枚举排列行吗？：`8! = 40320` 也能过，但状压把相同集合的前缀合并了。

**同模式。** LC 46 全排列、LC 526 优美的排列、LC 1879 两个数组最小的异或值之和
