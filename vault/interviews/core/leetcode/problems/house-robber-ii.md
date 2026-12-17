---
slug: house-robber-ii
---
## Q
**LC 213 打家劫舍 II**｜Medium

房屋围成一圈，相邻两间不能都偷，求能偷到的最高金额。

## A
**一句话。** 首尾相邻所以不会同时偷，拆成「去掉最后一间」和「去掉第一间」两条直线，各做一次打家劫舍（`dfs(i)` 是前 `i` 间最多能偷多少）取大。

**① 记忆化搜索。**

```python
def rob_circle(nums):
    def rob(a):                   # LC 198：一条直线
        @cache
        def dfs(i):               # a 的前 i 间最多能偷多少
            if i == 0:
                return 0
            if i == 1:
                return a[0]
            return max(dfs(i - 1), dfs(i - 2) + a[i - 1])   # 不偷 / 偷
        return dfs(len(a))
    if len(nums) == 1:            # 首尾是同一间
        return nums[0]
    return max(rob(nums[:-1]), rob(nums[1:]))   # 不偷最后一间 / 不偷第一间
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0]`、`f[1]`，`i` 从小到大填。

```python
def rob_circle(nums):
    def rob(a):
        f = [0] * (len(a) + 1)
        f[1] = a[0]               # 出口 dfs(0) = 0，dfs(1) = a[0]
        for i, x in enumerate(a[1:], 2):
            f[i] = max(f[i - 1], f[i - 2] + x)
        return f[len(a)]
    if len(nums) == 1:
        return nums[0]
    return max(rob(nums[:-1]), rob(nums[1:]))
```

**③ 空间优化。** 下一间只用到这一间的两个状态，留两个变量：`skip` 没偷这间，`take` 偷了这间。

```python
def rob_circle(nums):
    def rob(a):
        skip = take = 0           # 不偷 / 偷到当前这间的最优
        for x in a:
            skip, take = max(skip, take), skip + x
        return max(skip, take)
    if len(nums) == 1:
        return nums[0]
    return max(rob(nums[:-1]), rob(nums[1:]))
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 当直线做：`[2,3,2]` 得 `4`（偷了两端），应为 `3`。
- 漏掉 `n == 1`：`[5]` 两条直线都是空，① ③ 得 `0`、② 下标越界，应为 `5`。
- ③ 把 `skip`、`take` 拆成两句更新：`take` 用到了新的 `skip`，等于允许连续偷，`[1,2,3,1]` 得 `6`，应为 `4`。

**追问。**
- 返回具体偷了哪几间？：用 ② 的整表从后往前回溯，两条直线各一次，取总额大的。
- 房屋排成一棵树？：每个节点记偷 / 不偷两个状态，自底向上合并（LC 337）。

**同模式。** LC 198 打家劫舍、LC 337 打家劫舍 III、LC 740 删除并获得点数、LC 2560 打家劫舍 IV
