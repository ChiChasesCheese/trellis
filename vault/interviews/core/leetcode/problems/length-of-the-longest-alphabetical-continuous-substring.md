---
slug: length-of-the-longest-alphabetical-continuous-substring
---
## Q
**LC 2414 最长的字母序连续子字符串的长度**｜Medium

求小写字母串 `s` 中最长的、由字母表中连续字母组成的子串（如 `"abc"`，`"acb"`、`"za"` 不算）的长度。

## A
**一句话。** 分组循环：相邻字符恰好差 `1` 的极大段是一组，取最长组的长度。

```python
def longest_continuous_substring(s):
    best, i, n = 0, 0, len(s)
    while i < n:
        start = i
        i += 1
        while i < n and ord(s[i]) - ord(s[i - 1]) == 1:
            i += 1                  # 字母连续，走到尽头
        best = max(best, i - start)
    return best
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 把「差为 `1`」写成「递增」：`"acd"` 得 `3`，应为 `2`，`a` 和 `c` 之间隔了 `b`。
- 组长写成 `i - start + 1`：`i` 已停在下一组开头，`"abc"` 得 `4`，应为 `3`。

**追问。**
- 允许 `z` 后接 `a` 呢？：判断改成 `(ord(cur) - ord(prev)) % 26 == 1`，首尾相接的环形情形另外处理。
- 要返回子串本身？：记最长组的 `start`，切 `s[start:start+best]`。

**同模式。** LC 674 最长连续递增序列、LC 485 最大连续 1 的个数、LC 1446 连续字符、LC 978 最长湍流子数组
