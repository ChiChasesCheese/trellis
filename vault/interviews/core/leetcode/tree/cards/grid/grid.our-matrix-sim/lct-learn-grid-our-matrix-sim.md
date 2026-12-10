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
**场景。**
- 问题：你在做一个相册 App，用户点了「顺时针旋转 90 度」，图片是一块 `n × n` 的像素矩阵，内存又不够再申请一块同样大的。
- 做法：先认出这是整体变换：原地沿主对角线转置，再翻转每一行，每个像素就落到了新位置。
- LC 48：旋转图像，就是这个。
- LC 54：螺旋矩阵，按轨迹走，四个边界逐圈内收。
- LC 73：矩阵置零，拿首行首列当记事本，原地标记。
- LC 2482：先数出每行每列的汇总，再一格一格查表。

**一句话。** 矩阵模拟题先认出是四种动作里的哪一种：
- 按轨迹走（螺旋：四个边界逐圈内收，或撞墙就转向）
- 整体变换（旋转 = 转置 + 每行翻转）
- 原地标记（拿首行首列当记事本）
- 行列计数（先数每行每列，再一格一格查）

**一眼认出。**
- 二维矩阵，要求「原地」「`O(1)` 额外空间」
- 螺旋顺序遍历、顺时针旋转、转置
- 「把某一行某一列全部置零」
- 某格的答案只依赖所在行和所在列的汇总
- 看着像但不是：按「上下左右扩散」找连通块，是网格图 DFS 或 BFS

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
    while top <= bot and left <= right:       # 四个边界还围得出一圈
        res += matrix[top][left:right + 1]    # 上：整行，切片右端 +1 才含 right
        for r in range(top + 1, bot + 1):     # 右：从 top 下一行起，top 行的角已在上边取过
            res.append(matrix[r][right])
        if top < bot and left < right:        # 至少两行两列才有下、左，否则单行单列会倒着走回去
            res += matrix[bot][left:right][::-1]  # 下：倒着取，不含 right（右边已取）
            for r in range(bot - 1, top, -1):     # 左：自下向上，不含 bot、top 两个角
                res.append(matrix[r][left])
        top, bot = top + 1, bot - 1
        left, right = left + 1, right - 1
    return res

def rotate(matrix):                # LC 48
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):     # 转置：只换上三角，否则换两次又换回去
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()                 # 每行左右翻转，合起来就是顺时针 90°

def set_zeroes(matrix):            # LC 73
    m, n = len(matrix), len(matrix[0])
    row0 = 0 in matrix[0]                  # 首行原本有 0
    col0 = any(r[0] == 0 for r in matrix)  # 首列原本有 0
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][j] == 0:          # 第 i 行、第 j 列都要清：标在行首和列首
                matrix[i][0] = matrix[0][j] = 0
    for i in range(1, m):                  # 只扫内部，首行首列是标记，最后才处理
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:   # 所在行或所在列被标记
                matrix[i][j] = 0
    if row0:
        matrix[0][:] = [0] * n             # 切片赋值，原地改
    if col0:
        for r in matrix:
            r[0] = 0

def ones_minus_zeros(grid):        # LC 2482
    m, n = len(grid), len(grid[0])
    rows = [sum(r) for r in grid]
    cols = [sum(c) for c in zip(*grid)]   # zip(*grid) 逐列取
    # 行里 0 有 n - r 个、列里 0 有 m - c 个：
    # r + c - (n - r) - (m - c) = 2(r + c) - m - n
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

**它在哪儿。**
- **NumPy `np.rot90`：** `k = 1`（逆时针 90 度）是先 `flip` 再 `transpose`，`k = 3`（顺时针）是先 `transpose` 再 `flip`，对应本卡「旋转 = 转置 + 翻转」；`k = 2` 是两次 `flip`。NumPy 里这些只是改视图的下标顺序。

**对应题目。** LC 54 螺旋矩阵、LC 48 旋转图像、LC 73 矩阵置零、LC 2482 行和列中一和零的差值、LC 289 生命游戏、LC 723 粉碎糖果、LC 59 螺旋矩阵 II、LC 867 转置矩阵、LC 1582 二进制矩阵中的特殊位置
