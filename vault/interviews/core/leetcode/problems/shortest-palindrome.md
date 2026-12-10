---
slug: shortest-palindrome
---
## Q
**LC 214 最短回文串**｜Hard

只能在字符串 `s` 的前面添加字符，求能得到的最短回文串。

## A
**一句话。** 问题等价于求 `s` 的最长回文前缀：对 `s + '#' + 反转(s)` 建 KMP 的 `fail` 表，末位的值就是最长回文前缀的长度，剩下的后缀反转后补到前面。

**图解。** `s = aacecaaa`：最长回文前缀 `aacecaa`，剩余 `a`，把它反转补到最前面。

```mermaid
flowchart TB
    s["s = aacecaaa"] --> p["回文前缀 aacecaa"]
    s --> r["剩余后缀 a"]
    r -->|"反转后补在前面"| ans["aaacecaaa"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class ans hot
```

```python
def shortest_palindrome(s):
    t = s + '#' + s[::-1]              # '#' 隔开：相等前后缀不会跨过它
    fail = [0] * len(t)                # t[:i+1] 的最长相等前后缀
    k = 0
    for i in range(1, len(t)):
        while k and t[i] != t[k]:
            k = fail[k - 1]            # 失配：退到次长的相等前后缀
        k += t[i] == t[k]              # 相等就 +1（bool 当 0/1）
        fail[i] = k
    return s[fail[-1]:][::-1] + s      # fail[-1]：最长回文前缀长度
```

**对比解法。** 不用 KMP：从最长的前缀往短试，第一个回文前缀就是最长的。最坏 `O(n²)`，例如 `s = "aaa…ab"`。

```python
def shortest_palindrome(s):
    for i in range(len(s), 0, -1):     # 前缀长度从 n 试到 1
        if s[:i] == s[:i][::-1]:       # s[:i] 是回文
            return s[i:][::-1] + s
    return s                           # 只有 s 为空时走到这里
```

**复杂度。** KMP 时间 `O(n)`，空间 `O(n)`；对比解法时间 `O(n²)`，空间 `O(n)`。

**易错点。**
- 不加分隔符 `#`：`s` 与反转串拼起来后，`fail` 可能跨过拼接处，匹配长度超过 `len(s)`。
- 把最长回文子串当成最长回文前缀：前缀必须从开头开始，补的字符才是最少的。
- 补错一侧：补在前面的是被剩下后缀的反转，不是前缀的反转。

**追问。**
- 为什么 `fail[-1]` 给出的是回文前缀？：`s` 的前缀等于反转串的后缀，即该前缀读反了仍等于自己，所以是回文。
- 用哈希怎么做？：滚动哈希同时算前缀的正向哈希与反向哈希，相等的最长前缀就是答案，`O(n)`。

**同模式。** LC 5 最长回文子串、LC 28 找出字符串中第一个匹配项的下标、LC 459 重复的子字符串、LC 647 回文子串
