---
slug: add-bold-tag-in-string
---
## Q
**LC 616 给字符串添加加粗标签**｜Medium

字符串 `s` 和单词表 `words`：`s` 里凡是和某个单词相同的子串都要加粗，用 `<b>` 和 `</b>` 包起来；几段加粗如果重叠或首尾相接，合并成一对标签。例：`s = "abcxyz123"`，`words = ["abc", "123"]`，返回 `"<b>abc</b>xyz<b>123</b>"`。

## A
**一句话。** 其实是合并区间：每处匹配是一个区间 `[i, i + len(w))`，先逐个下标标出"有没有被某个区间盖住"，再扫一遍，在连续被盖住的一段前后各放一个标签。

**例子。** `s = "aaabbb"`，`words = ["aa", "b"]`。`end` 是到目前为止所有匹配最远盖到的位置（不含）。

| 下标 | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 字符 | a | a | a | b | b | b |
| 从这里开始的匹配 | aa | aa | 无 | b | b | b |
| 处理完后的 `end` | 2 | 3 | 3 | 4 | 5 | 6 |
| 加粗（`i < end`） | 是 | 是 | 是 | 是 | 是 | 是 |

- 下标 0、1 的两个 `aa` 重叠，下标 2 没有新匹配，但还在 `end = 3` 以内，照样加粗。
- 下标 3 的 `b` 紧接着前一段，标记连成一片，所以只有一对标签：`"<b>aaabbb</b>"`。

```python
def add_bold_tag(s, words):
    n = len(s)
    bold = [False] * n
    end = 0  # 已出现的匹配最远盖到哪
    for i in range(n):
        for w in words:
            if s.startswith(w, i):
                end = max(end, i + len(w))
        bold[i] = i < end  # 被某个匹配盖住
    out, prev = [], False
    for ch, b in zip(s, bold):
        if b and not prev:
            out.append("<b>")   # 进入加粗段
        if prev and not b:
            out.append("</b>")  # 离开加粗段
        out.append(ch)
        prev = b
    if prev:
        out.append("</b>")      # 末尾收尾
    return "".join(out)
```

**复杂度。** 时间 `O(n · Σ|w|)`，`Σ|w|` 是所有单词的总长；空间 `O(n)`。

**易错点。**
- 在一个下标找到一个单词就停：`s = "ab"`、`words = ["a", "ab"]` 只盖住 `a`，应该整段加粗；要对每个单词取最远的 `end`。
- 写成 `i <= end`：`end` 本身不在区间里，`("abxc", ["ab"])` 会把 `x` 也加粗。
- 只合并重叠、不合并相邻：`("abcd", ["ab", "cd"])` 应为 `"<b>abcd</b>"`，按标记数组扫描时相邻自然连成一段。

**追问。**
- 单词很多、很长时怎么提速？：把 `words` 建成前缀树（Trie），从每个下标 `i` 沿树往下走，走到的最远单词结尾就是新的 `end`，不用逐个单词比较。
- 为什么说这是合并区间？：每处匹配是一个区间，答案要的是它们的并集；`end` 就是合并区间时"当前这段的右端"，下标超过它才算断开。

**同模式。** LC 56 合并区间、LC 758 字符串中的加粗单词、LC 208 实现 Trie (前缀树)
