---
slug: count-vowel-substrings-of-a-string
---
## Q
**LC 2062 统计字符串中的元音子字符串**｜Easy

统计 `word` 中仅由元音组成、且五种元音（`aeiou`）都出现的子串个数。

## A
**一句话。** 越长越合法的计数窗口：辅音把串切成纯元音段，段内每个右端点把 `left` 缩到五种元音刚好不齐，左端点 `start..left-1` 都合法，累加 `left - start`。

```python
def count_vowel_substrings(word):
    ans = left = start = 0   # start：当前元音段起点
    cnt = Counter()
    for i, c in enumerate(word):
        if c not in "aeiou":        # 辅音：清空窗口，整段重置
            cnt = Counter()
            left = start = i + 1
            continue
        cnt[c] += 1                 # 入
        while len(cnt) == 5:        # 五种齐全：缩到不齐
            out = word[left]
            cnt[out] -= 1           # 出
            if cnt[out] == 0:
                del cnt[out]
            left += 1
        ans += left - start         # 左端点 start..left-1 都合法
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 辅音不重置：`"aeiouxaeiou"` 应得 `2`，窗口会跨过 `x`，缩左端时 `cnt` 里没有 `x`，抛 `KeyError`。
- 累加 `i - left + 1`：那是「越短越合法」的写法，`"aeiouu"` 应得 `2`，会得到 `19`。

**追问。**
- 还有别的写法吗？：每段内记五个元音最后出现的位置 `last`，右端点 `i` 的合法左端点是 `start..min(last.values())`，一次加 `min - start + 1`；不用缩窗口，但辅音要重置 `last` 和 `start`。
- 恰好含 `k` 种元音？：改用 `至多 k 种 − 至多 k-1 种` 的滑动窗口差。

**同模式。** LC 2063 所有子字符串中的元音、LC 992 K 个不同整数的子数组、LC 1456 定长子串中元音的最大数目、LC 3 无重复字符的最长子串
