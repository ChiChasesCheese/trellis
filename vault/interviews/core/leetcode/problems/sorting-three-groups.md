---
slug: sorting-three-groups
---
## Q
**LC 2826 将三个组排序**｜Medium

数组 `nums` 只含 1、2、3，每次可删一个元素，求变成非递减的最少删除数。

## A
**一句话。** 删得最少 = 留下最长非递减子序列；值只有三种，`dfs(i, v)` 是前 `i` 个数里、末值 `<= v` 的最长非递减子序列：不选 `nums[i - 1]` 是 `dfs(i - 1, v)`，选它（要求 `x <= v`）是 `dfs(i - 1, x) + 1`。

**① 记忆化搜索。**

```python
def minimum_operations(nums):
    @cache
    def dfs(i, v):               # 前 i 个数里，末值 <= v 的最长非递减子序列
        if i == 0:
            return 0
        x = nums[i - 1]
        res = dfs(i - 1, v)      # 不选 x
        if x <= v:
            res = max(res, dfs(i - 1, x) + 1)    # 选 x：前面的末值得 <= x
        return res
    return len(nums) - dfs(len(nums), 3)
```

**② 递推。** `dfs(i, v)` 换成 `f[i][v]`，出口变成第 0 行全为 `0`，`i` 从小到大填。

```python
def minimum_operations(nums):
    f = [[0] * 4 for _ in range(len(nums) + 1)]     # 出口 dfs(0, v) = 0
    for i, x in enumerate(nums, 1):
        for v in range(1, 4):
            f[i][v] = f[i - 1][v]                   # 不选 x
            if x <= v:
                f[i][v] = max(f[i][v], f[i - 1][x] + 1)    # 选 x
    return len(nums) - f[-1][3]
```

**③ 空间优化。** 第 `i` 行只读第 `i - 1` 行，压成一行；先算好 `keep`，再抬高所有 `v >= x` 的格子。

```python
def minimum_operations(nums):
    f = [0] * 4                  # f[v]：末值 <= v 时最长保留
    for x in nums:
        keep = f[x] + 1          # 接在末值 <= x 的后面（f[x] 还是上一行的）
        for v in range(x, 4):
            f[v] = max(f[v], keep)
    return len(nums) - f[3]
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 当成严格递增：`[2,2,2]` 得 `2`，应为 `0`，状态要「`<= v`」而不是「`< v`」。
- 只更新 `f[x]`：末值为 `x` 的序列也算「末值 `<= 3`」，`v > x` 的状态要一起抬高，`[1,2]` 得 `2`，应为 `0`。

**追问。**
- 值域很大？：就是最长非递减子序列，贪心加 `bisect_right`，`O(n log n)`。
- 状态机写法？：`f1, f2, f3` 表示最后一段是 1、2、3 时的最少删除，逐个转移，同样 `O(n)`。

**同模式。** LC 300 最长递增子序列、LC 334 递增的三元子序列、LC 1671 得到山形数组的最少删除次数
