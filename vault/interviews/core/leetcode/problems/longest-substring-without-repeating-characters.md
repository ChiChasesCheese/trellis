---
slug: longest-substring-without-repeating-characters
---
## Q
**LC 3 无重复字符的最长子串**｜Medium

给字符串 `s`，求不含重复字符的最长子串（连续）的长度。

## A
**一句话。** 可变长滑动窗口：新字符让窗口出现重复时，右移 `left` 直到不再重复，此时就是以 `right` 结尾的最长无重复窗口。

```python
def length_of_longest_substring(s):
    ans = left = 0
    cnt = defaultdict(int)           # 窗口内各字符个数
    for right, x in enumerate(s):
        cnt[x] += 1                  # 入
        while cnt[x] > 1:            # 不合法：只有新进的 x 可能重复
            cnt[s[left]] -= 1        # 出
            left += 1
        ans = max(ans, right - left + 1)   # 窗口合法，更新答案
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(min(n, Σ))`。

**易错点。**
- 更新答案放进 `while` 里（缩之前）：`"bb"` 右端点 `1` 时窗口还不合法，会记下 `2`，应得 `1`。
- `while` 写成 `if`：只缩一格，`"abba"` 得 `3`，应为 `2`。

**追问。**
- 还有别的写法吗？：`last` 字典记每个字符最近的下标，重复时 `left` 直接跳到 `last[x] + 1`，不用一格格缩；必须写成 `last.get(x, -1) >= left`，否则旧位置会让 `left` 后退（`"abba"` 得 `3`）。
- 要返回子串本身？：更新答案时一并记起点 `start = left`。
- 每个字符至多出现 `k` 次？：改用 `Counter`，违规时 `while` 缩左端（扩右、缩左、更新三步）。

**同模式。** LC 340 至多包含 K 个不同字符的最长子串、LC 424 替换后的最长重复字符、LC 76 最小覆盖子串
