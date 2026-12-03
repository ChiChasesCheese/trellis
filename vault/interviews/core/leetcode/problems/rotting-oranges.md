---
slug: rotting-oranges
---
## Q
**LC 994 腐烂的橘子**｜Medium

网格里 `2` 是烂橘子，`1` 是新鲜橘子；每分钟烂橘子把上下左右的新鲜橘子变烂。求全部变烂的最少分钟数，做不到返回 `-1`。

## A
**一句话。** 所有烂橘子同时当第 0 圈入队做多源 BFS，`dis[i][j]` 是第几分钟烂掉；答案是新鲜橘子 `dis` 的最大值，有烂不到的返回 `-1`。

**图解。** 格中数字是第几分钟烂掉，同一层 BFS 同一分钟，最后一层是答案。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 130">
<rect x="24" y="14" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.5" stroke="currentColor" stroke-width="1.2"/>
<text x="41.0" y="35.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="58" y="14" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.38" stroke="currentColor" stroke-width="1.2"/>
<text x="75.0" y="35.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="92" y="14" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.27" stroke="currentColor" stroke-width="1.2"/>
<text x="109.0" y="35.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="24" y="48" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.38" stroke="currentColor" stroke-width="1.2"/>
<text x="41.0" y="69.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="58" y="48" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.27" stroke="currentColor" stroke-width="1.2"/>
<text x="75.0" y="69.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="92" y="48" width="34" height="34" rx="1" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<rect x="24" y="82" width="34" height="34" rx="1" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<rect x="58" y="82" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.17" stroke="currentColor" stroke-width="1.2"/>
<text x="75.0" y="103.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="92" y="82" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.09" stroke="currentColor" stroke-width="1.2"/>
<text x="109.0" y="103.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">4</text>
<text x="150" y="32" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">格中数字：第几分钟烂掉</text>
<text x="150" y="54" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">0 是一开始就烂的</text>
<text x="150" y="76" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">灰格是空地</text>
<text x="150" y="102" text-anchor="start" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">最后一层 = 4 分钟</text>
</svg>

```python
def oranges_rotting(grid):
    m, n = len(grid), len(grid[0])
    dis = [[-1] * n for _ in range(m)]  # -1 同时当未访问
    q = deque()
    for i in range(m):
        for j in range(n):
            if grid[i][j] == 2:
                dis[i][j] = 0       # 所有烂橘子是第 0 圈
                q.append((i, j))
    while q:
        i, j = q.popleft()
        for x, y in (i+1, j), (i-1, j), (i, j+1), (i, j-1):
            if (0 <= x < m and 0 <= y < n
                    and grid[x][y] == 1 and dis[x][y] < 0):
                dis[x][y] = dis[i][j] + 1   # 入队时就标记
                q.append((x, y))
    ans = 0
    for i in range(m):
        for j in range(n):
            if grid[i][j] == 1:
                if dis[i][j] < 0:   # 永远烂不到的新鲜橘子
                    return -1
                ans = max(ans, dis[i][j])
    return ans
```

**复杂度。** 时间 `O(mn)`，空间 `O(mn)`。

**易错点。**
- 忘了检查烂不到的新鲜橘子：`[[2,1,1],[0,1,1],[1,0,1]]` 左下角的 `1` 永远是 `-1`，只取最大 `dis` 会得 `4`，应为 `-1`。
- 拿整张表的 `dis` 判不可达（`min(dis) < 0`）：空格 `0` 的 `dis` 也是 `-1`，`[[0,2]]` 会得 `-1`，应为 `0`；只看 `grid == 1` 的格子。

**追问。**
- 还有别的写法吗？：原地把新鲜橘子改成 `2`，一层一层 `for _ in range(len(q))` 数分钟，再用 `fresh` 计数判 `-1`，省掉 `dis` 网格但会改输入。
- 为什么不用 DFS？：DFS 先到的不一定最早，要反复更新；BFS 按层走，先到即最早。

**同模式。** LC 542 01 矩阵、LC 286 墙与门、LC 1162 地图分析
