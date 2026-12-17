---
id: lct-learn-dp-9-1
node: dp.9.1
type: qa
step: 1
---
## Q
**动态规划 › 状态压缩 DP（状压 DP） › 排列型状压 DP ① 相邻无关**｜学习卡

套路是什么？

## A
**一句话。** 排列型状压 DP：用二进制集合 `S` 记录「已经填过的元素」，已填个数就是当前位置；`dfs(S)` 是「集合 `S` 里的数填满前 `popcount(S)` 个位置」的方案数，枚举最后一位填的是 `S` 里哪个元素，从 `dfs(S ^ 1 << j)` 转来，把 `O(n!)` 降到 `O(n * 2^n)`。

下图：集合 `S` 记录用过哪些数，个数就是当前位置；每次往 `S` 里加一个没用过的数。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 150">
<rect x="20" y="60" width="22" height="24" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="31" y="76" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">0</text>
<rect x="42" y="60" width="22" height="24" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="53" y="76" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">1</text>
<rect x="64" y="60" width="22" height="24" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="75" y="76" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">0</text>
<rect x="86" y="60" width="22" height="24" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="97" y="76" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">1</text>
<text x="20" y="50" text-anchor="start" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">S：已用数 {1, 3}</text>
<text x="20" y="104" text-anchor="start" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">已用 2 个 → 填第 3 位</text>
<rect x="220" y="20" width="22" height="24" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="231" y="36" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">0</text>
<rect x="242" y="20" width="22" height="24" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="253" y="36" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">1</text>
<rect x="264" y="20" width="22" height="24" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="275" y="36" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">1</text>
<rect x="286" y="20" width="22" height="24" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="297" y="36" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">1</text>
<rect x="220" y="100" width="22" height="24" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="231" y="116" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">1</text>
<rect x="242" y="100" width="22" height="24" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="253" y="116" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">1</text>
<rect x="264" y="100" width="22" height="24" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="275" y="116" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">0</text>
<rect x="286" y="100" width="22" height="24" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="297" y="116" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">1</text>
<line x1="112" y1="66" x2="214" y2="34" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="214.0,34.0 208.9,38.7 207.1,33.0" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<line x1="112" y1="80" x2="214" y2="110" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="214.0,110.0 207.1,111.1 208.8,105.3" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="150" y="40" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">放 2</text>
<text x="150" y="112" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">放 4</text>
<text x="170" y="144" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">f[S] += f[S ^ 1 &lt;&lt; j]：n! 个排列压成 2^n 个集合</text>
</svg>

**① 记忆化搜索。**

```python
def count_arrangement(n):            # LC 526 优美的排列
    @cache
    def dfs(S):                      # 已用数集合为 S 的方案数
        if S == 0:
            return 1                 # 什么都没填：一种
        i = S.bit_count()            # S 里的数填满了前 i 个位置
        # 第 i 位放的是 j + 1：它在 S 里，且和位置 i 整除
        return sum(dfs(S ^ 1 << j) for j in range(n)
                   if S >> j & 1
                   and ((j + 1) % i == 0 or i % (j + 1) == 0))
    return dfs((1 << n) - 1)
```

**② 递推。** `dfs(S)` 换成 `f[S]`，出口 `f[0] = 1`；`S ^ 1 << j` 比 `S` 小，所以 `S` 从小到大填。

```python
def count_arrangement(n):
    f = [0] * (1 << n)
    f[0] = 1                         # 出口 dfs(0) = 1
    for S in range(1, 1 << n):
        i = S.bit_count()            # S 里的数填满前 i 个位置
        for j in range(n):
            if S >> j & 1 and ((j + 1) % i == 0 or i % (j + 1) == 0):
                f[S] += f[S ^ 1 << j]
    return f[-1]
```

**对应题目。** LC 526 优美的排列
