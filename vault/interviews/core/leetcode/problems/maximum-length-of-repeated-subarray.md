---
slug: maximum-length-of-repeated-subarray
---
## Q
**LC 718 最长重复子数组**｜Medium

给两个整数数组，求公共的、连续的最长子数组的长度。

## A
**一句话。** 二维 DP：`dfs(i, j)` 是以 `nums1[i-1]`、`nums2[j-1]` 结尾的最长公共子数组，相等则左上角加一，不等归零，答案是全表最大值，不是右下角。

**① 记忆化搜索。**

```python
def find_length(nums1, nums2):
    m, n = len(nums1), len(nums2)
    @cache
    def dfs(i, j):               # 以 nums1[i-1]、nums2[j-1] 结尾的最长公共子数组
        if i == 0 or j == 0 or nums1[i - 1] != nums2[j - 1]:
            return 0             # 空串或不等：子数组必须连续，断开
        return dfs(i - 1, j - 1) + 1       # 接在上一对后面
    return max(dfs(i, j) for i in range(1, m + 1)
               for j in range(1, n + 1))   # 可以在任意位置结束
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行、第 0 列为 `0`，不等的格子保持 `0`；`i`、`j` 从小到大填，答案取全表最大值。

```python
def find_length(nums1, nums2):
    m, n = len(nums1), len(nums2)
    f = [[0] * (n + 1) for _ in range(m + 1)]      # 出口：第 0 行、第 0 列为 0
    best = 0
    for i, x in enumerate(nums1, 1):
        for j, y in enumerate(nums2, 1):
            if x == y:
                f[i][j] = f[i - 1][j - 1] + 1      # 接在上一对后面
                best = max(best, f[i][j])
            # 不等保持 0：子数组必须连续
    return best                                    # 全表最大值
```

**③ 空间优化。** 每格只用到左上角，压成一行；`j` 倒序，`f[j - 1]` 还是上一行的值就不必另存 `pre`，不等的格子要写回 `0`。

```python
def find_length(nums1, nums2):
    f = [0] * (len(nums2) + 1)
    best = 0
    for x in nums1:
        for j in range(len(nums2), 0, -1):         # 倒序：f[j - 1] 还是上一行
            if x == nums2[j - 1]:
                f[j] = f[j - 1] + 1
                best = max(best, f[j])
            else:
                f[j] = 0                           # 断开：别留着上一行的值
    return best
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 当成子序列用 `max(f[i - 1][j], f[i][j - 1])`：`([1,2,3],[1,3])` 得 `2`，应为 `1`。
- 不等时沿用左上角：`[0,1,0]` 与 `[0,0,0]` 得 `2`，应为 `1`。
- 答案取 `f[m][n]`：子数组可在任意位置结束，示例 1 得 `0`，应为 `3`。
- ③ 里不等的格子不清零：它还留着上一行的值，`([1,2,1],[1,1,1])` 得 `2`，应为 `1`。

**追问。**
- 长度到 `10^5` 怎么办？：对长度二分（单调），每次用滚动哈希检查是否有公共窗口，`O(n log n)`。
- 改成最长公共子序列（LC 1143）？：转移改 `max`，答案取 `f[m][n]`。

**同模式。** LC 1143 最长公共子序列、LC 72 编辑距离、LC 5 最长回文子串、LC 583 两个字符串的删除操作
