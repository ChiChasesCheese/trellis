---
slug: longest-duplicate-substring
---
## Q
**LC 1044 最长重复子串**｜Hard

求 `s` 中出现至少两次（可重叠）的最长子串，没有返回 `""`。

## A
**一句话。** 二分长度 `L`，每个 `L` 用滚动哈希（窗口当作 `B` 进制数，一格一滚入滚出）在 `O(n)` 内查有没有重复窗口。

```python
def longest_dup_substring(s):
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
    lo, hi, ans = 1, len(s) - 1, ""
    while lo <= hi:                  # 有长 L 的重复必有长 L-1 的
        mid = (lo + hi) // 2
        st = find(mid)
        if st >= 0:
            ans, lo = s[st:st + mid], mid + 1
        else:
            hi = mid - 1
    return ans
```

**复杂度。** 时间 `O(n log n)`（期望），空间 `O(n)`。

**易错点。**
- 以为两次出现不能重叠：`"banana"` 的 `"ana"` 就共用一个 `a`，答案会少 `1`。
- 哈希相同就返回：有假阳性，必须逐字比对。
- `find` 只返回布尔值：二分结束时取不出子串，要返回起点。

**追问。**
- 不想用哈希？：后缀数组 + 最长公共前缀（LCP），取相邻后缀 LCP 的最大值。
- 为什么能二分？：有长度 `L` 的重复子串，必有长度 `L-1` 的，判定单调。

**同模式。** LC 1062 最长重复子串、LC 718 最长重复子数组、LC 187 重复的DNA序列、LC 28 找出字符串中第一个匹配项的下标
