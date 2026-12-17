---
id: lct-learn-dp-3-2
node: dp.3.2
type: qa
step: 1
---
## Q
**动态规划 › 背包 › 完全背包**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在写收银程序的找零模块，面额有 1、3、4 元，每种面额的硬币都够多。顾客要找 6 元，怎么保证用的硬币枚数最少，而不是一路挑最大面额？
- 做法：每种硬币可以用任意次：转移读本行，用了一枚之后还能再用同一种。读上一行才是每种至多一次。
- LC 322：零钱兑换，就是这个。
- LC 518：零钱兑换 II，数有几种凑法，外层是硬币所以不计顺序。
- LC 279：完全平方数，把 1、4、9 这些平方数当作硬币。

**一句话。** 完全背包：每种物品可用无限次，`dfs(i, j)` 用了一枚之后递归到 `dfs(i, j - c)`（`i` 不变，还能再用）；写成 `dfs(i - 1, j - c)` 才是 0-1 背包。

**一眼认出。**
- 每种物品可以用任意多次
- 问「最少几个」「有几种凑法」「能不能恰好凑出」
- 物品是面额、平方数这类可重复取的数
- 容量或金额是恰好凑满
- 看着像但不是：每个物品只能用一次是 0-1 背包

下图：和 0-1 背包只差一格：「再用一枚」读的是本行 `f[i][j-c]`。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 165">
<rect x="20" y="30" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="66" y="30" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="112" y="30" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="158" y="30" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="204" y="30" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="250" y="30" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="20" y="60" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="66" y="60" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="112" y="60" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="158" y="60" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="204" y="60" width="46" height="30" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="227.0" y="79.0" text-anchor="middle" font-size="9" font-family="sans-serif" fill="currentColor">f[i-1][j]</text>
<rect x="250" y="60" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="20" y="90" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="66" y="90" width="46" height="30" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="89.0" y="109.0" text-anchor="middle" font-size="9" font-family="sans-serif" fill="currentColor">f[i][j-c]</text>
<rect x="112" y="90" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="158" y="90" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="204" y="90" width="46" height="30" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="227.0" y="109.0" text-anchor="middle" font-size="9" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">f[i][j]</text>
<rect x="250" y="90" width="46" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<line x1="227.0" y1="84.0" x2="227.0" y2="93.0" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="227.0,93.0 224.0,86.7 230.0,86.7" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<path d="M 89.0 120.0 Q 158.0 147.0 227.0 120.0" fill="none" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="227.0,120.0 224.2,126.4 220.3,121.9" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="4" y="66" text-anchor="start" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">i-1</text>
<text x="4" y="96" text-anchor="start" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">i</text>
<text x="262" y="70" text-anchor="start" font-size="10" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">不用这种</text>
<text x="170" y="160" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">再用一枚：读本行（已经可能用过）</text>
</svg>

**① 记忆化搜索。**

```python
def coin_change(coins, amount):  # 最少硬币数
    @cache
    def dfs(i, j):               # 只用前 i 种硬币凑 j 元的最少枚数
        if i == 0:
            return 0 if j == 0 else inf     # 没有硬币：只凑得出 0 元
        c = coins[i - 1]
        res = dfs(i - 1, j)                 # 不用第 i 种
        if j >= c:
            res = min(res, dfs(i, j - c) + 1)   # 再用一枚：i 不变，同一种还能再用
        return res
    ans = dfs(len(coins), amount)
    return ans if ans < inf else -1
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行：只有 `f[0][0] = 0`，其余 `inf`。

```python
def coin_change(coins, amount):
    n = len(coins)
    f = [[inf] * (amount + 1) for _ in range(n + 1)]
    f[0][0] = 0                  # 出口 dfs(0, 0) = 0
    for i, c in enumerate(coins, 1):
        for j in range(amount + 1):
            f[i][j] = f[i - 1][j]                # 不用第 i 种
            if j >= c:
                f[i][j] = min(f[i][j], f[i][j - c] + 1)   # 再用一枚：读本行
    ans = f[n][amount]
    return ans if ans < inf else -1
```

**③ 空间优化。** 压成一行，`j` 正序：算 `f[j]` 时 `f[j - c]` 已经是本行的值，所以同一种硬币能重复用。

```python
def coin_change(coins, amount):
    f = [0] + [inf] * amount
    for c in coins:
        for j in range(c, amount + 1):     # 正序：同一种可重复用
            f[j] = min(f[j], f[j - c] + 1)
    return f[amount] if f[amount] < inf else -1
```

**要点。**
- 为什么对？：`f[i][j - c]` 已经考虑过用第 `i` 种，再加一枚就是「多用一枚」，所以同一种硬币可以重复用任意次。
- LC 518 怎么改？：求组合数：`f[0][0] = 1`，`f[i][j] = f[i-1][j] + f[i][j - c]`；外层是硬币所以不计顺序（外层改成金额就是 LC 377 的排列数）。
- LC 279 怎么改？：「硬币」是所有 `<= n` 的完全平方数 `1, 4, 9, ...`，金额 `= n`，一定有解；平方数用 `isqrt` 枚举。

**易错点。**
- 转移读上一行 `f[i - 1][j - c]`，或 ③ 里 `j` 倒序：变成 0-1 背包，`coins = [2]`、`amount = 4` 得 `-1`，应为 `2`。
- 贪心取最大面额：`[1,3,4]`、`6` 得 `4+1+1` 三枚，应为 `3+3` 两枚。
- LC 518 漏了 `f[0][0] = 1`：`amount = 0` 应得 `1`，会得 `0`。
- ① 递归深度可到 `amount`：`[1]`、`amount = 2000` 抛 `RecursionError`，提交时用 ② 或 ③。

**对应题目。** LC 322 零钱兑换、LC 518 零钱兑换 II、LC 279 完全平方数、LC 377 组合总和 Ⅳ
