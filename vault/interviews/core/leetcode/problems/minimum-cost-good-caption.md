---
slug: minimum-cost-good-caption
---
## Q
**LC 3441 变成好标题的最少代价**｜Hard

字符串 `caption` 每次可把一个字符改成相邻字母，求变成「每个字符都在连续至少 3 个相同字符的一组里」的最少操作数；并列取字典序最小，做不到返回 `""`。

## A
**一句话。** 从右往左 DP 算每个状态（字母、连续长度 1/2/≥3）补完的最小代价 `dfs(i, c, r)`，再从左往右逐位贪心取最小字母。

**① 记忆化搜索。**

```python
def min_cost_good_caption(caption):
    n = len(caption)
    if n < 3:
        return ""
    cap = [ord(ch) - ord('a') for ch in caption]

    @cache
    def dfs(i, c, r):            # 第 i 位是 c、已连续 r+1 个（3 封顶），补完右边的最小代价
        if i == n - 1:
            return 0 if r == 2 else inf    # 末位须已连续 ≥3
        # 下一位仍是 c：连续数加一
        res = abs(cap[i + 1] - c) + dfs(i + 1, c, min(r + 1, 2))
        if r == 2:               # 连续 ≥3 才能换字母
            for d in range(26):
                if d != c:
                    res = min(res, abs(cap[i + 1] - d) + dfs(i + 1, d, 0))
        return res

    best = min(abs(cap[0] - c) + dfs(0, c, 0) for c in range(26))

    out = []
    acc, cur, run = 0, -1, 0   # 已花代价、上个字母、连续档位
    for i in range(n):
        for c in range(26):    # 从 'a' 试起得字典序最小
            if i == 0:
                r = 0
            elif c == cur:
                r = min(run, 2)
            elif run == 3:         # 上一段已 ≥3，才能换字母
                r = 0
            else:
                continue
            step = abs(cap[i] - c)
            if acc + step + dfs(i, c, r) == best:
                out.append(chr(ord('a') + c))
                acc, cur, run = acc + step, c, r + 1
                break
    return "".join(out)
```

**② 递推。** `dfs(i, c, r)` 换成 `f[i][c][r]`，出口变成最后一位，`i` 从右往左填。

```python
def min_cost_good_caption(caption):
    n = len(caption)
    if n < 3:
        return ""
    cap = [ord(ch) - ord('a') for ch in caption]
    # f[i][c][r]：第 i 位是 c、已连续 r+1 个（3 封顶），补完右边的最小代价
    f = [[[inf] * 3 for _ in range(26)] for _ in range(n)]
    for c in range(26):
        f[n - 1][c][2] = 0       # 出口 dfs(n-1, c, 2)：末位须已连续 ≥3
    for i in range(n - 2, -1, -1):
        for c in range(26):
            for r in range(3):
                # 下一位仍是 c：连续数加一
                res = abs(cap[i + 1] - c) + f[i + 1][c][min(r + 1, 2)]
                if r == 2:       # 连续 ≥3 才能换字母
                    for d in range(26):
                        if d != c:
                            res = min(res, abs(cap[i + 1] - d) + f[i + 1][d][0])
                f[i][c][r] = res

    best = min(abs(cap[0] - c) + f[0][c][0] for c in range(26))

    out = []
    acc, cur, run = 0, -1, 0   # 已花代价、上个字母、连续档位
    for i in range(n):
        for c in range(26):    # 从 'a' 试起得字典序最小
            if i == 0:
                r = 0
            elif c == cur:
                r = min(run, 2)
            elif run == 3:         # 上一段已 ≥3，才能换字母
                r = 0
            else:
                continue
            step = abs(cap[i] - c)
            if acc + step + f[i][c][r] == best:
                out.append(chr(ord('a') + c))
                acc, cur, run = acc + step, c, r + 1
                break
    return "".join(out)
```

**③ 最小、次小值优化。** 换字母要对 26 个 `d ≠ c` 取最小：先把 `abs(cap[i + 1] - d) + f[i + 1][d][0]` 排好，最优是 `d = c` 就取次优，否则取最优，每个状态 `O(1)`。

```python
def min_cost_good_caption(caption):
    n = len(caption)
    if n < 3:
        return ""
    cap = [ord(ch) - ord('a') for ch in caption]
    f = [[[inf] * 3 for _ in range(26)] for _ in range(n)]
    for c in range(26):
        f[n - 1][c][2] = 0
    for i in range(n - 2, -1, -1):
        cost = [abs(cap[i + 1] - c) for c in range(26)]
        # 换字母：取最小和次小，用来排除 d == c
        g = sorted((cost[d] + f[i + 1][d][0], d) for d in range(26))
        (g1, c1), (g2, _) = g[0], g[1]
        for c in range(26):
            for r in range(3):
                res = cost[c] + f[i + 1][c][min(r + 1, 2)]    # 下一位仍是 c
                if r == 2:       # 连续 ≥3 才能换字母
                    res = min(res, g2 if c == c1 else g1)     # 最优恰是 c1 则用次优
                f[i][c][r] = res

    best = min(abs(cap[0] - c) + f[0][c][0] for c in range(26))

    out = []
    acc, cur, run = 0, -1, 0   # 已花代价、上个字母、连续档位
    for i in range(n):
        for c in range(26):    # 从 'a' 试起得字典序最小
            if i == 0:
                r = 0
            elif c == cur:
                r = min(run, 2)
            elif run == 3:         # 上一段已 ≥3，才能换字母
                r = 0
            else:
                continue
            step = abs(cap[i] - c)
            if acc + step + f[i][c][r] == best:
                out.append(chr(ord('a') + c))
                acc, cur, run = acc + step, c, r + 1
                break
    return "".join(out)
```

**复杂度。** 时间 ① ② `O(26²·3n)`，③ `O(26·3n)`；空间 `O(78n)`。

**易错点。**
- 连续不足 3 就换字母：`"abcabc"` 得 `"abcbbb"`，应为 `"bbbbbb"`。
- 并列时没取字典序最小：`"cdcd"` 返回 `"dddd"`，应为 `"cccc"`；重建要从 `'a'` 试，以等于全局最小为准。
- ① 递归深度是 `n`：`n = 1000` 时报 `RecursionError`，提交时用 ② 或 ③。
- `n < 3` 漏掉先返回 `""`：`"ab"` 得 `"aa"`，应为 `""`（`best` 是无穷，重建时无穷等于无穷，随便挑了字母）。

**追问。**
- 把「至少 3 次」改成「至少 `k` 次」？：长度档位封顶到 `k`，状态 `26k` 每位，`O(26nk)`。
- 只要最少操作数？：块长只需考虑 3、4、5，块内改成中位字母，`O(n)`。

**同模式。** LC 1473 粉刷房子 III、LC 2478 完美分割的方案数、LC 1220 统计元音字母序列的数目
