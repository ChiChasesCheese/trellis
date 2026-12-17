---
slug: guess-number-higher-or-lower-ii
---
## Q
**LC 375 猜数字大小 II**｜Medium

我在 `1..n` 里选一个数，你来猜。猜错了你付你猜的数那么多钱，并被告知大了还是小了。求保证一定能猜中所需的最少现金。

## A
**一句话。** 区间 minimax：在 `[l, r]` 里猜 `x`，最坏情况是接着走更贵的那一侧，所以花费是 `x + max(f(l,x-1), f(x+1,r))`，再对所有 `x` 取最小。

**图解。** `n = 3`：猜 2 花 2 元，两侧各剩一个数必中，总共 2 元最少。

```mermaid
flowchart TB
    r["f(1,3)"] -->|"猜 1：1 + f(2,3) = 3"| a["3"]
    r -->|"猜 2：2 + max(0,0) = 2"| b["2 取最小"]
    r -->|"猜 3：3 + f(1,2) = 4"| c["4"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class b hot
```

**① 记忆化搜索。**

```python
def get_money_amount(n):
    @cache
    def dfs(l, r):                     # [l, r] 里保证赢的最小花费
        if l >= r:
            return 0                   # 只剩一个数，直接猜中，不付钱
        # 猜 x：付 x，再按最坏的一侧走
        return min(x + max(dfs(l, x - 1), dfs(x + 1, r))
                   for x in range(l, r + 1))
    return dfs(1, n)
```

**② 递推。** `dfs(l, r)` 换成 `f[l][r]`，出口是初值 `0`；`l` 从大到小、`r` 从小到大填。表多开两格，`x = l` 时读 `f[l][l - 1]`，`x = r` 时读 `f[r + 1][r]`。

```python
def get_money_amount(n):
    f = [[0] * (n + 2) for _ in range(n + 2)]  # 出口 l >= r 为 0
    for l in range(n - 1, 0, -1):
        for r in range(l + 1, n + 1):
            f[l][r] = min(x + max(f[l][x - 1], f[x + 1][r])
                          for x in range(l, r + 1))
    return f[1][n]
```

**复杂度。** 时间 `O(n³)`；空间 ① ② `O(n²)`，没有 ③（要读整张表）。

**易错点。**
- 求期望或平均：要的是最坏情况下的最小花费，是 `min` 套 `max`。
- 对半猜：不一定最优，大数猜错代价高，所以最优猜测偏右；`n = 10` 对半猜得 `22`，应为 `16`。
- 区间只剩一个数时仍计花费：猜中不用付钱，所以 `l >= r` 返回 `0`。

**追问。**
- 为什么是 `max`？：对手总是让你落在更贵的一边，要保证无论怎样都够，必须按最坏情况备钱。
- 怎么优化？：`x` 只需在区间右半枚举（偏右更优），常数减半。

**同模式。** LC 486 预测赢家、LC 877 石子游戏、LC 887 鸡蛋掉落、LC 312 戳气球
