---
slug: delete-and-earn
---
## Q
**LC 740 删除并获得点数**｜Medium

每次选一个 `nums[i]` 获得其点数，并删除所有等于 `nums[i]±1` 的元素，求最大总点数。

## A
**一句话。** 选了数值 `x` 就一次拿走所有 `x`：`gain[x] += x`，把数值当房子排成一行，相邻数值互斥，转成直线打家劫舍：`dfs(i)` 是数值 `0..i-1` 最多能拿多少。

**① 记忆化搜索。**

```python
def delete_and_earn(nums):
    gain = [0] * (max(nums) + 1)
    for x in nums:
        gain[x] += x              # 选了 x 就拿走所有 x
    @cache
    def dfs(i):                   # 只看数值 0..i-1，最多拿多少
        if i <= 1:
            return 0              # 数值 0 没有点数
        # 不选数值 i-1 / 选它（i-2 被删，接 dfs(i-2)）
        return max(dfs(i - 1), dfs(i - 2) + gain[i - 1])
    return dfs(len(gain))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0]`、`f[1]`，`i` 从小到大填。

```python
def delete_and_earn(nums):
    gain = [0] * (max(nums) + 1)
    for x in nums:
        gain[x] += x
    f = [0] * (len(gain) + 1)     # 出口 dfs(0) = dfs(1) = 0
    for i, g in enumerate(gain[1:], 2):
        f[i] = max(f[i - 1], f[i - 2] + g)
    return f[-1]
```

**③ 空间优化。** 下一个数值只用到这个数值的两个状态，留两个变量：`skip` 没选这个数值，`take` 选了。

```python
def delete_and_earn(nums):
    gain = [0] * (max(nums) + 1)
    for x in nums:
        gain[x] += x
    skip = take = 0               # 不选 / 选到当前这个数值的最优
    for g in gain:
        skip, take = max(skip, take), skip + g
    return max(skip, take)
```

**复杂度。** 时间 `O(n + max(nums))`；空间 ① ② ③ 都是 `O(max(nums))`（`gain` 本身）。

**易错点。**
- 收益只算 `x`：`gain[x] = x` 而不是累加，`[2,2,3,3,3,4]` 得 `6`，应为 `9`，要乘出现次数。
- `gain` 长度写成 `max(nums)`：`[3]` 下标越界，要开 `max(nums) + 1`。
- ③ 把 `skip`、`take` 拆成两句更新：`take` 用到新的 `skip`，`[2,3]` 得 `5`，应为 `3`。
- ① 递归深度是 `max(nums)`：`[10000]` 报 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 还有别的写法吗？：按 `sorted(Counter(nums))` 的不同数值走，只有 `prev + 1 == v` 才互斥，不相邻就直接累加；不依赖值域（值域到 `10^9` 时只能这样），分支多一些。
- 规则改成 `x±2` 也要删除？：冲突范围变长，状态要多记一位。

**同模式。** LC 198 打家劫舍、LC 213 打家劫舍 II、LC 2320 统计放置房子的方式数、LC 983 最低票价
