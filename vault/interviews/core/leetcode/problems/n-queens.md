---
slug: n-queens
---
## Q
**LC 51 N 皇后**｜Hard

在 `n x n` 棋盘上放 `n` 个互不攻击（同行、同列、同斜线）的皇后，返回所有摆法。

## A
**一句话。** 按行填数：`dfs(i)` 给第 `i` 行挑一个列 `j`，用列、副对角线（`i + j`）、主对角线（`i - j + n - 1`，加 `n - 1` 防负下标）三个标记判冲突，三个一起置位、一起复位。

```python
def solve_n_queens(n):
    ans, path = [], []           # path[i]：第 i 行皇后的列
    on_col = [False] * n         # 列 j 是否已有皇后
    diag1 = [False] * (2 * n - 1)  # 副对角线 i + j
    diag2 = [False] * (2 * n - 1)  # 主对角线 i - j + n - 1（防负下标）
    def dfs(i):                  # 第 i 行放皇后
        if i == n:               # 【核心】收答案：n 行都放好了
            ans.append(["." * j + "Q" + "." * (n - j - 1)
                        for j in path])
            return
        for j in range(n):
            a, b = i + j, i - j + n - 1   # 两条对角线的下标
            if on_col[j] or diag1[a] or diag2[b]:
                continue         # 【剪枝】列或对角线冲突，这格不能放
            path.append(j)       # 【核心】选
            on_col[j] = diag1[a] = diag2[b] = True
            dfs(i + 1)           # 【核心】往下走：下一行
            path.pop()           # 【核心】撤销
            on_col[j] = diag1[a] = diag2[b] = False
    dfs(0)
    return ans
```

**复杂度。** 时间 `O(n!)`（冲突剪枝后远小于），空间 `O(n)`。

**易错点。**
- 少查一条对角线：`n=4` 得 7 个解，应为 2 个。
- 回溯只复位列、漏掉两个对角线标记：后面的分支被错误剪枝，`n=4` 得 0 个解。
- 行字符串写成 `"." * j + "Q" + "." * (n - j)`：每行多一格，长度成了 `n + 1`。

**追问。**
- 只要解的个数（LC 52）？：用位运算表示列和两条对角线，`n=12` 也能很快算完。
- 怎么再提速？：利用左右对称只搜第一行前一半，结果翻倍，`n` 为奇数时中间列单独算。

**同模式。** LC 52 N 皇后 II、LC 37 解数独、LC 46 全排列、LC 79 单词搜索
