---
slug: longest-palindromic-substring
---
## Q
**LC 5 最长回文子串**｜Medium

求字符串 `s` 中最长的回文子串（连续）。

## A
**一句话。** Manacher：字符间插入 `#` 把奇偶回文统一成奇回文，维护最靠右的回文盒子，新中心先抄镜像位置的半径再向外扩；半径 `hl[i]` 恰是原串里的回文长度，取最大的中心。

```python
def longest_palindrome(s):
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
    # hl[i] 即原串中的回文长度，取最大的中心
    i = max(range(len(t)), key=hl.__getitem__)
    start = (i - hl[i]) // 2         # t 的下标除以 2 才是原串下标
    return s[start:start + hl[i]]
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 起点写成 `i - hl[i]`：没除以 `2`，`"abba"` 应得 `"abba"`，会得到 `"bba"`。
- 长度写成 `hl[i] - 1`：`hl[i]` 已经是原串回文长度，`"abba"` 会得到 `"abb"`。

**追问。**
- 还有别的写法吗？：中心扩展，枚举 `2n-1` 个中心（字符与缝）向两边扩到不相等，`O(n²)` 时间 `O(1)` 空间，不用哨兵串；面试里短一些，但不是线性。
- 最长回文子序列（LC 516）？：不要求连续，用区间 DP。

**同模式。** LC 647 回文子串、LC 516 最长回文子序列、LC 214 最短回文串、LC 131 分割回文串
