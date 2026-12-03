---
slug: reverse-vowels-of-a-string
---
## Q
**LC 345 反转字符串中的元音字母**｜Easy

只反转字符串 `s` 中的元音（`aeiou`，大小写都算），其余字符位置不变。

## A
**一句话。** 对撞双指针：两个指针各自先跳过非元音，停在元音上再交换，然后同时向内走一步。

```python
def reverse_vowels(s):
    vowels = set("aeiouAEIOU")
    a = list(s)                     # 字符串不可变
    i, j = 0, len(a) - 1
    while i < j:
        while i < j and a[i] not in vowels:
            i += 1                  # 左指针跳过非元音
        while i < j and a[j] not in vowels:
            j -= 1                  # 右指针跳过非元音
        a[i], a[j] = a[j], a[i]
        i += 1
        j -= 1
    return "".join(a)
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 漏掉大写元音：`"IceCreAm"` 应得 `"AceCreIm"`。
- 交换后不同时移动两个指针：在同一对元音上死循环。
- 内层跳过循环漏了 `i < j`：`"bcd"`（没有元音）指针越界，抛 `IndexError`，应原样返回。

**追问。**
- 还有别的写法吗？：一个循环里 `if / elif / else`：左不是元音左移，右不是元音右移，否则交换并同时移动；少一层循环，但每步只动一个指针。
- 不想建列表？：先收集元音按逆序，再遍历 `s` 遇到元音就弹一个，也是 `O(n)`。
- 只反转字母（LC 917）？：判断条件换成 `isalpha`。

**同模式。** LC 125 验证回文串、LC 344 反转字符串、LC 11 盛最多水的容器、LC 283 移动零、LC 917 仅仅反转字母
