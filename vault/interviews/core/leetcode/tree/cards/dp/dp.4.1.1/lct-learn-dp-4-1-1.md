---
id: lct-learn-dp-4-1-1
node: dp.4.1.1
type: qa
step: 1
---
## Q
**动态规划 › 经典线性 DP › 最长公共子序列（LCS） › 基础**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在写代码比较工具：两个版本的文件，各有几百行，怎么找出两个版本里「一样、且顺序没变」的最长一批行，其余的行才算改动？
- 做法：看两个文件前 `i` 行和前 `j` 行：末尾两行相同就配成一对，一起去掉；不同就丢掉其中一个末尾，取较优的。
- LC 1143：最长公共子序列，就是这个。
- LC 72：编辑距离，改动最少几步，不同时在替换、删除、插入里取最小。
- LC 718：最长重复子数组，要求连续，不同就归零。

**一句话。** 两个序列的前缀 DP：`f[i][j]` 看 `a[:i]` 与 `b[:j]`，末尾相等就一起去掉，不等就丢掉其中一个末尾取最优。

**一眼认出。**
- 两个序列（字符串或数组）
- 问最长公共部分、最少删几个或改几个能让两串相同
- 元素可以不连续但要保持顺序
- 两串各 `n <= 1000` 左右
- 看着像但不是：要求公共部分连续（子串、子数组）时，不等直接归零，答案取全表最大值

下图：`f[i+1][j+1]` 只看左上、上、左三格。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 150">
<rect x="20" y="20" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="66" y="20" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="112" y="20" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="158" y="20" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="20" y="48" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="66" y="48" width="46" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="89.0" y="66.0" text-anchor="middle" font-size="9" font-family="sans-serif" fill="currentColor">左上</text>
<rect x="112" y="48" width="46" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="135.0" y="66.0" text-anchor="middle" font-size="9" font-family="sans-serif" fill="currentColor">上</text>
<rect x="158" y="48" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="20" y="76" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="66" y="76" width="46" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="89.0" y="94.0" text-anchor="middle" font-size="9" font-family="sans-serif" fill="currentColor">左</text>
<rect x="112" y="76" width="46" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="135.0" y="94.0" text-anchor="middle" font-size="9" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">f[i+1][j+1]</text>
<rect x="158" y="76" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="20" y="104" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="66" y="104" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="112" y="104" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="158" y="104" width="46" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<line x1="105.0" y1="70.0" x2="117.0" y2="80.0" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="117.0,80.0 110.2,78.2 114.1,73.7" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<line x1="135.0" y1="68.0" x2="135.0" y2="77.0" stroke-width="1.2" stroke="currentColor"/>
<polygon points="135.0,77.0 132.0,70.7 138.0,70.7" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<line x1="102.0" y1="90.0" x2="111.0" y2="90.0" stroke-width="1.2" stroke="currentColor"/>
<polygon points="111.0,90.0 104.7,93.0 104.7,87.0" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="215" y="40" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">a[i] == b[j]：</text>
<text x="215" y="56" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">左上 + 1，一起去掉</text>
<text x="215" y="84" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">a[i] ≠ b[j]：</text>
<text x="215" y="100" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">max(上, 左)</text>
<text x="215" y="116" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">丢掉其中一个末尾</text>
<text x="215" y="140" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">第 0 行 / 列：空串 = 0</text>
</svg>

**① 记忆化搜索。**

```python
def lcs(a, b):
    @cache
    def dfs(i, j):               # a[:i] 与 b[:j] 的最长公共子序列长度
        if i == 0 or j == 0:
            return 0             # 有一个是空串
        if a[i - 1] == b[j - 1]:
            return dfs(i - 1, j - 1) + 1            # 末尾配上
        return max(dfs(i - 1, j), dfs(i, j - 1))    # 丢 a 末尾或丢 b 末尾
    return dfs(len(a), len(b))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行、第 0 列，`i`、`j` 从小到大填。

```python
def lcs(a, b):
    m, n = len(a), len(b)
    f = [[0] * (n + 1) for _ in range(m + 1)]      # 出口：第 0 行、第 0 列为 0
    for i, x in enumerate(a, 1):
        for j, y in enumerate(b, 1):
            if x == y:
                f[i][j] = f[i - 1][j - 1] + 1
            else:
                f[i][j] = max(f[i - 1][j], f[i][j - 1])
    return f[m][n]
```

**③ 空间优化。** 每格只用到上一行和本行左边，压成一行；左上角在覆盖前用 `pre` 记住。

```python
def lcs(a, b):
    f = [0] * (len(b) + 1)       # f[j]：还没覆盖时是上一行的值
    for x in a:
        pre = 0                  # 左上角 f[i-1][j-1]
        for j, y in enumerate(b, 1):
            tmp = f[j]           # 覆盖前存下：它是下一格的左上角
            f[j] = pre + 1 if x == y else max(f[j], f[j - 1])
            pre = tmp
    return f[-1]
```

**要点。**
- 为什么对？：看两串末尾：相等则它们一定可以配成一对（斜上加一）；不等则两者至少有一个不在公共部分，丢掉其一取大。
- LC 72 怎么改？：`f[i][0] = i`、`f[0][j] = j`；末尾相等取斜上，不等取「替换 `f[i-1][j-1]`、删除 `f[i-1][j]`、插入 `f[i][j-1]`」最小再加 `1`。
- LC 718 怎么改？：子数组要连续：不等直接归零，相等取斜上加一，答案是全表最大值，不是右下角。

**易错点。**
- LCS 不等时归零（按子串处理）：`"abcde"` 与 `"ace"` 得 `1`，应为 `3`。
- LC 718 答案取 `f[m][n]`：子数组可在任意位置结束，要取全表最大值。
- LC 72 边界没初始化：`("", "a")` 得 `0`，应为 `1`。
- ③ 漏了 `pre`、直接读 `f[j - 1]` 当左上角：它已经是本行的新值，`("a","aa")` 得 `2`，应为 `1`，同一个字符配了两次。
- ① 递归深度可到 `m + n`：两串各 `1000` 时超过 Python 默认上限 `1000`，提交时用 ②。

**它在哪儿。**
- **`diff` 与 `git diff`：** 两个文件的差异就是在行序列上找最长公共子序列，不在公共子序列里的行就是删掉或新增的行。经典 Unix `diff` 出自 Hunt 和 McIlroy 1976 年的论文，也是基于 LCS，Git 默认用 Myers 的 `O(ND)` 算法求最短编辑脚本（只允许增删时，它和 LCS 互相等价）。
- **生物信息学序列比对（Needleman–Wunsch）：** 两条 DNA 或蛋白质序列做全局比对，用的就是「前缀对前缀」的二维表，只是匹配、不匹配和空位各有自己的得分，不再只是加一。

**对应题目。** LC 1143 最长公共子序列、LC 72 编辑距离、LC 718 最长重复子数组
