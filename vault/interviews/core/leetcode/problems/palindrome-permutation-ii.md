---
slug: palindrome-permutation-ii
---
## Q
**LC 267 回文排列 II**｜Medium

字符串 `s`，返回它所有**不重复**的回文排列，顺序不限；不存在则返回空列表。

## A
**一句话。** 先数字符，奇数次的字符超过 1 个就无解；否则只对「每个字符一半」做去重全排列（backtracking），再拼成「左半 + 中间字符 + 左半反转」。

```python
def generate_palindromes(s):
    cnt = Counter(s)
    odd = [c for c, v in cnt.items() if v % 2]
    if len(odd) > 1:                # 奇数次字符最多一个
        return []
    mid = odd[0] if odd else ""
    half = {c: v // 2 for c, v in cnt.items()}
    n = len(s) // 2                 # 左半的长度
    path, ans = [], []

    def dfs():
        if len(path) == n:
            left = "".join(path)
            ans.append(left + mid + left[::-1])
            return
        for c in half:              # 遍历不同字符，天然去重
            if half[c]:
                half[c] -= 1
                path.append(c)
                dfs()
                path.pop()
                half[c] += 1
    dfs()
    return ans
```

**复杂度。** 时间 `O((n/2)! · n)`，最坏每个半串字符都不同；空间 `O(n)`（不含输出）。

**易错点。**
- 对整个 `s` 做全排列再过滤：量级是 `n!`，应只排一半。
- 在 `for` 里遍历原字符串而非不同字符，会产生重复结果：`"aabb"` 应只有 `["abba","baab"]`。

**追问。**
- `s="a"` 呢？：`half` 全为 0、`n=0`，直接得到 `mid`，结果是 `["a"]`。
- 为什么遍历 `half` 就不重复？：每层只对「不同字符」各选一次，相同字符不会在同一位置被选两次。

**同模式。** LC 266 回文排列、LC 47 全排列 II、LC 46 全排列、LC 131 分割回文串
