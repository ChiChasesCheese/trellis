---
slug: find-all-anagrams-in-a-string
---
## Q
**LC 438 找到字符串中所有字母异位词**｜Medium

返回 `s` 中所有是 `p` 的异位词的子串的起始下标。

## A
**一句话。** 定长滑动窗口：计数表记录窗口还缺几个字母，维护「仍有缺口的字母种数」`less`，窗口长为 `|p|` 且 `less == 0` 即异位词。

```python
def find_anagrams(s, p):
    k = len(p)
    cnt = Counter(p)               # cnt[c] > 0：窗口里 c 还缺这么多
    less = len(cnt)                # 仍有缺口的种类数
    ans = []
    for i, c in enumerate(s):
        cnt[c] -= 1                # 入：不在 p 里则变负
        if cnt[c] == 0:
            less -= 1              # 这种字母恰好补满
        left = i - k + 1           # 窗口 [left, i] 长 k
        if left < 0:               # 窗口还没长到 k
            continue
        if less == 0:              # 无缺口且长度为 k：必是异位词
            ans.append(left)
        out = s[left]              # 出：先判断再修改
        if cnt[out] == 0:
            less += 1
        cnt[out] += 1
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(26)`。

**易错点。**
- 只比较字母集合：`s="aab"`、`p="abb"` 集合相同，会返回 `[0]`，应为 `[]`。
- 出窗口先加后判：`s="abab"`、`p="ab"` 应得 `[0,1,2]`，先 `cnt[out] += 1` 再判会只得 `[0]`。
- 入窗口用 `<= 0` 判补满：`s="aab"`、`p="ab"` 应得 `[1]`，会得到 `[0]`。
- 起始下标写成 `i`：`"abab"`、`"ab"` 得 `[1,2,3]`，应为 `[0,1,2]`。

**追问。**
- 还有别的写法吗？：把「增减一个并更新种数」抽成 `shift(c, d)` 函数，右端进、左端出各调一次，窗口满了再踢；短一点，但多一层函数。
- 只问是否存在（LC 567）？：第一次 `less == 0` 就返回 `True`。
- 同时匹配很多个 `p`？：每个 `p` 扫一遍是 `O(nk)`；一次扫描可用 Aho–Corasick 或计数向量哈希。

**同模式。** LC 567 字符串的排列、LC 76 最小覆盖子串、LC 242 有效的字母异位词、LC 30 串联所有单词的子串
