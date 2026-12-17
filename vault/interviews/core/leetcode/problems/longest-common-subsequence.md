---
slug: longest-common-subsequence
---
## Q
**LC 1143 最长公共子序列**｜Medium

求两个字符串的最长公共子序列（不要求连续）的长度。

## A
**一句话。** `dfs(i, j)` 看 `text1[:i]` 与 `text2[:j]`：末尾相等就一起去掉再加一，不等就丢掉其中一个末尾取较大。

**① 记忆化搜索。**

```python
def longest_common_subsequence(text1, text2):
    @cache
    def dfs(i, j):                # text1[:i] 与 text2[:j] 的 LCS 长度
        if i == 0 or j == 0:
            return 0              # 有一个是空串
        if text1[i - 1] == text2[j - 1]:
            return dfs(i - 1, j - 1) + 1            # 末尾配上
        return max(dfs(i - 1, j), dfs(i, j - 1))    # 丢 text1 末尾或丢 text2 末尾
    return dfs(len(text1), len(text2))
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行、第 0 列，`i`、`j` 从小到大填。

```python
def longest_common_subsequence(text1, text2):
    m, n = len(text1), len(text2)
    f = [[0] * (n + 1) for _ in range(m + 1)]      # 出口：第 0 行、第 0 列为 0
    for i, x in enumerate(text1, 1):
        for j, y in enumerate(text2, 1):
            if x == y:
                f[i][j] = f[i - 1][j - 1] + 1
            else:
                f[i][j] = max(f[i - 1][j], f[i][j - 1])
    return f[m][n]
```

**③ 空间优化。** 每格只用到上一行和本行左边，压成一行；左上角在覆盖前用 `pre` 记住。

```python
def longest_common_subsequence(text1, text2):
    f = [0] * (len(text2) + 1)    # f[j]：还没覆盖时是上一行的值
    for x in text1:
        pre = 0                   # 左上角 f[i-1][j-1]
        for j, y in enumerate(text2, 1):
            tmp = f[j]            # 覆盖前存下：它是下一格的左上角
            f[j] = pre + 1 if x == y else max(f[j], f[j - 1])
            pre = tmp
    return f[-1]
```

**复杂度。** 时间 `O(mn)`；空间 ① ② `O(mn)`，③ `O(n)`。

**易错点。**
- 不等时归零（按子串处理）：`"abcde"` 与 `"ace"` 得 `1`，应为 `3`。
- 相等时取同行左格 `f[i][j - 1] + 1`：`("a","aaa")` 得 `3`，应为 `1`，一个字符被重复匹配。
- ③ 漏了 `pre`、直接读 `f[j - 1]` 当左上角：它已经是本行的新值，`("a","aa")` 得 `2`，应为 `1`，同一个字符配了两次。
- ① 递归深度可到 `m + n`：两串各 `1000` 时超过 Python 默认上限 `1000`，提交时用 ②。

**追问。**
- 怎么还原 LCS 字符串？：用 ② 的整表从右下角回溯，相等就斜上取字符，不等走较大的方向；③ 只剩一行，还原不了。

**同模式。** LC 72 编辑距离、LC 583 两个字符串的删除操作、LC 1035 不相交的线、LC 718 最长重复子数组
