---
slug: number-of-longest-increasing-subsequence
---
## Q
**LC 673 最长递增子序列的个数**｜Medium

返回数组 `nums` 中最长严格递增子序列的个数。

## A
**一句话。** 在 LIS 的 `O(n²)` 递推上多带个数：`dfs(i)` 返回「以 `nums[i]` 结尾的最长长度，和达到这个长度的个数」，找到更长的就覆盖个数，一样长就累加。

**① 记忆化搜索。**

```python
def find_number_of_lis(nums):
    @cache
    def dfs(i):                  # (以 nums[i] 结尾的最长长度, 达到该长度的个数)
        length, count = 1, 1     # 自己单独一个
        for j in range(i):
            if nums[j] < nums[i]:
                l, c = dfs(j)
                if l + 1 > length:
                    length, count = l + 1, c     # 更长：覆盖
                elif l + 1 == length:
                    count += c                   # 一样长：累加
        return length, count
    res = [dfs(i) for i in range(len(nums))]
    best = max(l for l, _ in res)
    return sum(c for l, c in res if l == best)   # 所有最长者的个数之和
```

**② 递推。** `dfs(i)` 换成 `f[i]`（长度）和 `cnt[i]`（个数），`i` 从小到大填。

```python
def find_number_of_lis(nums):
    n = len(nums)
    f = [1] * n                  # 出口：自己单独一个
    cnt = [1] * n
    for i, x in enumerate(nums):
        for j in range(i):
            if nums[j] < x:
                if f[j] + 1 > f[i]:
                    f[i], cnt[i] = f[j] + 1, cnt[j]    # 更长：覆盖
                elif f[j] + 1 == f[i]:
                    cnt[i] += cnt[j]                   # 一样长：累加
    best = max(f)
    return sum(c for l, c in zip(f, cnt) if l == best)
```

**复杂度。** 时间 `O(n²)`，空间 `O(n)`。

**易错点。**
- 更长时写成 `cnt[i] += cnt[j]`：带上了旧计数，`[1,3,5,4,7]` 得 `12`，应为 `2`。
- 返回 `cnt[-1]` 或第一个最长位置的计数：`[2,2,2,2,2]` 得 `1`，应为 `5`。
- 把 `<` 写成 `<=`：相等元素也被串起来，`[2,2,2,2,2]` 得 `1`。

**追问。**
- 只求长度（LC 300）？：`tails` 数组加 `bisect_left`，`O(n log n)`。
- 个数也做到 `O(n log n)`？：按长度分层，每层按结尾值维护方案数前缀和并二分，或用树状数组。

**同模式。** LC 300 最长递增子序列、LC 646 最长数对链、LC 354 俄罗斯套娃信封问题、LC 376 摆动序列
