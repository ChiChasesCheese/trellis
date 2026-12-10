---
slug: number-of-ways-to-form-a-target-string-given-a-dictionary
---
## Q
**LC 1639 通过给定词典构造目标字符串的方案数**｜Hard

`words` 里所有单词等长。从左到右拼 `target`：第 `j` 个字符取自某个单词的第 `k` 列，一旦用了第 `k` 列，之后只能用 `k` 列右边的列；同一列里选不同单词算不同方案。求方案数 `mod 1e9+7`。

## A
**一句话。** 前缀对前缀的二维 DP：`f[i][j]` 是只用前 `i` 列拼出 `target[:j]` 的方案数；第 `i` 列要么不用，要么用来配 `target[j]`，配法数是该列字母 `target[j]` 的个数，两类相加。

```python
def num_ways(words, target):
    MOD = 10**9 + 7
    k, m = len(words[0]), len(target)
    # cnt[i][c]：第 i 列字母 c 的个数（没出现的字母读出来是 0）
    cnt = [defaultdict(int) for _ in range(k)]
    for w in words:
        for i, c in enumerate(w):
            cnt[i][c] += 1
    # f[i][j]：前 i 列拼出 target[:j] 的方案数
    f = [[0] * (m + 1) for _ in range(k + 1)]
    for i in range(k + 1):
        f[i][0] = 1              # 空串：恰一种取法
    for i in range(k):
        pre, cur = f[i], f[i + 1]    # pre：前 i 列那一行，cur：前 i+1 列那一行
        for j, y in enumerate(target):
            cur[j + 1] = pre[j + 1]               # 不用第 i 列
            cur[j + 1] += pre[j] * cnt[i][y]      # 用它配 target[j]：该列有 cnt[i][y] 个单词可选
            cur[j + 1] %= MOD
    return f[k][m]
```

**复杂度。** 时间 `O(L·W + k·m)`（`L` 单词长度，`W` 单词数），空间 `O(k·m)`。

**易错点。**
- 把每列的配法数写成 `1`：同一列有多个单词都有该字母，方案数要乘个数，`words = ["acca","bbbb","caca"]`、`target = "aba"` 应得 `6`，会得 `3`。
- 第 `0` 列没全置 `1`：只置 `f[0][0] = 1`，用了前几列后 `f[i][0]` 为 `0`，空串的那一种取法丢了，`words = ["abba","baab"]`、`target = "bab"` 应得 `4`，会得 `3`。
- 不取模：Python 整数不溢出，但结果要 `mod 1e9+7`，漏掉就是错答案，要每格取模。

**追问。**
- 还有别的写法吗？：滚动一维数组，`j` 倒着更新，空间 `O(m)`；记忆化 DFS 是同一个状态。

**同模式。** LC 115 不同的子序列、LC 97 交错字符串、LC 1143 最长公共子序列
