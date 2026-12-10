---
slug: fraction-to-recurring-decimal
---
## Q
**LC 166 分数到小数**｜Medium

给两个整数，分别是分子 `numerator` 和分母 `denominator`，以字符串形式返回小数；小数部分循环的，把循环节用括号括起来。例：`4/333` 得 `"0.(012)"`，`1/2` 得 `"0.5"`。

## A
**一句话。** 模拟竖式长除法：每步把余数乘 10 再除，商是下一位小数；同一个余数第二次出现，后面的数字就开始重复，用字典记每个余数对应的位置，括号就插在那里。

```python
def fraction_to_decimal(numerator, denominator):
    if numerator == 0:
        return "0"
    ans = []
    if (numerator < 0) != (denominator < 0):
        ans.append("-")
    a, b = abs(numerator), abs(denominator)
    ans.append(str(a // b))
    a %= b
    if a == 0:
        return "".join(ans)
    ans.append(".")
    pos = {}                    # 余数 -> 它产生的那一位在 ans 里的下标
    while a and a not in pos:
        pos[a] = len(ans)
        a *= 10                 # 长除法：余数补 0 再除
        ans.append(str(a // b))
        a %= b
    if a:                       # 余数重复：循环节从 pos[a] 开始
        ans.insert(pos[a], "(")
        ans.append(")")
    return "".join(ans)
```

**复杂度。** 时间和空间都是 `O(b)`：余数只有 `b` 种，最多 `b` 步就出现重复或除尽。

**易错点。**
- 括号一律插在小数点后：`1/6` 应得 `"0.1(6)"`，插在点后会得 `"0.(16)"`，要记下余数第一次出现的位置。
- 对负数直接用 `//` 和 `%`：`-50/8` 应得 `"-6.25"`，`-50 // 8 = -7` 会错；先取绝对值，符号单独判。
- 分子为 `0` 不特判：`0/-5` 会得 `"-0"`，应得 `"0"`。

**追问。**
- 为什么最多 `b` 步？：余数在 `[0, b)` 里，出现 `0` 就除尽，否则 `b` 步内必有重复。

**同模式。** LC 7 整数反转、LC 1073 负二进制数相加、LC 29 两数相除
