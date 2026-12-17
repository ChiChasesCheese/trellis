---
slug: target-sum
---
## Q
**LC 494 目标和**｜Medium

给非负整数数组 `nums`，每个数前加 `+` 或 `-`，求结果等于 `target` 的表达式个数。

## A
**一句话。** 设取 `+` 的子集和为 `P = (总和 + target) / 2`，转成 0-1 背包计数：`dfs(i, j)` 是前 `i` 个数里选若干个、和恰为 `j` 的方案数，第 `i` 个数选或不选。

**① 记忆化搜索。**

```python
def find_target_sum_ways(nums, target):
    # 正数和 P、负数和 N：P - N = target，P + N = sum，故 P = (sum + target) / 2
    need, odd = divmod(sum(nums) + target, 2)
    if odd or need < 0:
        return 0
    @cache
    def dfs(i, j):               # 前 i 个数里选若干个、和恰为 j 的方案数
        if i == 0:
            return 1 if j == 0 else 0      # 一个都不选：只凑得出 0
        x = nums[i - 1]
        res = dfs(i - 1, j)                # 不选 x
        if j >= x:
            res += dfs(i - 1, j - x)       # 选 x：前面的数里不会再有它
        return res
    return dfs(len(nums), need)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行：只有 `f[0][0] = 1`。

```python
def find_target_sum_ways(nums, target):
    need, odd = divmod(sum(nums) + target, 2)
    if odd or need < 0:
        return 0
    n = len(nums)
    f = [[0] * (need + 1) for _ in range(n + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1
    for i, x in enumerate(nums, 1):
        for j in range(need + 1):
            f[i][j] = f[i - 1][j]            # 不选 x
            if j >= x:
                f[i][j] += f[i - 1][j - x]   # 选 x，只读上一行
    return f[n][need]
```

**③ 空间优化。** 压成一行，`j` 倒序：算 `f[j]` 时 `f[j - x]` 还没被本行改过，仍是上一行的值。

```python
def find_target_sum_ways(nums, target):
    need, odd = divmod(sum(nums) + target, 2)
    if odd or need < 0:
        return 0
    f = [1] + [0] * need
    for x in nums:
        for j in range(need, x - 1, -1):     # 倒序：每个数只用一次
            f[j] += f[j - x]
    return f[need]
```

**复杂度。** 时间 `O(n · P)`；空间 ① ② `O(n · P)`，③ `O(P)`。

**易错点。**
- 转移读了本行 `f[i][j - x]`，或 ③ 里 `j` 正序：变成完全背包，`[1,1,1,1,1]`、`3` 得 `70`，应为 `5`。
- 不判奇偶和 `need < 0`：`[1,1]`、`target = -3` 时 `need = -1`，建表后 `IndexError`。
- 过滤掉 `0`：每个 `0` 前 `+` / `-` 是两种表达式，方案数翻倍，`[0,0,0,0,0,0,0,0,1]`、`1` 应为 `256`。

**追问。**
- 元素有负数怎么办？：变换不成立，改用字典记每步可达的和及方案数。
- `n <= 20` 但和很大？：折半枚举（meet in the middle），两半各 `2^10` 个和，用字典配对。

**同模式。** LC 416 分割等和子集、LC 1049 最后一块石头的重量 II、LC 474 一和零、LC 518 零钱兑换 II
