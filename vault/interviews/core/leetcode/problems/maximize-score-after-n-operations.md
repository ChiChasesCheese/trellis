---
slug: maximize-score-after-n-operations
---
## Q
**LC 1799 N 次操作后的最大分数和**｜Hard

长度 `2n`（`n <= 7`）的正整数数组，做 `n` 次操作：第 `i` 次选两个数 `x, y` 删掉，得分 `i · gcd(x, y)`。求总分最大值。

## A
**一句话。** 状压 DP：`dfs(mask)` 是已删掉 `mask` 这些数后，剩下的数能得的最大总分；操作序号由 `mask` 中 1 的个数决定，枚举下一次删哪一对 `(i, j)`。

**① 记忆化搜索。**

```python
def max_score(nums):
    m = len(nums)
    g = [[gcd(a, b) for b in nums] for a in nums]

    @cache
    def dfs(mask):               # mask：已删掉的元素
        if mask == (1 << m) - 1:
            return 0             # 全删完
        op = mask.bit_count() // 2 + 1   # 第几次操作
        res = 0
        for i in range(m):       # 这次删 (i, j)：哪一对先删要自己选
            if mask >> i & 1:
                continue
            for j in range(i + 1, m):
                if not mask >> j & 1:
                    res = max(res, op * g[i][j]
                              + dfs(mask | 1 << i | 1 << j))
        return res
    return dfs(0)
```

**② 递推。** `dfs(mask)` 换成 `f[mask]`，出口 `f[全满] = 0`；`mask | 1 << i | 1 << j` 比 `mask` 大，所以 `mask` 从大到小填，1 的个数是奇数的 `mask` 到不了，跳过。

```python
def max_score(nums):
    m = len(nums)
    g = [[gcd(a, b) for b in nums] for a in nums]
    f = [0] * (1 << m)           # 出口 dfs(全满) = 0
    for mask in range((1 << m) - 2, -1, -1):
        if mask.bit_count() % 2:
            continue             # 每次删两个，奇数个到不了
        op = mask.bit_count() // 2 + 1
        for i in range(m):
            if mask >> i & 1:
                continue
            for j in range(i + 1, m):
                if not mask >> j & 1:
                    f[mask] = max(f[mask], op * g[i][j]
                                  + f[mask | 1 << i | 1 << j])
    return f[0]
```

**复杂度。** 时间 `O(2^{2n}·n²)`；空间 ① ② `O(2^{2n})`，没有 ③。

**易错点。**
- 固定最低的未删元素、只枚举它的搭档：操作序号跟着顺序固定，丢掉了「哪一对先删」的选择，`[14,5,28,7]` 得 `16`，应为 `29`。
- 操作序号另开参数传：多余，每个 `mask` 只对应一个序号，状态数不变，直接由 `mask` 推出就行。

**追问。**
- 为什么序号能由 `mask` 推出？：每次恰好删两个，已删 `popcount(mask)` 个，就是第 `popcount(mask) // 2 + 1` 次。
- 能贪心把最大的 gcd 放最后吗？：配对之后可以按 gcd 排序分配序号，但选哪些配对仍需搜索。

**同模式。** LC 78 子集、LC 698 划分为k个相等的子集、LC 1879 两个数组最小的异或值之和
