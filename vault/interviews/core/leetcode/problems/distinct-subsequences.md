---
slug: distinct-subsequences
---
## Q
**LC 115 不同的子序列**｜Hard

统计字符串 `s` 的子序列中 `t` 出现的次数（下标不同算不同方案）。

## A
**一句话。** 前缀对前缀的二维 DP：`f[i][j]` 为 `s[:i]` 中 `t[:j]` 的出现次数，`s[i]` 不用取上一行，相等时再加「用」的左上。

```python
def num_distinct(s, t):
    m, n = len(s), len(t)
    # f[i][j]：s[:i] 的子序列中 t[:j] 出现的次数
    f = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        f[i][0] = 1              # 空串 t：恰一种取法
    for i, x in enumerate(s):
        pre, cur = f[i], f[i + 1]    # pre：s[:i] 那一行，cur：s[:i+1] 那一行
        for j, y in enumerate(t):    # 表多一行一列放空串，所以写入下标是 j + 1
            cur[j + 1] = pre[j + 1]        # 不用 s[i]
            if x == y:
                cur[j + 1] += pre[j]       # 用 s[i] 配 t[j]
    return f[m][n]
```

**复杂度。** 时间 `O(mn)`，空间 `O(mn)`。

**易错点。**
- 只置 `f[0][0] = 1`：第 `0` 列每行都要是 `1`，`("babgbag","bag")` 得 `3`，应为 `5`。
- 相等时丢掉「不用」那一项：`("rabbbit","rabbit")` 得 `1`，应为 `3`。
- 相等时加同行的 `cur[j]` 而不是 `pre[j]`：`s[i]` 被重复使用，`("a","aa")` 得 `1`，应为 `0`。

**追问。**
- 怎么输出方案？：从 `(m,n)` 回溯，`f[i+1][j+1] > f[i][j+1]` 说明用了 `s[i]`。
- 递归加 `@cache` 行不行？：深度可达 `m+n=2000`，超过默认递归上限，需调高。

**同模式。** LC 392 判断子序列、LC 1143 最长公共子序列、LC 72 编辑距离、LC 97 交错字符串
