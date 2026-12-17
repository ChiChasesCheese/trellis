---
slug: house-robber
---
## Q
**LC 198 打家劫舍**｜Medium

一排房屋，`nums[i]` 是第 `i` 间的现金，不能偷相邻的两间，求最多能偷多少。

## A
**一句话。** `dfs(i)` 是前 `i` 间最多能偷多少：不偷第 `i` 间就是 `dfs(i-1)`，偷它就要接在 `dfs(i-2)` 后面。

**① 记忆化搜索。**

```python
def rob(nums):
    @cache
    def dfs(i):                   # 前 i 间最多能偷多少
        if i == 0:
            return 0              # 没有房子
        if i == 1:
            return nums[0]        # 只有一间：偷它
        # 不偷第 i 间 / 偷第 i 间（前一间不能偷，接 dfs(i-2)）
        return max(dfs(i - 1), dfs(i - 2) + nums[i - 1])
    return dfs(len(nums))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0]`、`f[1]`，`i` 从小到大填。

```python
def rob(nums):
    n = len(nums)
    f = [0] * (n + 1)
    f[1] = nums[0]                # 出口 dfs(0) = 0，dfs(1) = nums[0]
    for i, x in enumerate(nums[1:], 2):
        f[i] = max(f[i - 1], f[i - 2] + x)
    return f[n]
```

**③ 空间优化。** 下一间只用到这一间的两个状态，留两个变量：`skip` 没偷这间，`take` 偷了这间。

```python
def rob(nums):
    skip = take = 0               # 不偷 / 偷到当前这间的最优
    for x in nums:
        skip, take = max(skip, take), skip + x   # 偷 x 就要求前一间没偷：接 skip
    return max(skip, take)
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 贪心取奇数位或偶数位：`[2,1,1,2]` 奇偶和都是 `3`，最优是 `4`。
- ③ 把 `skip`、`take` 拆成两句更新：`take` 用到了新的 `skip`，等于允许连续偷，`[1,2,3,1]` 得 `7`，应为 `4`。
- ① 漏了 `@cache`：同一个 `dfs(i)` 被反复算，`n=40` 要调用 `331160281` 次。

**追问。**
- 房屋围成一圈？：首尾相邻，取 `max(rob(nums[1:]), rob(nums[:-1]))`，单间特判。
- 要输出偷了哪几间？：用 ② 的整表从 `f[n]` 回走，`f[i] == f[i-1]` 说明第 `i` 间没偷。

**同模式。** LC 213 打家劫舍 II、LC 337 打家劫舍 III、LC 740 删除并获得点数、LC 746 使用最小花费爬楼梯
