---
id: lct-learn-dp-4-1-2
node: dp.4.1.2
type: qa
step: 1
---
## Q
**动态规划 › 经典线性 DP › 最长公共子序列（LCS） › 进阶**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在写一个文件名匹配功能：用户输入 `a*b?.log` 这样的模式，`*` 可以匹配任意长的一段，`?` 匹配一个字符。怎么判断一个文件名能不能匹配，`*` 吞多少字符才对？
- 做法：仍是前缀对前缀的二维表：文件名前 `i` 个字符能否被模式前 `j` 个字符匹配。先想末尾字符各自怎么消化，`*` 要么匹配空，要么多吞一个。
- LC 44：通配符匹配，就是这个。
- LC 10：正则表达式匹配，`*` 绑定前一个字符，可以零次或多次。
- LC 97：交错字符串，末字符来自 `s1` 或 `s2` 二选一。

**一句话。** LCS 进阶仍是前缀对前缀的二维 DP：`dfs(i, j)` 看 `s[:i]` 与 `t[:j]`（或模式 `p[:j]`），先想末尾字符各自怎么被消化，转移多了「匹配 / 不匹配 / 通配」的分支。

**一眼认出。**
- 两个字符串，其中一个带通配符（`*`、`?`、`.`）
- 问「`t` 在 `s` 的子序列里出现几次」
- 问 `s3` 能不能由 `s1` 和 `s2` 交错组成
- 答案是方案数或是否可行
- 看着像但不是：只求最长公共部分，是基础的最长公共子序列

下图：LC 115，同一张前缀表，转移换成「不用 / 用」两支相加。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 160">
<rect x="20" y="24" width="44" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="42.0" y="42.0" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">1</text>
<rect x="64" y="24" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="108" y="24" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="152" y="24" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="20" y="52" width="44" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="42.0" y="70.0" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">1</text>
<rect x="64" y="52" width="44" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="86.0" y="70.0" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">左上</text>
<rect x="108" y="52" width="44" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="130.0" y="70.0" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">上</text>
<rect x="152" y="52" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="20" y="80" width="44" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="42.0" y="98.0" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">1</text>
<rect x="64" y="80" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="108" y="80" width="44" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="130.0" y="98.0" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">本格</text>
<rect x="152" y="80" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="20" y="108" width="44" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="42.0" y="126.0" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">1</text>
<rect x="64" y="108" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="108" y="108" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="152" y="108" width="44" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<line x1="130.0" y1="72.0" x2="130.0" y2="81.0" stroke-width="1.2" stroke="currentColor"/>
<polygon points="130.0,81.0 127.0,74.7 133.0,74.7" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<line x1="100.0" y1="74.0" x2="112.0" y2="84.0" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="112.0,84.0 105.2,82.2 109.1,77.7" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="20" y="16" text-anchor="start" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">t 前缀 →</text>
<text x="210" y="40" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">不用 s[i-1]：上</text>
<text x="210" y="60" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">s[i-1] == t[j-1]：再加左上</text>
<text x="210" y="92" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">第 0 列 = 1：</text>
<text x="210" y="108" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">空的 t 恰有一种取法</text>
<text x="170" y="152" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">先想 s、t 的末尾字符各自怎么被消化</text>
</svg>

**① 记忆化搜索。**

```python
def num_distinct(s, t):
    @cache
    def dfs(i, j):               # s[:i] 的子序列中 t[:j] 出现的次数
        if j == 0:
            return 1             # 空串 t：恰一种取法（一个都不选）
        if i == 0:
            return 0             # s 用完了，t 还有剩
        res = dfs(i - 1, j)      # 不用 s[i - 1]
        if s[i - 1] == t[j - 1]:
            res += dfs(i - 1, j - 1)    # 用 s[i - 1] 配 t[j - 1]
        return res
    return dfs(len(s), len(t))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 列全为 `1`、第 0 行其余为 `0`，`i`、`j` 从小到大填。

```python
def num_distinct(s, t):
    m, n = len(s), len(t)
    f = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        f[i][0] = 1              # 出口 dfs(i, 0) = 1
    for i, x in enumerate(s, 1):
        for j, y in enumerate(t, 1):
            f[i][j] = f[i - 1][j]            # 不用 x
            if x == y:
                f[i][j] += f[i - 1][j - 1]   # 用 x 配 y
    return f[m][n]
```

**③ 空间优化。** 每格只读上一行的同列和左一列，压成一行；`j` 倒序，这样 `f[j - 1]` 还是上一行的值。

```python
def num_distinct(s, t):
    f = [1] + [0] * len(t)       # f[j]：上一行 f[i - 1][j]
    for x in s:
        for j in range(len(t), 0, -1):    # 倒序：f[j - 1] 还没被本行改过
            if x == t[j - 1]:
                f[j] += f[j - 1]
    return f[-1]
```

**要点。**
- 为什么对？：`s[i - 1]` 要么不用（沿用 `dfs(i - 1, j)`），要么用来匹配 `t[j - 1]`（`dfs(i - 1, j - 1)`），两类互不重叠所以相加。
- LC 97 怎么改？：`dfs(i, j)` 表示 `s1[:i]`、`s2[:j]` 能否交错成 `s3[:i+j]`，末字符来自 `s1` 或 `s2` 二选一；先比总长度。
- LC 44 怎么改？：`*` 取「匹配空 `dfs(i, j-1)`」或「多吞一个 `dfs(i-1, j)`」，`?` 和普通字符取斜上；第 `0` 行只有连续的 `*` 才为真。
- LC 10 怎么改？：`*` 绑定前一个字符：零次 `dfs(i, j-2)`，或前字符能匹配 `s[i-1]` 时 `dfs(i-1, j)`；`.` 匹配任意字符。

**易错点。**
- 只置 `f[0][0] = 1`：第 `0` 列每一行都要是 `1`，`("babgbag", "bag")` 得 `3`，应为 `5`。
- 相等时丢掉「不用」那一项：`("rabbbit", "rabbit")` 得 `1`，应为 `3`。
- LC 44 第 `0` 列设成 `True`：`("a", "")` 得 `True`，应为 `False`。
- ③ 的 `j` 正序：同一个字符被用两次，`("a", "aa")` 得 `1`，应为 `0`。
- ① 递归深度是 `m`：`s` 有 `1000` 个字符时 `RecursionError`，提交时用 ② 或 ③。

**对应题目。** LC 115 不同的子序列、LC 10 正则表达式匹配、LC 44 通配符匹配、LC 1639 通过给定词典构造目标字符串的方案数、LC 97 交错字符串
