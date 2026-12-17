---
slug: partition-array-for-maximum-sum
---
## Q
**LC 1043 分隔数组以得到最大和**｜Medium

把数组分成若干长度至多为 `k` 的连续段，每段的值都变成该段最大值，求变换后总和的最大值。

## A
**一句话。** 线性分段 DP：`dfs(i)` 是前 `i` 个的最大和，枚举最后一段的长度 `L`，贡献 `长度 × 段最大值`，向前扩段时滚动维护最大值。

**① 记忆化搜索。**

```python
def max_sum_after_partitioning(arr, k):
    @cache
    def dfs(i):                  # 前 i 个的最大和
        if i == 0:
            return 0             # 空序列：0
        res = mx = 0
        for L in range(1, min(k, i) + 1):    # 最后一段是 arr[i-L:i]
            mx = max(mx, arr[i - L])         # 段最大值随 L 滚动
            res = max(res, dfs(i - L) + mx * L)
        return res
    return dfs(len(arr))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0] = 0`，`i` 从小到大填。

```python
def max_sum_after_partitioning(arr, k):
    n = len(arr)
    f = [0] * (n + 1)            # f[i]：前 i 个的最大和
    for i in range(1, n + 1):
        mx = 0
        for L in range(1, min(k, i) + 1):    # 最后一段是 arr[i-L:i]
            mx = max(mx, arr[i - L])         # 段最大值随 L 滚动
            f[i] = max(f[i], f[i - L] + mx * L)
    return f[n]
```

**复杂度。** 时间 `O(nk)`；空间 ① ② `O(n)`。

**易错点。**
- 每段都取满 `k`：`[1,15,7,9,2,5,10]`、`k=3` 得 `82`，应为 `84`。
- 下标错位：`f` 长 `n+1`，最后一段第 `L` 个元素是 `arr[i - L]`，不是 `arr[i - L + 1]`。
- ① 漏了 `@cache`：同一个 `dfs(i)` 被反复算，`n = 25`、`k = 3` 要调用 `5600910` 次。

**追问。**
- 每段必须恰好 `k`？：切法唯一，不需要 DP，逐段累加。
- 改成「变成段内最小值」？：每个元素自成一段最优，答案就是 `sum(arr)`。

**同模式。** LC 139 单词拆分、LC 91 解码方法、LC 1105 填充书架、LC 1335 工作计划的最低难度
