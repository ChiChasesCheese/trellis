---
slug: minimum-window-substring
---
## Q
**LC 76 最小覆盖子串**｜Hard

给字符串 `s` 和 `t`，返回 `s` 中最短的、包含 `t` 全部字符（含重复次数）的子串，不存在返回 `""`。

## A
**一句话。** 越长越合法的最短窗口：右端吞字符，窗口一覆盖就先记录长度再缩左端，缩到不再覆盖为止。

```python
def min_window(s, t):
    need = {}                       # need[c] > 0：窗口还缺 c
    for c in t:
        need[c] = need.get(c, 0) + 1
    missing = len(t)                # 还缺的字符总数（计重）
    best, left = (inf, 0), 0
    for right, c in enumerate(s):
        if need.get(c, 0) > 0:      # 补上一个缺口
            missing -= 1
        need[c] = need.get(c, 0) - 1
        while missing == 0:         # 已覆盖：先记录再缩
            best = min(best, (right - left + 1, left))
            out = s[left]
            need[out] += 1
            if need[out] > 0:       # 出去后又出现缺口
                missing += 1
            left += 1
    n, i = best
    return "" if n == inf else s[i:i + n]
```

**复杂度。** 时间 `O(m+n)`，空间 `O(Σ)`。

**易错点。**
- 用集合代替计数：`s="a", t="aa"` 会返回 `"a"`，应为 `""`。
- 不判多余字符：`s="aab"`、`t="ab"` 应得 `"ab"`，见到 `t` 里的字符就 `missing -= 1`，会在 `"aa"` 时误判覆盖，最后得到 `"a"`。
- 先缩再记（记录写在 `left += 1` 之后）：`s="ab"`、`t="ab"` 应得 `"ab"`，记下的是缩坏的窗口，得 `"b"`。

**追问。**
- 还有别的写法吗？：已覆盖后先 `while need[s[left]] < 0` 丢掉多余的字符，再记录，最后丢一个必需字符；同为 `O(m+n)`，但缩的步骤拆成两段。
- `t` 很短而 `s` 很长？：先过滤出 `s` 中属于 `t` 的字符及下标，只在这些位置上滑动。
- `t` 要按顺序出现（LC 727）？：不能用计数，改用正向匹配再反向收缩，或动态规划。

**同模式。** LC 3 无重复字符的最长子串、LC 438 找到字符串中所有字母异位词、LC 567 字符串的排列、LC 727 最小窗口子序列
