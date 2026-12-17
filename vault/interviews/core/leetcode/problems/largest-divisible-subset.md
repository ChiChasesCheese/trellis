---
slug: largest-divisible-subset
---
## Q
**LC 368 最大整除子集**｜Medium

互不相同的正整数集合，找最大子集使其中任意两数一个整除另一个，返回任一个。`n ≤ 1000`。

## A
**一句话。** 排序后整除有传递性，问题变成「整除版的最长递增子序列」：`dfs(i)` 是以 `nums[i]` 结尾的最长整除链，等于前面能整除它的数里最长的链再接上它；记前驱回溯出答案。

**① 记忆化搜索。**

```python
def largest_divisible_subset(nums):
    nums.sort()
    @cache
    def dfs(i):                  # 以 nums[i] 结尾的最长整除链（升序列表）
        best = []
        for j in range(i):
            if nums[i] % nums[j] == 0 and len(dfs(j)) > len(best):
                best = dfs(j)    # 链尾 nums[j] 整除 nums[i]，链上其余的也整除
        return best + [nums[i]]
    return max(map(dfs, range(len(nums))), key=len)
```

**② 递推。** `dfs(i)` 换成 `f[i]`（长度），链本身记前驱 `pre[i]`，最后沿前驱回溯。

```python
def largest_divisible_subset(nums):
    nums.sort()
    n = len(nums)
    f = [1] * n                  # 出口：自己单独一个
    pre = [-1] * n               # 前驱下标，-1 表示链头
    for i, x in enumerate(nums):
        for j in range(i):
            if x % nums[j] == 0 and f[j] + 1 > f[i]:
                f[i], pre[i] = f[j] + 1, j
    i = max(range(n), key=f.__getitem__)
    ans = []
    while i != -1:               # 沿前驱回溯
        ans.append(nums[i])
        i = pre[i]
    return ans[::-1]
```

**复杂度。** 时间 `O(n²)`；空间 ① `O(n²)`（缓存里每个 `dfs(i)` 是一条链），② `O(n)`。

**易错点。**
- 不排序：传递性只在有序时成立，`[4,8,2]` 得 `[4, 8]`，漏掉 `2|4|8`。
- 只求长度不记前驱：题目要返回子集本身。

**追问。**
- 为什么只需检查链尾？：`a | b | c` 且新数 `x` 被 `c` 整除，则 `x` 被链上每个数整除。
- 和 LIS 的区别？：转移条件从 `nums[j] < nums[i]` 换成 `nums[i] % nums[j] == 0`，不能用二分优化。

**同模式。** LC 300 最长递增子序列、LC 1048 最长字符串链、LC 673 最长递增子序列的个数
