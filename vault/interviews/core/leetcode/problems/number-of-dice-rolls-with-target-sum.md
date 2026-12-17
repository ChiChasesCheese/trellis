---
slug: number-of-dice-rolls-with-target-sum
---
## Q
**LC 1155 掷骰子等于目标和的方法数**｜Medium

有 `n` 个骰子，每个有 `k` 个面（点数 `1..k`）。求掷出后点数之和恰为 `target` 的方法数，结果对 `10⁹+7` 取模。

## A
**一句话。** 分组背包式 DP：`dfs(i, t)` 是前 `i` 个骰子点数和为 `t` 的方法数，第 `i` 个骰子掷出 `x`，就递归到 `dfs(i - 1, t - x)`；`x` 这一层枚举能用前缀和压掉。

**① 记忆化搜索。**

```python
def num_rolls_to_target(n, k, target):
    MOD = 10**9 + 7
    @cache
    def dfs(i, t):               # 前 i 个骰子点数和为 t 的方法数
        if i == 0:
            return 1 if t == 0 else 0    # 0 个骰子和为 0：一种
        res = 0
        for x in range(1, min(k, t) + 1):   # 第 i 个骰子掷出 x，x 不能超过 t
            res += dfs(i - 1, t - x)
        return res % MOD
    return dfs(n, target)
```

**② 递推。** `dfs(i, t)` 换成 `f[i][t]`，出口变成第 0 行：只有 `f[0][0] = 1`；`i`、`t` 从小到大填。

```python
def num_rolls_to_target(n, k, target):
    MOD = 10**9 + 7
    f = [[0] * (target + 1) for _ in range(n + 1)]
    f[0][0] = 1                        # 出口 dfs(0, 0) = 1
    for i in range(1, n + 1):
        for t in range(1, target + 1):
            for x in range(1, min(k, t) + 1):
                f[i][t] = (f[i][t] + f[i - 1][t - x]) % MOD
    return f[n][target]
```

**③ 前缀和优化。** `f[i][t]` 是上一行 `f[i-1][t-k .. t-1]` 的区间和：先给上一行做前缀和 `s`，`s[t]` 是 `f[i-1][0 .. t-1]` 之和，省掉对 `x` 的枚举。

```python
def num_rolls_to_target(n, k, target):
    MOD = 10**9 + 7
    f = [[0] * (target + 1) for _ in range(n + 1)]
    f[0][0] = 1
    for i in range(1, n + 1):
        s = list(accumulate(f[i - 1], initial=0))    # s[t] = f[i-1][0..t-1] 之和
        for t in range(1, target + 1):
            f[i][t] = (s[t] - s[max(t - k, 0)]) % MOD   # f[i-1][t-k .. t-1]
    return f[n][target]
```

**复杂度。** 时间 ① ② `O(n·target·k)`，③ `O(n·target)`；空间 `O(n·target)`。

**易错点。**
- `x` 的上界：`x` 不能超过 `t`，否则 `t - x` 为负，用 `min(k, t)`。
- 初始值：`f[0][0] = 1`，其余 `f[0][t]` 为 0，写错整个表全是 0。
- 忘了取模：方法数增长极快。
- ③ 区间下界不夹到 `0`：`s[t - k]` 成了负下标，绕到表尾读错，`n=1, k=6, target=3` 得 `0`，应为 `1`。

**追问。**
- 再省空间？：每行只读上一行，用两行滚动即可，`O(target)`。

**同模式。** LC 518 零钱兑换 II、LC 494 目标和、LC 377 组合总和 IV、LC 629 K 个逆序对数组
