---
slug: length-of-longest-fibonacci-subsequence
---
## Q
**LC 873 最长的斐波那契子序列的长度**｜Medium

严格递增的正整数数组 `arr`，求最长的斐波那契式子序列的长度（`x[i] + x[i+1] = x[i+2]`，至少 3 项），没有返回 `0`。

## A
**一句话。** `dfs(j, k)` 是以 `arr[j]`、`arr[k]` 结尾的最长长度；前一项值 `arr[k] - arr[j]` 用哈希表找下标 `i`，要求 `i < j`，则 `dfs(j, k) = dfs(i, j) + 1`，否则为 `2`。

**① 记忆化搜索。**

```python
def len_longest_fib_subseq(arr):
    idx = {x: i for i, x in enumerate(arr)}
    n = len(arr)
    @cache
    def dfs(j, k):                # 以 arr[j]、arr[k] 结尾（j < k）的最长长度
        i = idx.get(arr[k] - arr[j], -1)   # 前一项的下标
        if 0 <= i < j:            # 前一项必须在 j 前面
            return dfs(i, j) + 1
        return 2                  # 前面接不上：只有这两项
    best = max((dfs(j, k) for k in range(n) for j in range(k)),
               default=0)
    return best if best >= 3 else 0
```

**② 递推。** `dfs(j, k)` 换成 `f[j][k]`，出口是初值 `2`；`f[i][j]` 的第二个下标 `j < k`，所以 `k` 从小到大填。

```python
def len_longest_fib_subseq(arr):
    idx = {x: i for i, x in enumerate(arr)}
    n = len(arr)
    f = [[2] * n for _ in range(n)]   # 出口 dfs(j, k) = 2
    ans = 0
    for k in range(n):
        for j in range(k):
            i = idx.get(arr[k] - arr[j], -1)
            if 0 <= i < j:            # 前一项必须在 j 前面
                f[j][k] = f[i][j] + 1
                ans = max(ans, f[j][k])
    return ans
```

**复杂度。** 时间 `O(n²)`；空间 `O(n²)`。

**易错点。**
- 不检查 `i < j`：前一项的下标可能在 `j` 之后，就不是子序列；`[1,2,3,7]` 得 `4`，应为 `3`。
- 出口写 `0`：任意两个数都可成为长度 `2` 的起点，出口是 `2`；`[1,2,3,5]` 得 `2`，应为 `4`。

**追问。**
- 为什么数组严格递增很重要？：保证值到下标唯一，哈希表能一步定位。
- 能不能不用哈希表？：对每个 `k` 用双指针找和为 `arr[k]` 的一对 `(i, j)`，同样 `O(n²)`。

**同模式。** LC 1027 最长等差数列、LC 413 等差数列划分、LC 300 最长递增子序列
