---
slug: longest-substring-with-at-most-two-distinct-characters
---
## Q
**LC 159 至多包含两个不同字符的最长子串**｜Medium

求字符串 `s` 中至多含两种不同字符的最长子串的长度。

## A
**一句话。** 滑动窗口维护「种类数不超过 2」，超标就从左端吐字符。

```python
def length_of_longest_substring_two_distinct(s):
    ans = left = 0
    cnt = defaultdict(int)       # 窗口内每个字符的次数
    for right, x in enumerate(s):
        cnt[x] += 1              # 入
        while len(cnt) > 2:      # 种类超标，缩
            out = s[left]
            cnt[out] -= 1        # 出
            if cnt[out] == 0:
                del cnt[out]     # 归零必须删键
            left += 1
        ans = max(ans, right - left + 1)
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 次数归零不删键：`len(cnt)` 不回落，`left` 一直缩到越界，`"eceba"` 抛 `IndexError`，应为 `3`。
- `while` 写成 `if`：一次只吐一个，窗口里可能还留着 3 种；只求最大长度时答案碰巧仍对，要窗口始终合法就得用 `while`。
- 收缩前就更新 `ans`：把非法窗口的长度记进答案。

**追问。**
- 要输出这个子串？：记下取最大时的 `left`，返回 `s[start:start+ans]`。
- 输入是字符流不能回看？：字典只存 2 个字符的最后下标，空间 `O(1)`。

**同模式。** LC 3 无重复字符的最长子串、LC 340 至多包含 K 个不同字符的最长子串、LC 904 水果成篮、LC 424 替换后的最长重复字符
