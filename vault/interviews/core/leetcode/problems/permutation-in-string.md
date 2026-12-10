---
slug: permutation-in-string
---
## Q
**LC 567 字符串的排列**｜Medium

判断 `s2` 是否包含 `s1` 的某个排列作为子串（只含小写字母）。

## A
**一句话。** 定长滑动窗口，计数表记录窗口还缺几个字母，维护「仍有缺口的字母种数」`less`，窗口长为 `|s1|` 且 `less == 0` 即是排列，第一次出现就返回。

```python
def check_inclusion(s1, s2):
    k = len(s1)
    cnt = Counter(s1)              # cnt[c] > 0：窗口里 c 还缺这么多
    less = len(cnt)                # 仍有缺口的种类数
    for i, c in enumerate(s2):
        cnt[c] -= 1                # 入：不在 s1 里则变负
        if cnt[c] == 0:
            less -= 1              # 这种字母恰好补满
        left = i - k + 1           # 窗口 [left, i] 长 k
        if left < 0:               # 窗口还没长到 k
            continue
        if less == 0:              # 无缺口且长度为 k：必是排列
            return True
        out = s2[left]             # 出：先判断再修改
        if cnt[out] == 0:
            less += 1
        cnt[out] += 1
    return False
```

**复杂度。** 时间 `O(m+n)`，空间 `O(1)`（字母表有限；`Counter` 里至多出现字符集大小的键）。

**易错点。**
- 只比字符集合：`s1="aab"`、`s2="abbcc"` 误判 `True`。
- 用字符码之和当指纹：`"ad"` 与 `"bc"`（`97+100 == 98+99`）冲突。
- 出窗口先加后判：`s1="ab"`、`s2="eidbaooo"` 应得 `True`，先 `cnt[out] += 1` 再判会得到 `False`。

**追问。**
- 还有别的写法吗？：26 长度数组记计数差，`diff` 记差非零的字母种数，先装满第一个窗口再 `range(m, n)` 一进一出；省哈希，但要单独处理初始窗口和最后一个窗口。
- 返回所有匹配起点（LC 438）？：每次 `less == 0` 记录 `left`，不提前返回。

**同模式。** LC 438 找到字符串中所有字母异位词、LC 76 最小覆盖子串、LC 30 串联所有单词的子串、LC 242 有效的字母异位词
