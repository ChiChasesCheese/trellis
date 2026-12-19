---
id: problems-backend-drills-grid-k-eliminations
node: problems.backend-drills.web-crawler
type: qa
step: 3
---
## Q
网格里 0 是空地、1 是障碍，从左上角走到右下角，最多可以消除 k 个障碍，求最短步数，到不了返回 -1。BFS 的 visited 里存什么，为什么只存格子会错？

## A
**状态是（行，列，剩余消除次数）。同一个格子带着不同的剩余次数，是不同的状态，visited 要按状态记。**

```python
def shortest(grid, k):                           # 1 是障碍，最多可以消除 k 个；返回步数，不可达 -1
    m, n = len(grid), len(grid[0])
    if k >= m + n - 2: return m + n - 2          # 直线走过去最多遇到 m+n-3 个障碍
    seen = {(0, 0, k)}                           # 状态 = (行, 列, 剩余消除次数)
    q = deque([(0, 0, k, 0)])
    while q:
        r, c, left, d = q.popleft()
        if (r, c) == (m - 1, n - 1): return d
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < m and 0 <= nc < n:
                nl = left - grid[nr][nc]         # 踩进障碍就消耗一次
                if nl >= 0 and (nr, nc, nl) not in seen:
                    seen.add((nr, nc, nl)); q.append((nr, nc, nl, d + 1))
    return -1
```

反例，`k = 1`，终点在右下角：

```
0 0 1 0
1 0 1 1
0 1 0 0
```

正确答案是 5：走 `(0,0) → (0,1) → (1,1) → (2,1)` 消除这个障碍，再 `→ (2,2) → (2,3)`。把 visited 只按格子记，会返回 -1（邻居按先下、上、右、左展开）：从起点向下走进 `(1,0)`（障碍）消耗掉唯一的次数，先于从 `(0,1)` 过来的路径到达 `(1,1)`，格子被"占了"，带着剩余次数 1 的那条路被挡在外面，之后过不了 `(2,1)`。

四个测试：两个标准例子（`k = 1` 的 5 行 3 列网格是 6，`k = 1` 的不可达网格是 -1）；`k = 0` 退化成普通 BFS，两种情况都测，被障碍封死返回 -1；上面的反例；`k` 很大时的捷径，以及单格网格返回 0。

状态个数是行 × 列 × (k + 1)，时间和空间都是 O(m·n·k)。

**坑：** visited 只记格子。BFS 先到达的不一定是剩余次数最多的，较早到达的状态会挡掉剩余次数更多的状态。

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么 `k >= m + n - 2` 可以直接返回？最短路径有 `m + n - 2` 步，路上最多踩 `m + n - 3` 个障碍（起点和终点不算新踩），次数够就直接走直线
- 起点或终点是障碍呢？规格里先问；常见规定是起点和终点保证是空地

</details>

**知识点：** 带状态的 BFS（State-Augmented BFS）、visited 的键（State Identity）、最短路径（Shortest Path）
