---
slug: longest-repeating-substring
---
## Q
**LC 1062 最长重复子串**｜Medium

求字符串 `s` 中出现至少两次（可重叠）的最长子串的长度，没有则为 `0`。

## A
**一句话。** 对长度二分（有长 `L` 的重复子串则有长 `L-1` 的），每个长度用滚动哈希在 `O(n)` 内判断是否有窗口出现过两次，可行就记下长度。

```python
def longest_repeating_substring(s):
    M = (1 << 61) - 1
    B = random.randrange(10**6, M)   # 随机底数防卡哈希
    def find(L):                     # 长 L 重复窗口的起点，无则 -1
        top, h, seen = pow(B, L, M), 0, {}
        for i, c in enumerate(s):
            h = (h * B + ord(c)) % M           # 滚入
            if i >= L:
                h = (h - ord(s[i - L]) * top) % M   # 滚出
            if i >= L - 1:
                st = i - L + 1
                for j in seen.get(h, ()):      # 哈希同再逐字比对
                    if s[j:j + L] == s[st:st + L]:
                        return st
                seen.setdefault(h, []).append(st)
        return -1
    lo, hi, ans = 1, len(s) - 1, 0
    while lo <= hi:                  # 有长 L 的重复必有长 L-1 的
        mid = (lo + hi) // 2
        if find(mid) >= 0:
            ans, lo = mid, mid + 1
        else:
            hi = mid - 1
    return ans
```

**复杂度。** 时间 `O(n log n)`（期望），空间 `O(n)`。

**易错点。**
- 按「不能重叠」处理：`"aaaa"` 应为 `3`，会得 `2`。
- 滚出条件写成 `i > L`：窗口多带一位，`"aaaa"` 应为 `3`，会得 `0`。
- 哈希相同就返回：有假阳性，必须逐字比对。

**追问。**
- 还有别的写法吗？：`find(L)` 里直接把切片 `s[i:i+L]` 放进集合判重，不用哈希，代码短但 `O(n² log n)`；`n` 到 `3×10^4`（LC 1044）就太慢了。
- 不用二分怎么做？：`dp[i][j]` 记以 `s[i-1]`、`s[j-1]` 结尾（`i<j`）的最长公共后缀，取全表最大值。

**同模式。** LC 1044 最长重复子串、LC 718 最长重复子数组、LC 1143 最长公共子序列、LC 187 重复的DNA序列
