---
slug: minimum-moves-to-spread-stones-over-grid
---
## Q
**LC 2850 将石头分散到网格图的最少移动次数**｜Medium

`3×3` 网格共 `9` 颗石头，每次把一颗石头移到相邻格。求让每格恰好一颗的最少移动次数。

## A
**一句话。** 多余石头和空格一一配对、代价是曼哈顿距离；排列型回溯：`dfs(i, cost)` 给第 `i` 颗多余石头挑一个没配过的空格 `j`，用 `used` 标记，叶子处取累计距离的最小值。

```python
def minimum_moves(grid):
    cells = [(r, c) for r in range(3) for c in range(3)]
    extra = [(r, c) for r, c in cells
             for _ in range(grid[r][c] - 1)]  # 多 k 颗算 k-1 次
    empty = [(r, c) for r, c in cells if grid[r][c] == 0]
    n = len(empty)               # 多余石头和空格一样多
    ans = inf
    used = [False] * n           # 空格 j 是否已被配走

    def dfs(i, cost):            # 第 i 颗多余石头去哪个空格
        nonlocal ans
        if i == n:               # 【核心】收答案：全配完，取最小
            ans = min(ans, cost)
            return
        a, b = extra[i]
        for j in range(n):
            if used[j]:
                continue
            c, d = empty[j]
            used[j] = True       # 【核心】选
            dfs(i + 1, cost + abs(a - c) + abs(b - d))  # 【核心】往下走
            used[j] = False      # 【核心】撤销

    dfs(0, 0)
    return ans
```

**复杂度。** 时间 `O(E!)`（`E<=8` 个空格，树的节点数约 `e·E!`），空间 `O(E)`。

**易错点。**
- 一格多颗只算一颗：`[[1,3,0],[1,0,0],[1,0,3]]` 得 `2`，应为 `4`。
- 漏掉 `used[j] = False`：只有第一个叶子被算到，`[[0,2,0],[2,1,1],[1,1,1]]` 得 `4`，应为 `2`。

**追问。**
- 网格更大怎么办？：排列爆炸，改状压 DP（`dp[mask]`）或匈牙利算法 `O(E^3)`。
- 每格需求量不同？：变成运输问题，用最小费用最大流。
- 还有别的写法吗？：`min(... for order in permutations(empty))` 直接枚举空格的全排列，代码最短，但不能边走边累计，也没法剪枝。

**同模式。** LC 1066 校园自行车分配 II、LC 1947 最大兼容性评分和、LC 2172 数组的最大与和、LC 1879 两个数组最小的异或值之和
