---
slug: constrained-subsequence-sum
---
## Q
**LC 1425 带限制的子序列和**｜Hard

整数数组 `nums`，求非空子序列的最大和，要求相邻两个选中元素的下标差不超过 `k`。

## A
**一句话。** 单调队列优化 DP：`dfs(i)` 是以 `i` 结尾的最大和，等于 `nums[i] + max(0, dfs(i-k .. i-1) 的最大值)`；窗口最大值用单调递减队列，答案是 `max(dfs)`。

**① 记忆化搜索。**

```python
def constrained_subset_sum(nums, k):
    @cache
    def dfs(i):                  # 以 i 结尾的非空子序列最大和
        # 前面的和为负就从 i 重新开始
        best = max((dfs(j) for j in range(max(0, i - k), i)), default=0)
        return nums[i] + max(best, 0)
    return max(dfs(i) for i in range(len(nums)))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，`i` 从小到大填；窗口最大值每次现求，`O(k)`。

```python
def constrained_subset_sum(nums, k):
    f = [0] * len(nums)
    for i, x in enumerate(nums):
        best = max(f[max(0, i - k):i], default=0)
        f[i] = x + max(best, 0)  # 前面全负就从 i 重新开始
    return max(f)
```

**③ 单调队列优化。** 窗口最大值换成队列：队首是窗口里 `f` 最大的下标，超出 `k` 步就弹出；新的 `f[i]` 更大时，队尾更小又更早过期的下标永远用不上。

```python
def constrained_subset_sum(nums, k):
    f = [0] * len(nums)
    q = deque()                # 下标，f 值从队首到队尾递减
    for i, x in enumerate(nums):
        if q and q[0] < i - k:
            q.popleft()        # 超出 k 步
        best = f[q[0]] if q else 0
        f[i] = x + max(best, 0)    # 前面全负就从 i 重新开始
        while q and f[q[-1]] <= f[i]:
            q.pop()
        q.append(i)
    return max(f)
```

**复杂度。** 时间 ① ② `O(nk)`，③ `O(n)`；空间 `O(n)`。

**易错点。**
- 少了 `max(best, 0)`：前面的和为负时应该从 `nums[i]` 单独开始，`[-5,3]`、`k=1` 得 `-2`，应为 `3`。
- 返回 `f[-1]`：子序列不必以最后一个元素结尾，要取全体最大值，`[5,-10]`、`k=1` 得 `-5`，应为 `5`。
- ③ 过期条件写成 `q[0] <= i - k`：窗口少一格，`[10,-5,-5,20]`、`k=2` 得 `20`，应为 `25`。

**追问。**
- 和 LC 1696 的区别？：那题必须从头走到尾，这里起点、终点任选，所以多了「与 0 取 max」和「取全局最大」。
- `k = 1` 时是什么？：就是最大子数组和（Kadane）。

**同模式。** LC 239 滑动窗口最大值、LC 1696 跳跃游戏 VI、LC 53 最大子数组和
