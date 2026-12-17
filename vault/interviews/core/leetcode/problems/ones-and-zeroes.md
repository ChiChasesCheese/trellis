---
slug: ones-and-zeroes
---
## Q
**LC 474 一和零**｜Medium

二进制字符串数组 `strs`，选一个子集使 `0` 总数不超过 `m`、`1` 总数不超过 `n`，求子集最大大小。

## A
**一句话。** 二维费用的 0-1 背包：每个串花 `(零个数, 一个数)`、价值 `1`；`dfs(i, j, k)` 是前 `i` 个串在最多 `j` 个 `0`、`k` 个 `1` 下的最多个数。

**① 记忆化搜索。**

```python
def find_max_form(strs, m, n):
    @cache
    def dfs(i, j, k):            # 前 i 个串、最多 j 个 0、k 个 1 的最多个数
        if i == 0:
            return 0
        z, o = strs[i - 1].count('0'), strs[i - 1].count('1')
        res = dfs(i - 1, j, k)                   # 不选
        if j >= z and k >= o:
            res = max(res, dfs(i - 1, j - z, k - o) + 1)   # 选
        return res
    return dfs(len(strs), m, n)
```

**② 递推。** `dfs(i, j, k)` 换成 `f[i][j][k]`，出口变成第 0 层全为 `0`（建表时已是）。

```python
def find_max_form(strs, m, n):
    L = len(strs)
    f = [[[0] * (n + 1) for _ in range(m + 1)]
         for _ in range(L + 1)]  # 出口：f[0] 全为 0
    for i, s in enumerate(strs, 1):
        z, o = s.count('0'), s.count('1')
        for j in range(m + 1):
            for k in range(n + 1):
                f[i][j][k] = f[i - 1][j][k]                  # 不选
                if j >= z and k >= o:                        # 选
                    f[i][j][k] = max(f[i][j][k], f[i - 1][j - z][k - o] + 1)
    return f[L][m][n]
```

**③ 空间优化。** 压掉第一维，`j`、`k` 都倒序：读的 `f[j - z][k - o]` 还没被本轮改过，仍是上一层的值。

```python
def find_max_form(strs, m, n):
    f = [[0] * (n + 1) for _ in range(m + 1)]
    for s in strs:
        z, o = s.count('0'), s.count('1')
        for j in range(m, z - 1, -1):          # 倒序：每个串只选一次
            for k in range(n, o - 1, -1):
                f[j][k] = max(f[j][k], f[j - z][k - o] + 1)
    return f[m][n]
```

**复杂度。** 时间 `O(L·m·n)`；空间 ① ② `O(L·m·n)`，③ `O(m·n)`。

**易错点。**
- ③ 里 `j`、`k` 正序：同一个串会被选多次，变成完全背包，`["10","0001","111001","1","0"]`、`m=5`、`n=3` 得 `8`，应为 `4`。
- 把串长当费用：费用是 `0` 和 `1` 的个数两维，不是长度。

**追问。**
- 为什么状态要两维容量？：`0` 和 `1` 各有一个上限，互不替代，所以是二维费用的背包，比普通背包多一维。

**同模式。** LC 416 分割等和子集、LC 494 目标和、LC 879 盈利计划
