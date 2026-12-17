---
slug: regular-expression-matching
---
## Q
**LC 10 正则表达式匹配**｜Hard

实现支持 `.`（任意单个字符）和 `*`（前一个元素重复零次或多次）的正则匹配，要匹配整个 `s`。

## A
**一句话。** `dfs(i, j)` 判断 `s[:i]` 能否被 `p[:j]` 整个匹配：`p[j - 1]` 是 `*` 就分「前面那个元素用零次 `dfs(i, j - 2)`」和「再吃掉 `s[i - 1]` `dfs(i - 1, j)`」两路，否则末字符配对看 `dfs(i - 1, j - 1)`。

**① 记忆化搜索。**

```python
def is_match(s, p):
    @cache
    def dfs(i, j):               # s[:i] 能否被 p[:j] 整个匹配
        if j == 0:
            return i == 0        # 模式用完：s 也必须刚好用完
        if p[j - 1] == "*":
            # 零次：去掉 "x*"；多一次：x 配上 s[i - 1]，p 不动（x* 留着继续吃）
            return dfs(i, j - 2) or (
                i > 0 and p[j - 2] in (s[i - 1], ".") and dfs(i - 1, j))
        # 单字符配对：看左上
        return i > 0 and p[j - 1] in (s[i - 1], ".") and dfs(i - 1, j - 1)
    return dfs(len(s), len(p))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口 `dfs(0, 0)` 变成 `f[0][0] = True`；第 0 行（`s` 为空）由转移自然得出，`x*` 可以整段当零次。

```python
def is_match(s, p):
    m, n = len(s), len(p)
    f = [[False] * (n + 1) for _ in range(m + 1)]
    f[0][0] = True               # 出口 dfs(0, 0) = True
    for i in range(m + 1):
        for j, c in enumerate(p, 1):
            if c == "*":         # 零次 / 多吃一个
                f[i][j] = f[i][j - 2] or (
                    i > 0 and p[j - 2] in (s[i - 1], ".") and f[i - 1][j])
            else:                # 单字符配对：看左上
                f[i][j] = i > 0 and c in (s[i - 1], ".") and f[i - 1][j - 1]
    return f[m][n]
```

**③ 空间优化。** 每格读上一行的同列、左上和本行左两格，压成一行；左上角在覆盖前用 `pre` 记住，每行开头把第 0 列重置成 `False`。

```python
def is_match(s, p):
    f = [True] + [False] * len(p)
    for i in range(len(s) + 1):
        pre = f[0]               # 左上角 f[i - 1][j - 1]
        if i > 0:
            f[0] = False         # 出口 dfs(i, 0) = False
        for j, c in enumerate(p, 1):
            tmp = f[j]           # 覆盖前存下：它是下一格的左上角
            if c == "*":
                f[j] = f[j - 2] or (
                    i > 0 and p[j - 2] in (s[i - 1], ".") and tmp)
            else:
                f[j] = i > 0 and c in (s[i - 1], ".") and pre
            pre = tmp
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 把 `*` 当贪心吃光：`s="aa"`、`p="a*a"` 得 `False`，应为 `True`。
- 漏掉「零次」分支：`s="aab"`、`p="c*a*b"` 的 `c*` 必须匹配零次，得 `False`，应为 `True`。
- 取 `s[i - 1]` 前不判 `i > 0`：`("", "a")` 取到 `s[-1]`，直接 `IndexError`。
- ③ 忘了每行重置 `f[0]`：`("b", "a*")` 得 `True`，应为 `False`。

**追问。**
- 通配符匹配（LC 44）有何不同？：`*` 匹配任意序列、不依赖前一个元素，转移只看 `dfs(i, j - 1)` 和 `dfs(i - 1, j)`。

**同模式。** LC 44 通配符匹配、LC 72 编辑距离、LC 97 交错字符串、LC 115 不同的子序列
