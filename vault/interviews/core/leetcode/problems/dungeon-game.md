---
slug: dungeon-game
---
## Q
**LC 174 地下城游戏**｜Hard

骑士从网格左上走到右下（只能向右或向下），每格 `dungeon[i][j]` 加减血量，血量任何时刻必须 `>= 1`。求最低初始血量。

## A
**一句话。** 倒推：`dfs(i, j)` 是进入 `(i, j)` 前至少要有的血量，等于 `max(1, min(dfs(下), dfs(右)) - d[i][j])`，`d` 即 `dungeon`；终点只要求离开时血量 `>= 1`。

**① 记忆化搜索。**

```python
def calculate_minimum_hp(d):
    m, n = len(d), len(d[0])
    @cache
    def dfs(i, j):                # 进入 (i, j) 前至少要有的血量
        if i == m or j == n:
            return inf            # 出界：此路不通
        if i == m - 1 and j == n - 1:
            need = 1              # 终点：离开时只要 >= 1
        else:
            need = min(dfs(i + 1, j), dfs(i, j + 1))   # 往下 / 往右，取要求低的
        return max(1, need - d[i][j])    # 进来时扣掉这格加的血；血量任何时刻 >= 1
    return dfs(0, 0)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出界变成多一圈 `inf` 哨兵，终点的 `need = 1` 变成终点右、下两格填 `1`；`i`、`j` 从大到小填。

```python
def calculate_minimum_hp(d):
    m, n = len(d), len(d[0])
    f = [[inf] * (n + 1) for _ in range(m + 1)]   # 出口：出界为 inf
    f[m][n - 1] = f[m - 1][n] = 1     # 仅终点的右、下是 1
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            need = min(f[i + 1][j], f[i][j + 1])  # 下一格的需求
            f[i][j] = max(1, need - d[i][j])
    return f[0][0]
```

**③ 空间优化。** `f[i][j]` 只读下一行同列和本行右边一格，压成一行，`j` 倒序：写 `f[j]` 前它是下一行的值，`f[j + 1]` 已是本行的值。

```python
def calculate_minimum_hp(d):
    m, n = len(d), len(d[0])
    f = [inf] * (n + 1)           # f[j]：还没覆盖时是下一行的值
    f[n - 1] = 1                  # 终点下面那格是 1
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            f[j] = max(1, min(f[j], f[j + 1]) - d[i][j])
    return f[0]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 走总和最大的路径：`[[-6,-1,6],[1,1,2]]` 总和最大的路径要 `8`，另一条只要 `7`。
- 漏掉 `max(1, ...)`：`[[5]]` 应得 `1`，会得 `-4`。
- 哨兵整圈放 `1`：边上的格子借道不存在的格子，示例 1 得 `6`，应为 `7`。

**追问。**
- 为什么不能正向 DP？：正向要同时记「当前血量」和「路径最低点」两个量，互相牵制；倒推只需一个量。
- 要输出路径？：每格比较两个后继，记下较小者的方向。

**同模式。** LC 64 最小路径和、LC 62 不同路径、LC 120 三角形最小路径和、LC 741 摘樱桃
