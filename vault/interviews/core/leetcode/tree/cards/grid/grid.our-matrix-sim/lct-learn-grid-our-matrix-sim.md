---
id: lct-learn-grid-our-matrix-sim
node: grid.our-matrix-sim
type: qa
step: 1
---
## Q
**网格图 › 矩阵模拟（螺旋、转置、原地标记、行列计数）**｜学习卡

套路是什么？

## A
**一句话。** 矩阵模拟题先认出是四种动作里的哪一种：按轨迹走（螺旋：四个边界逐圈内收，或撞墙就转向）、整体变换（旋转 = 转置 + 每行翻转）、原地标记（拿首行首列当记事本）、行列计数（先数每行每列，再一格一格查）。

**例子。** LC 54，`3 × 4` 矩阵，`top=0, bot=2, left=0, right=3`。

- 第 1 圈：上 `1 2 3 4`，右 `8 12`，下 `11 10 9`，左 `5`。
- 四个边界各收一格：`top=1, bot=1, left=1, right=2`，剩一行两列。
- 第 2 圈：上 `6 7`；只有一行（`top == bot`），不再走下、左，结束。
- 结果 `1 2 3 4 8 12 11 10 9 5 6 7`。

```python
def spiral_order(matrix):          # LC 54
    res = []
    top, bot = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bot and left <= right:
        res += matrix[top][left:right + 1]    # 上
        for r in range(top + 1, bot + 1):     # 右
            res.append(matrix[r][right])
        if top < bot and left < right:   # 至少两行两列才有下、左
            res += matrix[bot][left:right][::-1]  # 下
            for r in range(bot - 1, top, -1):     # 左
                res.append(matrix[r][left])
        top, bot = top + 1, bot - 1
        left, right = left + 1, right - 1
    return res

def rotate(matrix):                # LC 48
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):     # 只换上三角
            matrix[i][j], matrix[j][i] = \
                matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()

def set_zeroes(matrix):            # LC 73
    m, n = len(matrix), len(matrix[0])
    row0 = 0 in matrix[0]                  # 首行原本有 0
    col0 = any(r[0] == 0 for r in matrix)  # 首列原本有 0
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][j] == 0:          # 记在首行首列
                matrix[i][0] = matrix[0][j] = 0
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if row0:
        matrix[0][:] = [0] * n
    if col0:
        for r in matrix:
            r[0] = 0

def ones_minus_zeros(grid):        # LC 2482
    m, n = len(grid), len(grid[0])
    rows = [sum(r) for r in grid]
    cols = [sum(c) for c in zip(*grid)]
    return [[2 * (rows[i] + cols[j]) - m - n
             for j in range(n)] for i in range(m)]
```

**要点。**
- **螺旋有两种写法：** 四边界逐圈内收（LC 54），或者按右、下、左、上的方向走、下一格越界或已填就顺时针转向（LC 59 螺旋矩阵 II，转向写成 `dr, dc = dc, -dr`）；方向法不用管边界，但要一个“已访问”标记。
- **旋转 = 转置 + 翻转：** 顺时针 90 度先沿主对角线转置，再翻转每一行；逆时针是先翻转每一行再转置。
- **原地标记：** 首行首列既要当标记又有自己的数据，所以先用两个布尔值记它们原本有没有 `0`，最后再处理。
- **行列计数：** 一格的答案只依赖所在行和所在列的汇总，先各数一遍，再查表，把 `O(mn(m+n))` 降到 `O(mn)`；`zip(*grid)` 按列取。

**易错点。**
- **单行或单列重复走：** `[[1,2,3]]` 在第一圈走完上、右之后，若不判断 `top < bot`，会把 `2 1` 又倒着加一遍，得到 `1 2 3 2 1`。
- **标记顺序：** 置零时先按标记清内部，最后才清首行首列；先清首行会把标记擦掉，整列被误清。
- **转置换全矩阵：** 内层 `j` 从 0 开始会换两遍等于没换；要从 `i + 1` 起。
- **边走边改计数：** LC 2482 的行列计数必须先全部数完，再统一算答案，不能一边数一边填。

**对应题目。** LC 54 螺旋矩阵、LC 48 旋转图像、LC 73 矩阵置零、LC 2482 行和列中一和零的差值、LC 289 生命游戏、LC 723 粉碎糖果、LC 59 螺旋矩阵 II、LC 867 转置矩阵、LC 1582 二进制矩阵中的特殊位置
