---
slug: wiggle-subsequence
---
## Q
**LC 376 摆动序列**｜Medium

相邻元素之差严格正负交替的序列叫摆动序列。给整数数组 `nums`，返回其最长摆动子序列（不必连续）的长度。

## A
**一句话。** `dfs(i)` 返回 `nums[:i]` 里以上升结尾、以下降结尾的最长摆动子序列 `(up, down)`；`nums[i - 1]` 比前一个大，就接在「下降结尾」之后：`up = down + 1`；比前一个小同理，相等不变。等价于数峰谷。

**① 记忆化搜索。**

```python
def wiggle_max_length(nums):
    @cache
    def dfs(i):                  # nums[:i] 里以 上升 / 下降 结尾的最长摆动长度
        if i == 1:
            return 1, 1          # 单个元素：长度 1
        up, down = dfs(i - 1)
        if nums[i - 1] > nums[i - 2]:
            up = down + 1        # 上升接在下降之后
        elif nums[i - 1] < nums[i - 2]:
            down = up + 1        # 下降接在上升之后
        return up, down
    return max(dfs(len(nums)))
```

**② 递推。** `dfs(i)` 换成 `up[i]`、`down[i]`，出口变成 `up[1] = down[1] = 1`，`i` 从小到大填。

```python
def wiggle_max_length(nums):
    n = len(nums)
    up = [1] * (n + 1)           # 出口 dfs(1) = (1, 1)
    down = [1] * (n + 1)
    for i in range(2, n + 1):
        up[i], down[i] = up[i - 1], down[i - 1]
        if nums[i - 1] > nums[i - 2]:
            up[i] = down[i - 1] + 1
        elif nums[i - 1] < nums[i - 2]:
            down[i] = up[i - 1] + 1
    return max(up[n], down[n])
```

**③ 空间优化。** 每格只读前一格，两个数组压成两个变量。

```python
def wiggle_max_length(nums):
    up = down = 1                   # 以 上升/下降 结尾的最长摆动长度
    for i in range(1, len(nums)):
        if nums[i] > nums[i - 1]:
            up = down + 1           # 上升接在下降之后
        elif nums[i] < nums[i - 1]:
            down = up + 1
    return max(up, down)
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 把相等也当作转折：差为 `0` 不算摆动，既不更新 `up` 也不更新 `down`；`[3,3,3]` 得 `2`，应为 `1`。
- 用 `up = up + 1`：必须是接在对方后面，同方向连续上升只算一个峰；`[1,2,3]` 得 `3`，应为 `2`。
- 初始化为 `0`：单个元素也是长度 `1` 的摆动序列。
- ① 在 `nums` 很长时递归过深：`list(range(5000))` 抛 `RecursionError`，提交用 ② 或 ③。

**追问。**
- 为什么贪心正确？：一段连续上升中只保留最后一个才不影响后面的下降，相当于取每个峰和谷。
- 想要记录方案？：保留每个转折处的元素，或回溯 `up/down` 的来源。

**同模式。** LC 300 最长递增子序列、LC 674 最长连续递增序列、LC 978 最长湍流子数组、LC 1671 得到山形数组的最少删除次数
