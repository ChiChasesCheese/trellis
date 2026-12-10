---
slug: sell-diminishing-valued-colored-balls
---
## Q
**LC 1648 销售价值减少的颜色球**｜Medium

某色球卖出时的价值是此刻剩余的同色球数。卖出 `orders` 个球，求最大总价值，模 `10^9+7`。

## A
**一句话。** 每次卖最贵的，等价于削平所有高于水位线 `t` 的球：二分最小的 `t` 使 `cnt(t)`（高于 `t` 的球数）`<= orders`，再用等差数列求和加上 `(orders - cnt(t)) * t`。

```python
def max_profit(inventory, orders):
    def cnt(t):                # 取走所有 > t 的部分共多少件
        return sum(max(a - t, 0) for a in inventory)

    left, right = -1, max(inventory)   # cnt(max) = 0，一定可行
    while left + 1 < right:    # 最小的 t 使 cnt <= orders
        mid = (left + right) // 2
        if cnt(mid) <= orders:
            right = mid
        else:
            left = mid
    t = right
    ans = 0
    for a in inventory:
        if a > t:              # 取走 a, a-1, ..., t+1
            ans += (a + t + 1) * (a - t) // 2
    ans += (orders - cnt(t)) * t   # 剩下的订单卖水位 t 的球
    return ans % (10**9 + 7)
```

**复杂度。** 时间 `O(n log M)`（`M = max(inventory)`），空间 `O(1)`。

**易错点。**
- 漏掉剩余订单 `(orders - cnt(t)) * t`：`[2,5]`, `orders=4` 得 `12`，应为 `14`。
- 用堆一个个模拟：`orders=10^9` 时超时，必须二分水位再用公式。
- 取模过早：等差数列和先算精确值再取模，`(a+t+1)*(a-t)//2` 不能先对分子取模再除。

**追问。**
- 还有别的写法吗？：库存降序加 `0`，逐层削平，整层用等差数列，最后一层只卖一部分，`O(n log n)`，不用二分但分层边界多。
- 为什么贪心最贵的对？：卖出价只取决于该色剩余数，先卖高的不会让后面的价值变低。

**同模式。** LC 1642 可以到达的最远建筑、LC 2208 将数组和减半的最少操作次数、LC 1167 连接木棍的最低费用
