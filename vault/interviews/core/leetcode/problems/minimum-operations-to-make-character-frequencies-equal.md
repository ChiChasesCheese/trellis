---
slug: minimum-operations-to-make-character-frequencies-equal
---
## Q
**LC 3389 使字符频率相等的最少操作次数**｜Hard

字符串 `s` 可删除字符、添加字符、或把字符变成下一个字母（`z` 不能变 `a`）。求让所有出现过的字符频次相等的最少操作数。

## A
**一句话。** 枚举最终频次 `t`，对 26 个字母做 `0 / t` 两状态 DP：`dfs(i, j)` 是前 `i` 个字母、第 `i` 个最终有 `0`（`j = 0`）或 `t`（`j = 1`）个的最小代价，把前一个字母的多余字符推给后一个字母省 1 步。

**① 记忆化搜索。**

```python
def make_string_good(s):
    cnt = Counter(s)
    freq = [cnt[ch] for ch in ascii_lowercase]
    best = len(s)                    # 上界：全删光
    for t in range(1, max(freq) + 1):
        @cache
        def dfs(i, j):               # 前 i 个字母，第 i 个最终为 0 / t 次
            if i == 0:
                return 0
            c = freq[i - 1]
            prev = freq[i - 2] if i > 1 else 0    # 前一个字母的个数；它多余的可以顺移一位变成本字母
            if j == 0:
                return min(dfs(i - 1, 0), dfs(i - 1, 1)) + c    # 全删掉
            short = max(t - c, 0)    # 本字母变 t 还缺几个
            return abs(c - t) + min(
                dfs(i - 1, 0) - min(prev, short),                # 前者清零
                dfs(i - 1, 1) - min(max(prev - t, 0), short))    # 前者是 t
        best = min(best, dfs(26, 0), dfs(26, 1))
    return best
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口变成第 0 行全是 `0`，`i` 从小到大填。

```python
def make_string_good(s):
    cnt = Counter(s)
    freq = [cnt[ch] for ch in ascii_lowercase]
    best = len(s)
    for t in range(1, max(freq) + 1):
        f = [[0, 0] for _ in range(27)]       # 出口 dfs(0, j) = 0
        for i in range(1, 27):
            c = freq[i - 1]
            prev = freq[i - 2] if i > 1 else 0
            short = max(t - c, 0)
            f[i][0] = min(f[i - 1]) + c
            f[i][1] = abs(c - t) + min(
                f[i - 1][0] - min(prev, short),
                f[i - 1][1] - min(max(prev - t, 0), short))
        best = min(best, *f[26])
    return best
```

**③ 空间优化。** 第 `i` 行只读第 `i - 1` 行，压成 `zero`、`full` 两个变量。

```python
def make_string_good(s):
    cnt = Counter(s)
    freq = [cnt[ch] for ch in ascii_lowercase]
    best = len(s)
    for t in range(1, max(freq) + 1):
        zero = full = 0                       # 前 i-1 个字母：第 i-1 个为 0 / t
        for i in range(1, 27):
            c = freq[i - 1]
            prev = freq[i - 2] if i > 1 else 0
            short = max(t - c, 0)
            zero, full = (
                min(zero, full) + c,
                abs(c - t) + min(
                    zero - min(prev, short),
                    full - min(max(prev - t, 0), short)))
        best = min(best, zero, full)
    return best
```

**复杂度。** 时间 `O(26·M)`（`M` 为最大频次）；空间 ① ② `O(26)`，③ `O(1)`。

**易错点。**
- 漏掉「清零」状态：`"aaabbbc"` 得 `2`，应为 `1`（删掉 `c`）。
- 把字母表当环：`"zzzzzzzaaa"` 得 `2`，应为 `3`，`z` 的富余没有去处。
- 推送量不取 `min(富余, 缺口)`：`"acab"` 得 `0`，应为 `1`。
- ③ 里 `zero, full` 分两行赋值：`full` 会读到已更新的 `zero`；`"zzzzzzzaaa"` 得 `7`，应为 `3`，要用元组同时赋。

**追问。**
- 只有删除和添加两种操作？：答案是 `min_t Σ min(c, |c-t|)`。
- 允许 `z` 变 `a`？：固定 `a` 的去向各跑一遍线性 DP，再补 `z→a` 的节省取小。

**同模式。** LC 1647 字符频次唯一的最小删除次数、LC 2423 删除字符使频率相同、LC 2370 最长理想子序列
