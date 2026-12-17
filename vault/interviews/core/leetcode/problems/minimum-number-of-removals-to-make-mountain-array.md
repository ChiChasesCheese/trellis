---
slug: minimum-number-of-removals-to-make-mountain-array
---
## Q
**LC 1671 得到山形数组的最少删除次数**｜Hard

山形数组：长度至少 3，存在峰顶下标 `i`（不在两端），使 `a[0] < … < a[i] > … > a[n-1]`。给数组 `nums`，求最少删除多少个元素能得到山形数组。

## A
**一句话。** 求最长山形子序列：对每个下标算「以它结尾的最长递增」`pre` 和「以它开头的最长递减」`suf`（反转后同一个函数），峰顶两侧都至少 2，答案是 `n - max(pre + suf - 1)`。「以 `i` 结尾的最长递增」是 `dfs(i)`，等于 1 加上前面更小的数里最大的 `dfs(j)`。

**① 记忆化搜索。**

```python
def minimum_mountain_removals(nums):
    n = len(nums)
    def lis_ending(a):           # res[i]：以 a[i] 结尾的最长严格递增长度
        @cache
        def dfs(i):
            res = 0
            for j in range(i):
                if a[j] < a[i]:
                    res = max(res, dfs(j))
            return res + 1
        return [dfs(i) for i in range(len(a))]
    pre = lis_ending(nums)
    suf = lis_ending(nums[::-1])[::-1]  # 以 nums[i] 开头的最长递减
    best = 0
    for i in range(1, n - 1):
        if pre[i] > 1 and suf[i] > 1:  # 两侧都要有元素
            best = max(best, pre[i] + suf[i] - 1)
    return n - best
```

**② 递推。** `dfs(i)` 换成 `f[i]`，`i` 从小到大填；`pre`、`suf` 的拼法不变。

```python
def minimum_mountain_removals(nums):
    n = len(nums)
    def lis_ending(a):           # f[i]：以 a[i] 结尾的最长严格递增长度
        f = [1] * len(a)         # 出口：自己单独一个
        for i, x in enumerate(a):
            for j in range(i):
                if a[j] < x:
                    f[i] = max(f[i], f[j] + 1)
        return f
    pre = lis_ending(nums)
    suf = lis_ending(nums[::-1])[::-1]
    best = 0
    for i in range(1, n - 1):
        if pre[i] > 1 and suf[i] > 1:
            best = max(best, pre[i] + suf[i] - 1)
    return n - best
```

**③ 贪心 + 二分。** 每个长度只留最小结尾 `tails`，二分找到 `a[i]` 的位置，位置加一就是以它结尾的最长长度。

```python
def minimum_mountain_removals(nums):
    n = len(nums)
    def lis_ending(a):           # res[i]：以 a[i] 结尾的最长严格递增长度
        tails, res = [], []
        for x in a:
            k = bisect_left(tails, x)
            if k == len(tails):
                tails.append(x)
            else:
                tails[k] = x
            res.append(k + 1)
        return res
    pre = lis_ending(nums)
    suf = lis_ending(nums[::-1])[::-1]
    best = 0
    for i in range(1, n - 1):
        if pre[i] > 1 and suf[i] > 1:
            best = max(best, pre[i] + suf[i] - 1)
    return n - best
```

**复杂度。** 时间 ① ② `O(n²)`，③ `O(n log n)`；空间 `O(n)`。

**易错点。**
- 不要求两侧都至少 2：只有上坡或只有下坡就不是山形，要排除 `pre[i] == 1` 或 `suf[i] == 1`，`[1,2,1,3,4,4]` 得 `2`，应为 `3`。
- 峰顶重复计数：左右两段都含峰顶，长度相加后要减 1。
- 用 `bisect_right`：严格递增必须用 `bisect_left`，否则相等的值会被接上，`[1,2,2,3,1]` 得 `0`，应为 `1`。

**追问。**
- 为什么能分开算两边？：峰顶固定后，左侧只依赖前缀，右侧只依赖后缀，互不影响。

**同模式。** LC 300 最长递增子序列、LC 845 数组中的最长山脉、LC 941 有效的山脉数组、LC 334 递增的三元子序列
