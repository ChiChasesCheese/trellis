---
slug: word-pattern-ii
---
## Q
**LC 291 单词规律 II**｜Medium

给模式 `pattern` 和字符串 `s`，判断是否存在从模式字符到非空子串的双射，使得替换后恰好得到 `s`。

## A
**一句话。** 回溯：新字符枚举它对应 `s` 的哪一段，用 `used` 集合保证双射，失败就撤销。

```python
def word_pattern_match(pattern, s):
    mp, used = {}, set()             # 字母 → 单词；已被占用的单词（一一对应）
    def dfs(i, j):                   # pattern[i:] 匹配 s[j:]；成功就返回 True
        if i == len(pattern):        # 【核心】收答案：两边必须同时用完
            return j == len(s)
        if len(s) - j < len(pattern) - i:
            return False             # 【剪枝】每个字母至少占一个字符
        ch = pattern[i]
        if ch in mp:                 # 已绑定：不用选，直接核对
            w = mp[ch]
            if not s.startswith(w, j):
                return False         # 【剪枝】s[j:] 必须以 w 开头
            return dfs(i + 1, j + len(w))
        for end in range(j + 1, len(s) + 1):   # 非空
            w = s[j:end]
            if w in used:
                continue             # 【剪枝】w 已被别的字母占用
            mp[ch] = w               # 【核心】选：绑定 ch → w
            used.add(w)
            if dfs(i + 1, end):      # 【核心】往下走：成功就一路返回
                return True
            del mp[ch]               # 【核心】撤销
            used.remove(w)
        return False
    return dfs(0, 0)
```

**复杂度。** 时间 指数级（最坏约 `O(C(n-1, m-1))`），空间 `O(m)`。

**易错点。**
- 忘了 `used`：`"ab"` 配 `"aa"` 会让 `a`、`b` 都映射到 `"a"`，得 `True`，应为 `False`。
- 终止时只看 `pattern` 用完、不查 `s` 是否用完：`"aa"` 配 `"aab"` 得 `True`，应为 `False`。
- 回溯只撤销 `mp` 不撤销 `used`（或相反）：后面的分支状态被污染。
- `end` 从 `j` 开始：允许映射到空串，题目要求非空。

**追问。**
- 只要单向映射、不要求双射？：去掉 `used`。

**同模式。** LC 290 单词规律、LC 205 同构字符串、LC 93 复原 IP 地址、LC 46 全排列
