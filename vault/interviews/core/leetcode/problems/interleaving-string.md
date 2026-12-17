---
slug: interleaving-string
---
## Q
**LC 97 交错字符串**｜Medium

判断 `s3` 能否由 `s1` 和 `s2` 交错组成：各自内部字符顺序不变，每次取下一个未用字符，两者恰好用完。

## A
**一句话。** `dfs(i, j)` 表示 `s1[:i]` 与 `s2[:j]` 能否交错成 `s3[:i + j]`：末字符 `s3[i + j - 1]` 要么是 `s1[i - 1]`（再看 `dfs(i - 1, j)`），要么是 `s2[j - 1]`（再看 `dfs(i, j - 1)`）。

**① 记忆化搜索。**

```python
def is_interleave(s1, s2, s3):
    if len(s1) + len(s2) != len(s3):
        return False
    @cache
    def dfs(i, j):               # s1[:i] 与 s2[:j] 能否交错成 s3[:i + j]
        if i == 0 and j == 0:
            return True          # 都是空串
        c = s3[i + j - 1]        # 末字符
        if i > 0 and s1[i - 1] == c and dfs(i - 1, j):
            return True          # 末字符取自 s1
        return j > 0 and s2[j - 1] == c and dfs(i, j - 1)    # 取自 s2
    return dfs(len(s1), len(s2))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成 `f[0][0] = True`，`i`、`j` 从小到大填。

```python
def is_interleave(s1, s2, s3):
    m, n = len(s1), len(s2)
    if m + n != len(s3):
        return False
    f = [[False] * (n + 1) for _ in range(m + 1)]
    f[0][0] = True               # 出口 dfs(0, 0) = True
    for i in range(m + 1):
        for j in range(n + 1):
            if i > 0 and s1[i - 1] == s3[i + j - 1] and f[i - 1][j]:
                f[i][j] = True   # 末字符取自 s1
            if j > 0 and s2[j - 1] == s3[i + j - 1] and f[i][j - 1]:
                f[i][j] = True   # 末字符取自 s2
    return f[m][n]
```

**③ 空间优化。** 每格只读上一行的同列（`f[j]` 覆盖前）和本行左边（`f[j - 1]`），压成一行。

```python
def is_interleave(s1, s2, s3):
    m, n = len(s1), len(s2)
    if m + n != len(s3):
        return False
    f = [True] + [False] * n     # f[0] = dfs(0, 0)
    for i in range(m + 1):
        for j in range(n + 1):
            if i == 0 and j == 0:
                continue
            c = s3[i + j - 1]
            up = i > 0 and s1[i - 1] == c and f[j]        # f[j] 还是上一行的
            left = j > 0 and s2[j - 1] == c and f[j - 1]  # f[j - 1] 已是本行的
            f[j] = up or left
    return f[n]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 贪心「能取 `s1` 就取」：`s1="aa"`、`s2="ab"`、`s3="aaba"` 会卡住，答案是 `True`。
- 不先比长度：`("a","b","abc")` 被误判为 `True`。
- `s3` 下标写成 `i + j`：应为 `i + j - 1`，错位一格，`("a","b","ab")` 直接 `IndexError`。
- ③ 漏掉 `i == 0 and j == 0` 的 `continue`：`f[0]` 被改成 `False`，`("a","","a")` 得 `False`，应为 `True`。

**追问。**
- 怎么还原一种交错方案？：从 `(m, n)` 往回看，末字符是 `s1` 还是 `s2` 贡献的。

**同模式。** LC 72 编辑距离、LC 1143 最长公共子序列、LC 115 不同的子序列、LC 10 正则表达式匹配
