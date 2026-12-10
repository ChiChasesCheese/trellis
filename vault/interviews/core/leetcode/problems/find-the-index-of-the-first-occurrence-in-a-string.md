---
slug: find-the-index-of-the-first-occurrence-in-a-string
---
## Q
**LC 28 找出字符串中第一个匹配项的下标**｜Easy

返回 `needle` 在 `haystack` 中第一次出现的下标，没有返回 `-1`。

## A
**一句话。** KMP：先算 `needle` 每个前缀的最长相等前后缀，失配时只回退 `needle` 的指针。

```python
def str_str(haystack, needle):
    m = len(needle)
    fail = [0] * m             # needle[:i+1] 的最长相等前后缀长度
    k = 0
    for i in range(1, m):      # 自己匹配自己建表
        while k and needle[i] != needle[k]:
            k = fail[k - 1]    # 失配：退到次长的相等前后缀
        k += needle[i] == needle[k]    # 相等就 +1（bool 当 0/1）
        fail[i] = k
    k = 0                      # 已匹配 needle 的前 k 个字符
    for i, ch in enumerate(haystack):
        while k and ch != needle[k]:
            k = fail[k - 1]    # 失配：只退 k，haystack 指针不回头
        k += ch == needle[k]
        if k == m:
            return i - m + 1
    return -1
```

**对比解法。** 不用 KMP：每个起点切片比一次，失配后 `haystack` 指针退回下一个起点。最坏 `O(nm)`，例如 `haystack = "aaaa…a"`、`needle = "aa…ab"`。

```python
def str_str(haystack, needle):
    m = len(needle)
    for i in range(len(haystack) - m + 1):   # +1：最后一个起点是 n - m
        if haystack[i:i + m] == needle:      # 切片比较本身 O(m)
            return i
    return -1
```

**复杂度。** KMP 时间 `O(n + m)`，空间 `O(m)`；对比解法时间 `O(nm)`，空间 `O(m)`（切片）。

**易错点。**
- 失配回退写成 `k - 1`：`haystack="abba"`, `needle="aba"` 会错返回 `1`，应用 `fail[k-1]`。
- 建表时 `i` 从 `0` 开始：`needle[0]` 与自己比，`fail[0]` 变 `1`，真前缀定义被破坏。

**追问。**
- 面试里能不写 KMP 吗？：先说暴力 `O(nm)`，再说 KMP 的思路；简单场景直接 `haystack.find(needle)`。
- 不想建表有别的办法吗？：滚动哈希（Rabin-Karp），哈希相同再逐字比对。

**同模式。** LC 459 重复的子字符串、LC 214 最短回文串、LC 686 重复叠加字符串匹配、LC 1392 最长快乐前缀
