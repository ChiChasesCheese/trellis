---
slug: maximum-average-subarray-ii
---
## Q
**LC 644 子数组最大平均数 II**｜Hard

整数数组 `nums` 和整数 `k`，找长度**至少为** `k` 的连续子数组中平均值最大的一个，返回这个平均值，误差在 `10^-5` 内都算对。

## A
**一句话。** 对平均值二分（binary search）：猜 `mid`，每个数减去 `mid` 后，问「是否存在长度至少 `k`、和不小于 0 的子数组」，用前缀和（prefix sum）加一个历史最小值 `O(n)` 判断。

```python
def find_max_average(nums, k):
    def can(mid):                    # 是否存在平均数 >= mid 的子数组
        pre = sum(nums[:k]) - k * mid   # 前 k 个的 x-mid 之和
        if pre >= 0:
            return True
        old = low = 0.0              # old: 到 i-k 为止的前缀和
        for i in range(k, len(nums)):
            pre += nums[i] - mid
            old += nums[i - k] - mid
            low = min(low, old)      # 允许的最小起点前缀和
            if pre - low >= 0:       # 末端前缀和 - 起点前缀和 >= 0
                return True
        return False

    lo, hi = min(nums), max(nums)    # 答案必在最值之间
    while hi - lo > 1e-6:
        mid = (lo + hi) / 2
        if can(mid):
            lo = mid                 # 还能更大
        else:
            hi = mid
    return lo
```

**复杂度。** 时间 `O(n · log((max - min) / ε))`，空间 `O(1)`。

**易错点。**
- 起点前缀和要用「到 `i-k` 为止」的最小值，而不是到 `i` 为止：否则会选出长度不足 `k` 的子数组，`nums=[5,-9,5], k=2` 会错得到 `5`，应为 `0.33333`。
- 整数二分的 `mid` 习惯不适用：浮点二分用 `hi - lo > eps` 做条件，不要写 `lo < hi`。

**追问。**
- 为什么能二分？：`can(mid)` 对 `mid` 单调，`mid` 越小越容易存在，所以真实答案是分界点。
- 长度固定为 `k` 呢？：LC 643，直接滑窗求和，不用二分。

**同模式。** LC 643 子数组最大平均数 I、LC 209 长度最小的子数组、LC 2090 半径为 k 的子数组平均值、LC 53 最大子数组和
