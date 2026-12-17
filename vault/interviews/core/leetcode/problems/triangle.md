---
slug: triangle
---
## Q
**LC 120 三角形最小路径和**｜Medium

给三角形 `triangle`，自顶向下每步只能走到下一行的相邻位置（第 `i` 列或第 `i+1` 列），求最小路径和。

## A
**一句话。** `dfs(i, j)` 是从 `(i, j)` 走到底边的最小和：自己加下方两个相邻格中较小的，底行就是出口，答案是 `dfs(0, 0)`。

**① 记忆化搜索。**

```python
def minimum_total(triangle):
    n = len(triangle)
    @cache
    def dfs(i, j):                # 从 (i, j) 走到底边的最小和
        if i == n - 1:
            return triangle[i][j] # 出口：底行
        # 正下方 / 右下方
        return triangle[i][j] + min(dfs(i + 1, j), dfs(i + 1, j + 1))
    return dfs(0, 0)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成底行，`i` 从下往上、`j` 从小到大填。

```python
def minimum_total(triangle):
    n = len(triangle)
    f = [row[:] for row in triangle]    # 出口 dfs(n-1, j) = 底行的数
    for i in range(n - 2, -1, -1):
        for j, x in enumerate(triangle[i]):
            f[i][j] = x + min(f[i + 1][j], f[i + 1][j + 1])
    return f[0][0]
```

**③ 空间优化。** 每格只读下一行，压成一行：`j` 从小到大时，`f[j + 1]` 还是下一行的值。

```python
def minimum_total(triangle):
    f = triangle[-1][:]           # 先放底行
    for i in range(len(triangle) - 2, -1, -1):
        for j, x in enumerate(triangle[i]):
            f[j] = x + min(f[j], f[j + 1])   # 正下方 / 右下方
    return f[0]
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 贪心每步选下一行较小的：`[[-1],[2,3],[1,-1,-3]]` 贪心得 `0`，最优是 `-1`。
- ③ 里 `j` 倒序：`f[j + 1]` 已经被本行改过，`[[2],[3,4],[6,5,7]]` 得 `11`，应为 `10`。
- ① 漏了 `@cache`：同一个 `dfs(i, j)` 被反复算，`n=25` 的三角形要调用 `33554431` 次。

**追问。**
- 怎么输出路径本身？：用 ② 的整表，从 `(0,0)` 起每步走到 `f` 更小的后继。
- 每步可走左、中、右三个位置呢？：就是 LC 931，转移多一项。

**同模式。** LC 64 最小路径和、LC 931 下降路径最小和、LC 62 不同路径、LC 118 杨辉三角
