---
slug: minimum-falling-path-sum
---
## Q
**LC 931 下降路径最小和**｜Medium

`n × n` 的整数矩阵。下降路径从第一行任一元素出发，每步走到下一行的正下方、左下方或右下方，直到最后一行。求路径元素和的最小值。

## A
**一句话。** `dfs(i, j)` 是走到 `(i, j)` 的最小路径和，等于该格的值加上上一行相邻三格中的最小值；答案是最后一行的最小值。

**① 记忆化搜索。**

```python
def min_falling_path_sum(matrix):
    n = len(matrix)
    @cache
    def dfs(i, j):                # 走到 (i, j) 的最小和
        if j < 0 or j == n:
            return inf            # 出了左右边界
        if i == 0:
            return matrix[0][j]   # 出口：第一行
        # 上一行的左上 / 正上 / 右上
        return matrix[i][j] + min(dfs(i - 1, j - 1), dfs(i - 1, j), dfs(i - 1, j + 1))
    return min(dfs(n - 1, j) for j in range(n))    # 终点在最后一行任意一列
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第一行，`i` 从小到大填；出界的 `inf` 用切片自动略过。

```python
def min_falling_path_sum(matrix):
    n = len(matrix)
    f = [row[:] for row in matrix]    # 出口 dfs(0, j) = matrix[0][j]
    for i in range(1, n):
        for j in range(n):
            # 上一行的 j-1、j、j+1，切片自动处理边界
            f[i][j] += min(f[i - 1][max(j - 1, 0):j + 2])
    return min(f[-1])
```

**③ 空间优化。** 每格只读上一行，只留一行，每处理完一行就换成新的。

```python
def min_falling_path_sum(matrix):
    f = matrix[0]                 # 上一行的最小和
    for row in matrix[1:]:
        f = [x + min(f[max(j - 1, 0):j + 2]) for j, x in enumerate(row)]
    return min(f)
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 切片左端写成 `j - 1`：`j = 0` 时变成 `-1`，切片 `f[i-1][-1:2]` 丢掉了 `j = 0` 那一格，`[[1,5],[2,9]]` 得 `7`，应为 `3`，必须用 `max(j - 1, 0)`。
- 返回 `f[n-1][0]`：终点可以在最后一行的任意一列，要取整行的最小值。
- ① 漏了 `@cache`：同一个 `dfs(i, j)` 被反复算，`n=12` 要调用 `2353806` 次。

**追问。**
- 路径本身怎么还原？：用 ② 的整表，从最后一行最小处起，每步回到上一行三格中 `f` 最小的那格。

**同模式。** LC 120 三角形最小路径和、LC 64 最小路径和
