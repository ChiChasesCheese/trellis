---
slug: maximum-subarray-sum-with-one-deletion
---
## Q
**LC 1186 删除一次得到子数组最大和**｜Medium

整数数组 `arr`，选一个非空子数组并至多删掉其中一个元素（删后仍非空），求最大和。

## A
**一句话。** Kadane 加一维状态：`dfs(i)` 返回以 `arr[i-1]` 结尾的（`keep` 没删过的最大和，`skip` 至多删过一个的最大和）。

**① 记忆化搜索。**

```python
def maximum_sum(arr):
    @cache
    def dfs(i):                   # 以 arr[i-1] 结尾的 (keep, skip)
        x = arr[i - 1]
        if i == 1:
            return x, x           # 只有它自己：没有可删的
        keep, skip = dfs(i - 1)
        # keep 接上或重开；skip：延续 / 删掉 x（取旧 keep）/ 从 x 重新开始
        return max(keep, 0) + x, max(skip + x, keep, x)
    return max(max(dfs(i)) for i in range(1, len(arr) + 1))   # 枚举结尾位置
```

**② 递推。** `dfs(i)` 换成 `keep[i]`、`skip[i]`，出口变成 `i = 1`，`i` 从小到大填。

```python
def maximum_sum(arr):
    n = len(arr)
    keep, skip = [0] * (n + 1), [0] * (n + 1)
    keep[1] = skip[1] = arr[0]    # 出口 dfs(1) = (arr[0], arr[0])
    for i, x in enumerate(arr[1:], 2):
        keep[i] = max(keep[i - 1], 0) + x
        skip[i] = max(skip[i - 1] + x, keep[i - 1], x)
    return max(max(keep[1:]), max(skip[1:]))
```

**③ 空间优化。** 每格只读前一格，两个状态各留一个变量。

```python
def maximum_sum(arr):
    keep = skip = best = arr[0]   # 都以当前元素结尾：keep 没删过，skip 至多删过一个
    for x in arr[1:]:
        # skip: 延续 / 删掉 x（取旧 keep）/ 从 x 重新开始
        skip, keep = (max(skip + x, keep, x),
                      max(keep, 0) + x)
        best = max(best, keep, skip)
    return best
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 答案与 `0` 取 max：`[-1,-1,-1,-1]` 应为 `-1`，删后不能为空。
- 先找 Kadane 最大子数组再删最小负数：`[1,-4,1]` 应为 `2`，最大子数组 `[1]` 里没有可删的。
- ③ 先更新 `keep` 再算 `skip`：「删 `x`」用到了含 `x` 的 `keep`，`[1,-5,1]` 得 `1`，应为 `2`。

**追问。**
- 最多删 `k` 个？：状态加一维 `dp[j]`，总 `O(nk)`。
- 前后缀怎么做？：`left[i]` 以 `i` 结尾、`right[i]` 以 `i` 开头，删 `i` 得 `left[i-1] + right[i+1]`，取与 `max(left)` 的较大者。

**同模式。** LC 53 最大子数组和、LC 152 乘积最大子数组、LC 918 环形子数组的最大和、LC 1749 任意子数组和的绝对值的最大值
