---
slug: palindromic-substrings
---
## Q
**LC 647 回文子串**｜Medium

统计字符串中回文子串的个数，位置不同的相同子串分别计数。

## A
**一句话。** Manacher：字符间插入 `#` 统一奇偶，求出每个中心的半径 `hl[i]`，中心 `i` 贡献 `(hl[i] + 1) // 2` 个回文子串，累加。

```python
def count_substrings(s):
    t = "^#" + "#".join(s) + "#$"    # 哨兵 ^ $ 免去越界判断
    hl = [0] * len(t)                # hl[i]：以 t[i] 为中心的半径
    m = r = 0                        # 盒子中心 m 与右端 r
    for i in range(1, len(t) - 1):
        if i < r:                    # 镜像位置 2m-i 的半径不能越盒
            hl[i] = min(r - i, hl[2 * m - i])
        while t[i - hl[i] - 1] == t[i + hl[i] + 1]:
            hl[i] += 1               # 继续向外扩，右端 r 只右移
        if i + hl[i] > r:
            m, r = i, i + hl[i]
    # 中心 i 贡献 (hl[i] + 1) // 2 个回文子串
    return sum((x + 1) // 2 for x in hl)
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 直接 `sum(hl)`：`"aaa"` 应得 `6`，会得到 `9`，`hl[i]` 是回文长度，不是个数。
- 写成 `hl[i] // 2`：`"aaa"` 会得到 `3`，奇数长度的回文漏算了中心字符自己。

**追问。**
- 还有别的写法吗？：中心扩展，枚举 `2n-1` 个中心向两侧扩，每扩成功一圈加 `1`，`O(n²)` 时间 `O(1)` 空间，不用哨兵串。
- 用 DP 怎么做？：`dp[i][j] = s[i]==s[j] and dp[i+1][j-1]`，`O(n²)` 空间。

**同模式。** LC 5 最长回文子串、LC 516 最长回文子序列、LC 131 分割回文串
