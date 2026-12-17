---
slug: min-cost-climbing-stairs
---
## Q
**LC 746 使用最小花费爬楼梯**｜Easy

`cost[i]` 是离开第 `i` 级要付的费用，每次爬一级或两级，可从下标 `0` 或 `1` 出发，求到达顶部（下标 `n`）的最低花费。

## A
**一句话。** `dfs(i)` 是到下标 `i` 的最低花费：从 `i-1` 上来付 `cost[i-1]`，从 `i-2` 上来付 `cost[i-2]`，取小；起点 `dfs(0) = dfs(1) = 0`。

**① 记忆化搜索。**

```python
def min_cost_climbing_stairs(cost):
    @cache
    def dfs(i):                   # 到下标 i 的最低花费
        if i <= 1:
            return 0              # 可从 0 或 1 出发，还没付钱
        return min(dfs(i - 1) + cost[i - 1],    # 从 i-1 上来，付它离开的钱
                   dfs(i - 2) + cost[i - 2])    # 从 i-2 上来
    return dfs(len(cost))         # 顶部是下标 n
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0]`、`f[1]`，`i` 从小到大填。

```python
def min_cost_climbing_stairs(cost):
    n = len(cost)
    f = [0] * (n + 1)             # 出口 dfs(0) = dfs(1) = 0
    for i in range(2, n + 1):
        f[i] = min(f[i - 1] + cost[i - 1], f[i - 2] + cost[i - 2])
    return f[n]
```

**③ 空间优化。** `f[i]` 只读前两项，留两个变量。

```python
def min_cost_climbing_stairs(cost):
    a = b = 0                     # f[i-2]、f[i-1]
    for i in range(2, len(cost) + 1):
        a, b = b, min(b + cost[i - 1], a + cost[i - 2])
    return b                      # 顶部是下标 n
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 把 `f[i]` 定义成「站在 `i` 且已付 `cost[i]`」却返回 `f[n-1]`：`[10,15,20]` 得 `30`，应为 `15`。
- 终点写成 `n - 1`：顶部是越过最后一级，下标是 `n`，`[10,15,20]` 得 `10`。
- 以为必须从下标 `0` 出发：起点可以是 `0` 或 `1`，两者初始花费都是 `0`。
- ① 漏了 `@cache`：同一个 `dfs(i)` 被反复算，`n=40` 要调用 `331160281` 次。

**追问。**
- 每次最多爬 `k` 级？：`f[i]` 取前 `k` 项最小，朴素 `O(nk)`，单调队列可到 `O(n)`。
- 要输出具体路线？：用 ② 的整表，从 `n` 往回走，每步看 `f[i]` 来自哪一格，最后反转。

**同模式。** LC 70 爬楼梯、LC 198 打家劫舍、LC 509 斐波那契数、LC 322 零钱兑换
