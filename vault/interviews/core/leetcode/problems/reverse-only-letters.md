---
slug: reverse-only-letters
---
## Q
**LC 917 仅仅反转字母**｜Easy

字符串 `s` 中只反转英文字母（大小写都算），非字母字符留在原位。

## A
**一句话。** 双指针从两端向内，跳过非字母，两边都是字母就交换。

```python
def reverse_only_letters(s):
    chars = list(s)                 # str 不可变
    l, r = 0, len(chars) - 1
    while l < r:
        if not chars[l].isalpha():
            l += 1
        elif not chars[r].isalpha():
            r -= 1
        else:
            chars[l], chars[r] = chars[r], chars[l]
            l += 1
            r -= 1
    return "".join(chars)
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 交换后只动一个指针：同一对字母反复交换，`"ab"` 会死循环。
- 用 `isalpha` 而不是只判断 `a-z`：`"Qe-A"` 里的大写也要参与反转，应得 `"Ae-Q"`。

**追问。**
- 不想建列表？：把字母按顺序收集后逆序，再扫一遍 `s`，遇字母就弹一个，非字母原样输出。
- 只反转元音（LC 345）？：判断条件从 `isalpha` 换成属于元音集合。

**同模式。** LC 345 反转字符串中的元音字母、LC 344 反转字符串、LC 125 验证回文串、LC 680 验证回文串 II
