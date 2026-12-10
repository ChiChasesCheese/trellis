---
slug: candy-crush
---
## Q
**LC 723 糖果消除**｜Medium

`board` 中正整数是糖果种类，`0` 是空位。同时粉碎所有横向或纵向三连及以上的同种糖果，上方糖果下落，重复到稳定，返回最终棋盘。

## A
**一句话。** 模拟：每轮先在原地把全部三连标成负数（标记时按绝对值比较）、再逐列把正数压到底、上面补 `0`，直到没有可粉碎的。

```python
def candy_crush(board):
    m, n = len(board), len(board[0])
    while True:
        found = False
        for i in range(m):
            for j in range(n):
                v = abs(board[i][j])     # 已标记的格子是负数，种类取绝对值
                if v == 0:
                    continue
                if j + 2 < n and abs(board[i][j+1]) == v == abs(board[i][j+2]):   # 横向三连
                    found = True
                    for k in range(j, j + 3):
                        board[i][k] = -v     # 原地标成负数，先不清除：另一方向还要比较
                if i + 2 < m and abs(board[i+1][j]) == v == abs(board[i+2][j]):   # 纵向三连
                    found = True
                    for k in range(i, i + 3):
                        board[k][j] = -v
        if not found:
            return board
        for j in range(n):       # 每列：正数从底向上压实，上面补 0（负数就是被粉碎的，跳过）
            w = m - 1            # w：下一个要写入的行
            for i in range(m - 1, -1, -1):
                if board[i][j] > 0:
                    board[w][j] = board[i][j]
                    w -= 1
            while w >= 0:
                board[w][j] = 0
                w -= 1
```

**复杂度。** 时间 `O((mn)^2)`，空间 `O(mn)`。

**易错点。**
- 边找边清零：先清横向会破坏纵向三连，`[[1,1,1],[0,1,0],[0,1,0]]` 只清掉一部分，应全清。
- 比较时忘了取绝对值：已标成负数的格子还要参与另一方向的三连判断。
- 只做一轮：下落后可能出现新的三连，必须循环到稳定。

**追问。**
- 每次粉碎要计分？：清零前累加粉碎的格数。
- 不想改原数组？：用 `set` 记下待粉碎的坐标，标完再统一清零。

**同模式。** LC 289 生命游戏、LC 529 扫雷游戏、LC 48 旋转图像、LC 54 螺旋矩阵
