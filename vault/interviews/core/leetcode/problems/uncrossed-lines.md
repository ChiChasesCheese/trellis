---
slug: uncrossed-lines
---
## Q
**LC 1035 不相交的线**｜Medium

把 `nums1`、`nums2` 分两行写下，相等的数之间可以连线，且线不能相交、每个数至多连一条线。求最多能连多少条线。

## A
**一句话。** 线不相交意味着连线的数对保持相对顺序，就是求两个数组的最长公共子序列（LCS）：`dfs(i, j)` 看 `nums1[:i]` 与 `nums2[:j]`，末尾相等就连一条线，不等就丢掉其中一个末尾取较大。

**① 记忆化搜索。**

```python
def max_uncrossed_lines(nums1, nums2):
    @cache
    def dfs(i, j):               # nums1[:i] 与 nums2[:j] 的最多连线
        if i == 0 or j == 0:
            return 0             # 有一个是空数组
        if nums1[i - 1] == nums2[j - 1]:
            return dfs(i - 1, j - 1) + 1            # 末尾连一条线
        return max(dfs(i - 1, j), dfs(i, j - 1))    # 丢 nums1 末尾或丢 nums2 末尾
    return dfs(len(nums1), len(nums2))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行、第 0 列，`i`、`j` 从小到大填。

```python
def max_uncrossed_lines(nums1, nums2):
    m, n = len(nums1), len(nums2)
    f = [[0] * (n + 1) for _ in range(m + 1)]      # 出口：第 0 行、第 0 列为 0
    for i, x in enumerate(nums1, 1):
        for j, y in enumerate(nums2, 1):
            if x == y:
                f[i][j] = f[i - 1][j - 1] + 1      # 连这一对
            else:
                f[i][j] = max(f[i - 1][j], f[i][j - 1])
    return f[m][n]
```

**③ 空间优化。** 每格只用到上一行和本行左边，压成一行；左上角在覆盖前用 `pre` 记住。

```python
def max_uncrossed_lines(nums1, nums2):
    f = [0] * (len(nums2) + 1)   # f[j]：还没覆盖时是上一行的值
    for x in nums1:
        pre = 0                  # 左上角 f[i-1][j-1]
        for j, y in enumerate(nums2, 1):
            tmp = f[j]           # 覆盖前存下：它是下一格的左上角
            f[j] = pre + 1 if x == y else max(f[j], f[j - 1])
            pre = tmp
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 把「线不相交」当成难点：连线的两个下标一个增则另一个也增，正是子序列保持顺序，直接套 LCS 模板。
- 相等时还去取 `max`：相等就连，`f[i-1][j-1] + 1` 一定不比跳过差。
- ③ 漏了 `pre`、直接读 `f[j - 1]` 当左上角：它已经是本行的新值，`[1]` 与 `[1,1]` 得 `2`，应为 `1`，同一个数连了两条线。

**追问。**
- 为什么相等时直接连不会错？：LCS 的标准性质，匹配末尾字符总在某个最优解里。
- 和 LC 1143 的区别？：只是数组代替字符串，代码完全一样。

**同模式。** LC 1143 最长公共子序列、LC 583 两个字符串的删除操作、LC 712 两个字符串的最小ASCII删除和
