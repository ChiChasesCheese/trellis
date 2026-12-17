---
slug: maximum-product-subarray
---
## Q
**LC 152 乘积最大子数组**｜Medium

给整数数组 `nums`，求乘积最大的非空连续子数组的乘积。

## A
**一句话。** Kadane 同时维护最大和最小乘积：`dfs(i)` 返回以 `nums[i-1]` 结尾的（最大积，最小积），负数会让最小变最大。

**① 记忆化搜索。**

```python
def max_product(nums):
    @cache
    def dfs(i):                   # 以 nums[i-1] 结尾的 (最大积, 最小积)
        x = nums[i - 1]
        if i == 1:
            return x, x           # 只有它自己
        hi, lo = dfs(i - 1)
        c = (x, hi * x, lo * x)   # 重新开始 / 接最大 / 接最小
        return max(c), min(c)
    return max(dfs(i)[0] for i in range(1, len(nums) + 1))   # 枚举结尾位置
```

**② 递推。** `dfs(i)` 换成 `hi[i]`、`lo[i]`，出口变成 `i = 1`，`i` 从小到大填。

```python
def max_product(nums):
    n = len(nums)
    hi, lo = [0] * (n + 1), [0] * (n + 1)
    hi[1] = lo[1] = nums[0]       # 出口 dfs(1) = (nums[0], nums[0])
    for i, x in enumerate(nums[1:], 2):
        c = (x, hi[i - 1] * x, lo[i - 1] * x)
        hi[i], lo[i] = max(c), min(c)
    return max(hi[1:])
```

**③ 空间优化。** 每格只读前一格，`hi`、`lo` 各留一个变量，再用 `best` 记下最大值。

```python
def max_product(nums):
    best = hi = lo = nums[0]      # 以当前位置结尾的最大/最小积
    for x in nums[1:]:
        c = (x, hi * x, lo * x)   # 重新开始 / 接最大 / 接最小
        hi, lo = max(c), min(c)
        best = max(best, hi)
    return best
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 只维护最大值：`[-2,3,-4]` 得 `3`，应为 `24`。
- `best` 初值写 `0`：`[-2]` 得 `0`，应为 `-2`。
- ② 的答案取 `hi[n]`（最后一个结尾位置）：`[2,-1]` 得 `-1`，应为 `2`。

**追问。**
- 有不用最小值的写法吗？：非零段内最优解必含首或尾元素，前后缀乘积各扫一遍取最大，遇 `0` 重置为 `1`。
- 要返回子数组本身？：同时记 `hi`、`lo` 的起点。

**同模式。** LC 53 最大子数组和、LC 238 除自身以外数组的乘积、LC 713 乘积小于 K 的子数组、LC 1567 乘积为正数的最长子数组
