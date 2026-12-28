---
slug: minimum-ascii-delete-sum-for-two-strings
---
## Q
**LC 712 两个字符串的最小ASCII删除和**｜Medium

给两个字符串 `s1`、`s2`，每次可删除其中某个字符，代价是它的 ASCII 值。求使两个字符串相等的最小总代价。

## A
**一句话。** 类最长公共子序列的 DP：`dfs(i, j)` 是让 `s1[:i]` 与 `s2[:j]` 相等的最小删除和；末尾相同都保留，不同就删其中一个末尾，代价是它的 ASCII 值。

**① 记忆化搜索。**

```python
def minimum_delete_sum(s1, s2):
    m, n = len(s1), len(s2)
    @cache
    def dfs(i, j):               # 让 s1[:i] 与 s2[:j] 相等的最小删除和
        if i == 0:
            return sum(map(ord, s2[:j]))    # s1 空了：s2 剩下的全删
        if j == 0:
            return sum(map(ord, s1[:i]))    # s2 空了：s1 剩下的全删
        if s1[i - 1] == s2[j - 1]:
            return dfs(i - 1, j - 1)        # 末尾相同：都保留
        return min(dfs(i - 1, j) + ord(s1[i - 1]),    # 删 s1 末尾
                   dfs(i, j - 1) + ord(s2[j - 1]))    # 删 s2 末尾
    return dfs(m, n)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行、第 0 列：另一边为空，全删的 ASCII 前缀和；`i`、`j` 从小到大填。

```python
def minimum_delete_sum(s1, s2):
    m, n = len(s1), len(s2)
    f = [[0] * (n + 1) for _ in range(m + 1)]
    for i, x in enumerate(s1, 1):    # 出口 dfs(i, 0)：s1 前缀全删
        f[i][0] = f[i - 1][0] + ord(x)
    for j, y in enumerate(s2, 1):    # 出口 dfs(0, j)：s2 前缀全删
        f[0][j] = f[0][j - 1] + ord(y)
    for i, x in enumerate(s1, 1):
        for j, y in enumerate(s2, 1):
            if x == y:               # 末尾相同：都保留
                f[i][j] = f[i - 1][j - 1]
            else:                    # 删 s1[i-1] 或删 s2[j-1]
                f[i][j] = min(f[i - 1][j] + ord(x),
                              f[i][j - 1] + ord(y))
    return f[m][n]
```

**③ 空间优化。** 每格只用到上一行和本行左边，压成一行；左上角在覆盖前用 `pre` 记住，第 0 列也要随行更新。

```python
def minimum_delete_sum(s1, s2):
    f = [0] * (len(s2) + 1)
    for j, y in enumerate(s2, 1):    # 第 0 行：s2 前缀全删
        f[j] = f[j - 1] + ord(y)
    for x in s1:
        pre = f[0]                   # 左上角 f[i-1][j-1]
        f[0] += ord(x)               # 第 0 列：s1 前缀全删
        for j, y in enumerate(s2, 1):
            tmp = f[j]               # 覆盖前存下：它是下一格的左上角
            if x == y:
                f[j] = pre
            else:
                f[j] = min(f[j] + ord(x), f[j - 1] + ord(y))
            pre = tmp
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 边界只填 `0`：一边为空时另一边必须全删，代价是前缀 ASCII 和，`("a","")` 得 `0`，应为 `97`。
- 把代价当成 `1`：这里删每个字符代价是 ASCII 值，不能直接套编辑距离的 `+1`。
- ③ 忘了更新第 0 列：`f[0]` 一直是 `0`，`("a","b")` 得 `98`，应为 `195`。

**追问。**
- 还有别的做法吗？：答案 = 两串 ASCII 总和 − 2 × 最大 ASCII 权重公共子序列。
- 换成只能删 `s1`？：剩下的必须正好是 `s2`，所以 `s2` 要是 `s1` 的子序列，否则无解；有解时代价就是两串 ASCII 和之差。

**同模式。** LC 583 两个字符串的删除操作、LC 1143 最长公共子序列、LC 72 编辑距离
