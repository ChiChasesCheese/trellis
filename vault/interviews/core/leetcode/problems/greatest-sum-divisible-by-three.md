---
slug: greatest-sum-divisible-by-three
---
## Q
**LC 1262 可被三整除的最大和**｜Medium

从整数数组 `nums` 中选一些数（可不选），使和能被 `3` 整除，求最大和。

## A
**一句话。** 多维 DP：`dfs(i, r)` 是 `nums[:i]` 里和模 3 为 `r` 的最大和，不选 `x` 看 `dfs(i - 1, r)`，选 `x` 要从余数 `(r - x) % 3` 转来，凑不出是 `-inf`。

**① 记忆化搜索。**

```python
def max_sum_div_three(nums):
    @cache
    def dfs(i, r):               # nums[:i] 里和模 3 为 r 的最大和
        if i == 0:
            return 0 if r == 0 else -inf   # 空集和为 0；其余余数凑不出
        x = nums[i - 1]
        return max(dfs(i - 1, r),                 # 不选 x
                   dfs(i - 1, (r - x) % 3) + x)   # 选 x：之前的余数是 (r - x) % 3
    return dfs(len(nums), 0)
```

**② 递推。** `dfs(i, r)` 换成 `f[i][r]`，出口变成第 0 行，`i` 从小到大填。

```python
def max_sum_div_three(nums):
    n = len(nums)
    f = [[-inf] * 3 for _ in range(n + 1)]
    f[0][0] = 0                  # 出口 dfs(0, 0) = 0，其余余数是 -inf
    for i, x in enumerate(nums, 1):
        for r in range(3):
            f[i][r] = max(f[i - 1][r],                  # 不选 x
                          f[i - 1][(r - x) % 3] + x)    # 选 x
    return f[n][0]
```

**③ 空间优化。** 第 `i` 行只读第 `i - 1` 行，每行只有 3 格，每个数算出一个新的三元组。

```python
def max_sum_div_three(nums):
    f = [0, -inf, -inf]          # 前 0 个数：只有余 0 可达
    for x in nums:
        f = [max(f[r], f[(r - x) % 3] + x) for r in range(3)]
    return f[0]
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 初值全写 `0`：等于承认空集余 `1`、`2` 也可达，`[4]` 得 `4`，应为 `0`。
- 贪心「删最小的余几的数」：`[2,6,8]` 总和余 `1` 无数可删，应删 `2` 与 `8` 得 `6`。
- ① 漏了 `@cache`：同一个 `dfs(i, r)` 被反复算，`n = 20` 时 `dfs` 体执行 1048575 次。
- ③ 在原列表上逐格改：`f[r]` 读到本轮刚改的值，`[1,1,2]` 得 `6`，应为 `3`。

**追问。**
- 被一般的 `k` 整除呢？：状态变 `k` 个，`O(nk)`，转移不变。
- 有 `O(1)` 空间的贪心吗？：总和余 `r`，删最小的一个余 `r` 的数或最小的两个余 `3-r` 的数，取损失小的。

**同模式。** LC 416 分割等和子集、LC 974 和可被 K 整除的子数组、LC 494 目标和
