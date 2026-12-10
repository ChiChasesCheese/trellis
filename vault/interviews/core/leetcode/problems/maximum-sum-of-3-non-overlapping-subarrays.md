---
slug: maximum-sum-of-3-non-overlapping-subarrays
---
## Q
**LC 689 三个无重叠子数组的最大和**｜Hard

整数数组 `nums` 和 `k`，选三个互不重叠、长度都为 `k` 的子数组使总和最大。返回三个起点下标，有多解时返回字典序最小的。

## A
**一句话。** 先算每个长度 `k` 窗口的和 `w`，预处理「前缀最优窗口」和「后缀最优窗口」，枚举中间窗口 `j`，左边取 `j-k` 以内的最优，右边取 `j+k` 以外的最优。

```python
def max_sum_of_three_subarrays(nums, k):
    w = [sum(nums[:k])]             # w[i] = nums[i:i+k] 的和
    for i in range(k, len(nums)):
        w.append(w[-1] + nums[i] - nums[i - k])
    m = len(w)

    pre = [0] * m                   # pre[i]: w[0..i] 最大值的下标
    for i in range(1, m):
        # 严格大于才更新，并列时保留更靠前的
        pre[i] = i if w[i] > w[pre[i - 1]] else pre[i - 1]
    suf = [m - 1] * m               # suf[i]: w[i..] 最大值的下标
    for i in range(m - 2, -1, -1):
        # 并列时也更新，保留更靠前的
        suf[i] = i if w[i] >= w[suf[i + 1]] else suf[i + 1]

    best, ans = -1, []
    for j in range(k, m - k):       # 中间窗口，两侧各留 k 个起点
        a, c = pre[j - k], suf[j + k]
        total = w[a] + w[j] + w[c]
        if total > best:            # 严格大于：并列取更小的 j
            best, ans = total, [a, j, c]
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 并列处理：`nums=[1,2,1,2,6,7,5,1], k=2` 应得 `[0,3,5]`；`suf` 用 `>=` 而 `pre` 用 `>`，才能都取最靠前的下标。
- 中间窗口范围：`j` 取 `[k, m-k)`，否则左或右找不到不重叠的窗口。

**追问。**
- 为什么枚举中间而不是三层循环？：固定中间后左右互相独立，各自取最优，三层 `O(n^3)` 降为 `O(n)`。
- 推广到 `m` 个子数组？：改用 DP，`dp[t][i]` 表示前 `i` 个窗口选 `t` 个的最大和，复杂度 `O(m·n)`。

**同模式。** LC 1031 两个无重叠子数组的最大和、LC 1477 找两个和为目标值且不重叠的子数组、LC 643 子数组最大平均数 I、LC 53 最大子数组和
