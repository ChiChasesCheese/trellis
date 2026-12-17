---
slug: wildcard-matching
---
## Q
**LC 44 通配符匹配**｜Hard

`?` 匹配任意单个字符，`*` 匹配任意序列（含空），判断模式 `p` 能否完整匹配字符串 `s`。

## A
**一句话。** `dfs(i, j)` 表示 `s[:i]` 能否被 `p[:j]` 匹配：`p[j - 1]` 是 `*` 就取「匹配空 `dfs(i, j - 1)`」或「多吞一个 `dfs(i - 1, j)`」，否则两个末字符配对看 `dfs(i - 1, j - 1)`。

**① 记忆化搜索。**

```python
def is_match(s, p):
    @cache
    def dfs(i, j):               # s[:i] 能否被 p[:j] 匹配
        if j == 0:
            return i == 0        # 模式用完：s 也得是空串
        if p[j - 1] == "*":
            # 匹配空：dfs(i, j - 1)；多吞 s[i - 1]：dfs(i - 1, j)（* 留着继续吞）
            return dfs(i, j - 1) or (i > 0 and dfs(i - 1, j))
        # 单字符配对：看左上
        return i > 0 and p[j - 1] in ("?", s[i - 1]) and dfs(i - 1, j - 1)
    return dfs(len(s), len(p))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口 `dfs(0, 0)` 变成 `f[0][0] = True`；第 0 行（`s` 为空）由转移自然得出，只有连续的 `*` 为真。

```python
def is_match(s, p):
    m, n = len(s), len(p)
    f = [[False] * (n + 1) for _ in range(m + 1)]
    f[0][0] = True               # 出口 dfs(0, 0) = True
    for i in range(m + 1):
        for j, c in enumerate(p, 1):
            if c == "*":         # 匹配空 / 多吞一个
                f[i][j] = f[i][j - 1] or (i > 0 and f[i - 1][j])
            else:                # 单字符配对：看左上
                f[i][j] = i > 0 and c in ("?", s[i - 1]) and f[i - 1][j - 1]
    return f[m][n]
```

**③ 空间优化。** 每格读上一行的同列、左上和本行左边，压成一行；左上角在覆盖前用 `pre` 记住，每行开头把第 0 列重置成 `False`。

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
                f[j] = f[j - 1] or (i > 0 and tmp)
            else:
                f[j] = i > 0 and c in ("?", s[i - 1]) and pre
            pre = tmp
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 把 `*` 当 `?` 只取左上角：`("adceb", "*a*b")` 得 `False`，应为 `True`。
- 第 0 列设成 `True`（或 ③ 忘了每行重置 `f[0]`）：`("a", "")` 得 `True`，应为 `False`。
- ② 里 `*` 的「多吞一个」写成 `f[i - 1][j - 1]`：`("aa", "*")` 得 `False`，应为 `True`，`*` 吞不了第二个字符。

**追问。**
- 想要 `O(1)` 额外空间？：贪心加回溯到最近一个 `*`（只有最后一个值得回溯），最坏仍是 `O(mn)`。
- 与 LC 10 的区别？：那里 `*` 绑定前一个字符，转移是 `dfs(i, j - 2)`，或前字符兼容时的 `dfs(i - 1, j)`。

**同模式。** LC 10 正则表达式匹配、LC 72 编辑距离、LC 97 交错字符串、LC 115 不同的子序列
