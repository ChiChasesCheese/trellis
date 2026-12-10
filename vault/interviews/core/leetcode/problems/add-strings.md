---
slug: add-strings
---
## Q
**LC 415 字符串相加**｜Easy

给两个字符串形式的非负整数，返回它们的和（字符串）。不能用大整数库，也不能把整串转成整数。

## A
**一句话。** 模拟竖式加法：两个下标 `i`、`j` 从个位起，循环条件是「`num1` 没读完，或 `num2` 没读完，或还有进位」，用 `divmod` 拆出进位和当前位。

```python
def add_strings(num1, num2):
    i, j, carry = len(num1) - 1, len(num2) - 1, 0
    out = []                     # 低位在前
    while i >= 0 or j >= 0 or carry:   # 进位也要继续
        total = carry
        if i >= 0:
            total += int(num1[i])
            i -= 1
        if j >= 0:
            total += int(num2[j])
            j -= 1
        carry, d = divmod(total, 10)
        out.append(str(d))
    return "".join(reversed(out))
```

**复杂度。** 时间 `O(max(m, n))`，空间 `O(max(m, n))`。

**易错点。**
- 循环条件漏掉 `or carry`：`("999", "1")` 得 `"000"`，应为 `"1000"`。
- 循环条件写成 `i >= 0 and j >= 0`：较长数的高位被丢掉，`("11", "123")` 得 `"34"`，应为 `"134"`。
- 忘了反转：`out` 低位在前，`"134"` 会变成 `"431"`。

**追问。**
- 其他进制怎么改？：把 `10` 换成基数，字符转数值改成查表。
- 还有别的写法吗？：`zip_longest(reversed(num1), reversed(num2), fillvalue="0")` 配对逐位加，不用下标，但最后一个进位要在循环外单独补。
- 链表存的大数（LC 2 / LC 445）？：低位在前直接逐节点加；高位在前先反转或用栈。

**同模式。** LC 43 字符串相乘、LC 67 二进制求和、LC 2 两数相加、LC 445 两数相加 II
