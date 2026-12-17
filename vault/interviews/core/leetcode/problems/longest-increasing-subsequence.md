---
slug: longest-increasing-subsequence
---
## Q
**LC 300 最长递增子序列**｜Medium

求整数数组中最长严格递增子序列（不要求连续）的长度。

## A
**一句话。** `dfs(i)` 是以 `nums[i]` 结尾的最长严格递增子序列长度，等于 1 加上前面所有更小的 `nums[j]` 里最大的 `dfs(j)`，`O(n²)`；优化成耐心排序（patience sorting）：`tails[k]` 记长度 `k+1` 的递增子序列的最小结尾，二分替换或追加。

**① 记忆化搜索。**

```python
def length_of_lis(nums):
    @cache
    def dfs(i):                  # 以 nums[i] 结尾的最长严格递增子序列长度
        res = 0
        for j in range(i):
            if nums[j] < nums[i]:        # 能接在 nums[j] 后面
                res = max(res, dfs(j))
        return res + 1           # 接在最好的 j 后面，或自己单独一个
    return max(map(dfs, range(len(nums))))    # 结尾可以是任何一个下标
```

**② 递推。** `dfs(i)` 换成 `f[i]`，`i` 从小到大填，答案是 `max(f)`。

```python
def length_of_lis(nums):
    f = [1] * len(nums)          # 出口：自己单独一个，长度 1
    for i, x in enumerate(nums):
        for j in range(i):
            if nums[j] < x:
                f[i] = max(f[i], f[j] + 1)
    return max(f)
```

**③ 贪心 + 二分。** 同样长度的子序列，结尾越小越好接，所以每个长度只留最小结尾；这些结尾严格递增，可以二分。

```python
def length_of_lis(nums):
    tails = []                    # tails[k]：长度 k+1 的最小结尾
    for x in nums:
        i = bisect_left(tails, x)     # 第一个 >= x 的位置；用 left 才是严格递增
        if i == len(tails):
            tails.append(x)       # 比所有结尾都大：长度加一
        else:
            tails[i] = x          # 让该长度的结尾更小
    return len(tails)
```

**复杂度。** 时间 ① ② `O(n²)`，③ `O(n log n)`；空间 `O(n)`。

**易错点。**
- 严格递增误用 `<=`（① ②）或 `bisect_right`（③）：`[7,7,7,7,7,7,7]` 得 `7`，应为 `1`。
- 把 `tails` 当真实子序列：`[4,5,1]` 得 `tails=[1,5]`，但 `1` 在 `5` 后面，只有长度可信。

**追问。**
- 允许相等（非严格递增）？：① ② 的 `<` 换成 `<=`，③ 换成 `bisect_right`。
- 要还原序列？：② 里记每个元素的前驱下标，从 `f` 最大的位置回溯。
- 二维的套娃信封（LC 354）？：宽度升序、同宽高度降序，再对高度求严格 LIS。

**同模式。** LC 354 俄罗斯套娃信封问题、LC 673 最长递增子序列的个数、LC 646 最长数对链、LC 1143 最长公共子序列
