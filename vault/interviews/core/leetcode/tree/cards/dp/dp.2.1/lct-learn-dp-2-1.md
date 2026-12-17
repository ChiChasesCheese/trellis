---
id: lct-learn-dp-2-1
node: dp.2.1
type: qa
step: 1
---
## Q
**动态规划 › 网格图 DP › 基础**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在给仓库机器人规划路线，地图每格有通行代价，机器人只能往下或往右走。到达某一格的最小代价，要从哪些格子转来，才不用把所有路线都枚举一遍？
- 做法：最后一步只能来自上方或左方，所以按行遍历，一格的答案取这两格较小的再加上自己；多开一圈哨兵省去边界特判。
- LC 64：最小路径和，就是这个。
- LC 62：不同路径，「取小再加自己」换成「上 + 左」，数有几条。
- LC 120：三角形最小路径和，自底向上，每格接下方和右下方两格里较小的。

**一句话。** 只能向下或向右时，`(i, j)` 只来自上方和左方：`dfs(i, j)` 是「走到这一格」的最优，取上方、左方较小的再加自己；表整体右下移一格，外圈放 `inf` 省去边界特判。

**一眼认出。**
- 二维网格，每步只能向右或向下（或自上一行的相邻格）
- 问路径数、最小或最大路径和
- 格子之间没有环
- 数据规模是 `m × n`，路线总数是指数级
- 看着像但不是：四个方向都能走时有环，要用 BFS 或最短路

下图：`(i, j)` 只能从上方或左方走来；外圈 `inf` 是出界，起点单独设成 `g[0][0]`。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 150">
<rect x="20" y="20" width="40" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2" stroke-dasharray="4 3"/>
<text x="40.0" y="38.0" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">inf</text>
<rect x="60" y="20" width="40" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="80.0" y="38.0" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">inf</text>
<rect x="100" y="20" width="40" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2" stroke-dasharray="4 3"/>
<text x="120.0" y="38.0" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">inf</text>
<rect x="140" y="20" width="40" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2" stroke-dasharray="4 3"/>
<text x="160.0" y="38.0" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">inf</text>
<rect x="20" y="48" width="40" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2" stroke-dasharray="4 3"/>
<text x="40.0" y="66.0" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">inf</text>
<rect x="60" y="48" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="80.0" y="66.0" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">1</text>
<rect x="100" y="48" width="40" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="120.0" y="66.0" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">4</text>
<rect x="140" y="48" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="160.0" y="66.0" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">5</text>
<rect x="20" y="76" width="40" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2" stroke-dasharray="4 3"/>
<text x="40.0" y="94.0" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">inf</text>
<rect x="60" y="76" width="40" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="80.0" y="94.0" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">2</text>
<rect x="100" y="76" width="40" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="120.0" y="94.0" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">7</text>
<rect x="140" y="76" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="160.0" y="94.0" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">6</text>
<rect x="20" y="104" width="40" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2" stroke-dasharray="4 3"/>
<text x="40.0" y="122.0" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">inf</text>
<rect x="60" y="104" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="80.0" y="122.0" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">6</text>
<rect x="100" y="104" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="120.0" y="122.0" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">8</text>
<rect x="140" y="104" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="160.0" y="122.0" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">7</text>
<line x1="120.0" y1="70.0" x2="120.0" y2="78.0" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="120.0,78.0 117.0,71.7 123.0,71.7" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<line x1="90.0" y1="90.0" x2="98.0" y2="90.0" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="98.0,90.0 91.7,93.0 91.7,87.0" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="200" y="40" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">grid = [[1,3,1],</text>
<text x="200" y="56" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">[1,5,1],[4,2,1]]</text>
<text x="200" y="84" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">f = min(上, 左) + g</text>
<text x="200" y="100" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">7 = min(4, 2) + 5</text>
<text x="200" y="128" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">外圈 inf 是出界</text>
</svg>

**① 记忆化搜索。**

```python
def min_path_sum(g):
    @cache
    def dfs(i, j):                # 走到 (i, j) 的最小和
        if i < 0 or j < 0:
            return inf            # 出界：不可达
        if i == j == 0:
            return g[0][0]        # 起点
        return min(dfs(i - 1, j), dfs(i, j - 1)) + g[i][j]   # 上方 / 左方
    return dfs(len(g) - 1, len(g[0]) - 1)
```

**② 递推。** 下标整体加一：`dfs(i, j)` 换成 `f[i + 1][j + 1]`，`i`、`j` 从小到大填。

```python
def min_path_sum(g):
    m, n = len(g), len(g[0])
    f = [[inf] * (n + 1) for _ in range(m + 1)]   # f 整体右下移一格：第 0 行、第 0 列是出界
    for i, row in enumerate(g):
        for j, x in enumerate(row):
            if i == j == 0:
                f[1][1] = x       # 出口 dfs(0, 0) = g[0][0]
            else:
                f[i + 1][j + 1] = min(f[i][j + 1], f[i + 1][j]) + x
    return f[m][n]
```

**③ 空间优化。** 每格只读上方和左方，压成一行：`f[j + 1]` 覆盖前是上方，`f[j]` 是刚算好的左方。

```python
def min_path_sum(g):
    f = [inf] * (len(g[0]) + 1)   # f[j + 1] 对应第 j 列，f[0] 是出界
    for i, row in enumerate(g):
        for j, x in enumerate(row):
            if i == j == 0:
                f[1] = x          # 起点
            else:
                f[j + 1] = min(f[j + 1], f[j]) + x
    return f[-1]
```

**要点。**
- 为什么对？：到 `(i, j)` 的路径最后一步只能来自上或左，行优先遍历时这两格已算好；哨兵取 `inf` 保证越界来源不会被选中。
- LC 62、63 怎么改？：`min(..) + g` 换成「上 + 左」，出界换成 `0`、起点 `f[1][1] = 1`；LC 63 障碍格直接保持 `0`。
- LC 120 怎么改？：自底向上：`f[i][j] = 自己 + min(下方, 右下方)`，最底行就是初值，答案是顶点；不需要哨兵。

**易错点。**
- 出界用 `0` 而不是 `inf`：`0` 被当成免费来源，`[[1],[2],[3]]` 得 `3`，应为 `6`。
- 漏了起点的单独赋值（`i == j == 0`）：整张表是 `inf`，`[[1,2],[3,4]]` 得 `inf`。
- LC 63 照搬 LC 62 把首行首列全设 `1`：`[[0,1,0]]` 得 `1`，应为 `0`，障碍之后不可达。
- 每步贪心走较小的邻格：`[[1,3,1],[1,5,1],[4,2,1]]` 得 `9`，应为 `7`。

**它在哪儿。**
- **Seam carving（内容感知图像缩放，Avidan & Shamir 2007）：** 找一条从上到下能量和最小的竖缝，做法是逐行 DP：每个像素的累计能量等于自己的能量加上上一行相邻三个像素中最小的累计能量，最后一行取最小值再回溯。与本卡同一个转移，只是来源从两格变成三格；用 DP 是因为竖缝的条数是指数级。

**对应题目。** LC 62 不同路径、LC 63 不同路径 II、LC 64 最小路径和、LC 120 三角形最小路径和
