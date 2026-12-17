---
slug: maximum-compatibility-score-sum
---
## Q
**LC 1947 最大兼容性评分和**｜Medium

`m` 名学生和 `m` 名导师各自回答 `n` 道是非题（`0/1`）。把每名学生与恰好一位导师配对，兼容性评分是两人答案相同的题数。求所有配对的评分之和的最大值（`m <= 8`）。

## A
**一句话。** 状压 DP：按学生顺序依次配导师，`dfs(mask)` 是已被配走的导师集合为 `mask`、前 `popcount(mask)` 个学生都配好的最大评分，最后一个学生配了 `mask` 里的哪位导师，就从去掉他的状态转来。

**① 记忆化搜索。**

```python
def max_compatibility_sum(students, mentors):
    m = len(students)
    score = [[sum(a == b for a, b in zip(s, t))
              for t in mentors] for s in students]

    @cache
    def dfs(mask):               # 导师集合 mask 被配走的最大评分
        i = mask.bit_count()     # 前 i 个学生已配好
        if i == 0:
            return 0
        # 学生 i - 1 配的是 mask 里的导师 j
        return max(dfs(mask ^ 1 << j) + score[i - 1][j]
                   for j in range(m) if mask >> j & 1)
    return dfs((1 << m) - 1)
```

**② 递推。** `dfs(mask)` 换成 `f[mask]`，出口 `f[0] = 0`；`mask ^ 1 << j` 比 `mask` 小，从小到大填。

```python
def max_compatibility_sum(students, mentors):
    m = len(students)
    score = [[sum(a == b for a, b in zip(s, t))
              for t in mentors] for s in students]
    f = [0] * (1 << m)           # 出口 dfs(0) = 0
    for mask in range(1, 1 << m):
        i = mask.bit_count()
        f[mask] = max(f[mask ^ 1 << j] + score[i - 1][j]
                      for j in range(m) if mask >> j & 1)
    return f[-1]
```

**复杂度。** 时间 `O(2^m · m)`；空间 ① ② `O(2^m)`，没有 ③。

**易错点。**
- 枚举全排列：`8! = 40320` 能过，但 `m` 再大就不行，状压是通用解。
- 学生序号用循环变量：状压里学生是由 `mask` 的位数推出的。

**追问。**
- 更大规模怎么办？：这是二分图最大权匹配，用匈牙利算法 `O(m³)`。

**同模式。** LC 1066 校园自行车分配 II、LC 2172 数组的最大与和、LC 1879 两个数组最小的异或值之和、LC 526 优美的排列
