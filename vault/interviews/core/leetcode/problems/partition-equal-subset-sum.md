---
slug: partition-equal-subset-sum
---
## Q
**LC 416 分割等和子集**｜Medium

正整数数组能否分成和相等的两个子集。

## A
**一句话。** 0-1 背包可行性：总和为奇数直接失败，否则看前 `n` 个数能否凑出 `S/2`：`dfs(i, j)` 对第 `i` 个数选或不选。

**① 记忆化搜索。**

```python
def can_partition(nums):
    total = sum(nums)
    if total % 2:                 # 奇数不可能平分
        return False
    @cache
    def dfs(i, j):                # 前 i 个数能否凑出和 j
        if i == 0:
            return j == 0         # 一个都不选只能凑 0
        x = nums[i - 1]
        return dfs(i - 1, j) or (j >= x and dfs(i - 1, j - x))   # 不选 x / 选 x
    return dfs(len(nums), total // 2)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行：只有 `f[0][0]` 为真。

```python
def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False
    n, half = len(nums), total // 2
    f = [[False] * (half + 1) for _ in range(n + 1)]
    f[0][0] = True                # 出口 dfs(0, 0) = True
    for i, x in enumerate(nums, 1):
        for j in range(half + 1):
            f[i][j] = f[i - 1][j] or (j >= x and f[i - 1][j - x])   # 只读上一行
    return f[n][half]
```

**③ 空间优化。** 压成一行，`j` 倒序：算 `f[j]` 时 `f[j - x]` 还没被本行改过，仍是上一行的值。

```python
def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False
    half = total // 2
    f = [True] + [False] * half
    for x in nums:
        for j in range(half, x - 1, -1):    # 倒序：每个数只用一次
            f[j] = f[j] or f[j - x]
    return f[half]
```

**复杂度。** 时间 `O(nS)`；空间 ① ② `O(nS)`，③ `O(S)`。

**易错点。**
- 转移读本行 `f[i][j - x]`，或 ③ 里 `j` 正序：同一个数重复用，变成完全背包，`[1,2,5]` 错答 `True`，应为 `False`。
- 漏掉奇数判断：`[1,2]` 的 `half=1`，选 `[1]` 错答 `True`。
- 忘了 `f[0][0] = True`：整张表全 `False`，`[2,2]` 得 `False`。

**追问。**
- 求两堆的最小差（LC 1049）？：看最后一行，找最接近 `S/2` 的可达和 `j`，差为 `S - 2j`。
- 要输出分法？：用 ② 的整表从 `f[n][half]` 回走，`f[i-1][j]` 为假则第 `i` 个必选。

**同模式。** LC 494 目标和、LC 1049 最后一块石头的重量 II、LC 474 一和零、LC 698 划分为k个相等的子集
