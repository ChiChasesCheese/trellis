---
slug: edit-distance
---
## Q
**LC 72 编辑距离**｜Medium

把 `word1` 变成 `word2`，每次可插入、删除或替换一个字符，求最少操作数。

## A
**一句话。** 二维 DP：`f[i][j]` 是 `word1[:i]` 变成 `word2[:j]` 的最少操作，末尾相同继承斜上方（`pre[j]`），否则取替换、删除、插入三者最小再加 `1`。

```python
def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    # f[i][j]：word1[:i] 变成 word2[:j] 的最少操作数
    f = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        f[i][0] = i               # word1[:i] 变空串：删 i 次
    for j in range(n + 1):
        f[0][j] = j               # 空串变 word2[:j]：插 j 次
    for i, x in enumerate(word1):
        pre, cur = f[i], f[i + 1]
        for j, y in enumerate(word2):
            if x == y:
                cur[j + 1] = pre[j]              # 末尾相同
            else:
                cur[j + 1] = 1 + min(
                    pre[j],       # 替换
                    pre[j + 1],   # 删除
                    cur[j])       # 插入
    return f[m][n]
```

**复杂度。** 时间 `O(mn)`，空间 `O(mn)`。

**易错点。**
- 第 0 行第 0 列没初始化：`("", "a")` 得 `0`，应为 `1`。
- `min` 漏一种转移：只取替换和删除，`("a", "ab")` 得 `2`，应为 `1`。
- 末尾相同时仍加 `1`：`("a", "a")` 得 `1`，应为 `0`，相同的末尾直接继承斜上方。

**追问。**
- 只允许插入和删除（LC 583）？：答案是 `m + n - 2·LCS`。
- 三种操作代价不同？：转移里把 `1 +` 换成各自代价，边界同步乘代价。

**同模式。** LC 1143 最长公共子序列、LC 583 两个字符串的删除操作、LC 712 两个字符串的最小ASCII删除和、LC 97 交错字符串
