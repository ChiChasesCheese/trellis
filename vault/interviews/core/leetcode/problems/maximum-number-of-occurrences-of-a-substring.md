---
slug: maximum-number-of-occurrences-of-a-substring
---
## Q
**LC 1297 子串的最大出现次数**｜Medium

求满足「不同字母数 `<= maxLetters`、长度在 `[minSize, maxSize]`」的子串中，出现次数最多的那个的次数。

## A
**一句话。** 只需看长度恰为 `minSize` 的子串：任何更长的合法子串出现一次，它的前 `minSize` 个字符也合法且至少出现同样多次；定长窗口逐个计数即可。

```python
def max_freq(s, max_letters, min_size, max_size):
    k = min_size                    # 只看最短：长串合法，它的短前缀至少同样多
    cnt = Counter()                 # 窗口里每个字母的个数
    seen = Counter()                # 合法子串 -> 出现次数
    kinds = 0                       # 窗口里不同字母数
    for i, c in enumerate(s):
        if cnt[c] == 0:
            kinds += 1
        cnt[c] += 1                 # 入
        left = i - k + 1
        if left < 0:
            continue
        if kinds <= max_letters:
            seen[s[left:i + 1]] += 1
        out = s[left]               # 出：先改再判
        cnt[out] -= 1
        if cnt[out] == 0:
            kinds -= 1
    return max(seen.values(), default=0)
```

**复杂度。** 时间 `O(n·minSize)`（窗口更新 `O(1)`，取子串 `O(minSize)`），空间 `O(n·minSize)`。

**易错点。**
- 枚举所有长度 `minSize..maxSize`：多一层循环，且长度更大的永远不会更多。
- 没有合法子串时 `max` 报错：要给 `default=0`。
- 出窗口后个数降到 `0` 却不减 `kinds`：`s = "abab"`，`maxLetters = 2`，`minSize = 2` 应得 `2`，不减会得 `1`。

**追问。**
- 还有别的写法吗？：每个窗口直接 `len(set(s[i:i + k]))`，更短但每个窗口多 `O(minSize)`。
- 子串比较太贵？：用滚动哈希把每个窗口变成一个整数再计数。

**同模式。** LC 438 找到字符串中所有字母异位词、LC 3 无重复字符的最长子串、LC 1461 检查一个字符串是否包含所有长度为 K 的二进制子串
