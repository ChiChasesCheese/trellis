---
id: lct-learn-string-10
node: string.10
type: qa
step: 1
---
## Q
**字符串 › 其他**｜学习卡

套路是什么？

## A
**一句话。** 这几题互不相同，共同点是只扫一遍字符串、只带一个小状态（当前累加值、右邻的值、当前行号和方向）：读规则，找出那个状态是什么。

**例子。** LC 171 列名 `ZY` 转序号：把列名当 26 进制数，字母 `A..Z` 是 `1..26`，从左到右每读一位，把已有的值乘 26 再加这一位。

- 读 `Z`：`0 × 26 + 26 = 26`。
- 读 `Y`：`26 × 26 + 25 = 701`。
- 反方向（LC 168）：`701` 先减 1 得 `700`，`divmod(700, 26)` 得商 `26`、余 `24`，余数对应 `Y`；`26` 再减 1 得 `25`，`divmod(25, 26)` 得商 `0`、余 `25`，对应 `Z`。低位先出，所以前插得 `ZY`。

```python
def title_to_number(column_title):    # LC 171
    n = 0
    for ch in column_title:
        n = n * 26 + ord(ch) - 64     # A 是 1，不是 0
    return n

def convert_to_title(n):              # LC 168
    s = ""
    while n:
        n -= 1                        # 没有 0：1..26 平移成 0..25
        n, r = divmod(n, 26)
        s = chr(ord('A') + r) + s     # 低位先出，前插
    return s

def roman_to_int(s):                  # LC 13
    val = {"I": 1, "V": 5, "X": 10, "L": 50,
           "C": 100, "D": 500, "M": 1000}
    total = prev = 0                  # prev：右邻的值
    for ch in reversed(s):
        v = val[ch]
        total += v if v >= prev else -v   # 比右邻小就减
        prev = v
    return total

def convert(s, num_rows):             # LC 6
    if num_rows == 1 or num_rows >= len(s):
        return s                      # 单行时方向无法翻转
    rows = [[] for _ in range(num_rows)]
    row, step = 0, 1
    for ch in s:
        rows[row].append(ch)
        if row == 0:                  # 到顶：向下
            step = 1
        elif row == num_rows - 1:     # 到底：向上
            step = -1
        row += step
    return "".join("".join(r) for r in rows)
```

**要点。**
- **LC 171 是没有 0 的 26 进制：** 每位取值 `1..26`，所以累加时 `A` 要加 1；同样的 `n * base + 当前位` 也是把任意进制字符串转成整数的写法。
- **LC 168 是它的逆：** 因为没有 0，取余之前必须先 `n -= 1`，这一步把 `1..26` 变成 `0..25`，之后才是普通的 `divmod`。
- **LC 13 从右往左扫：** 罗马数字里小数在大数左边表示减法，从右往左时只需和右邻比一次，不用判断 `IV`、`IX` 这类六种组合。
- **LC 6 按行号往返：** 不算下标公式，直接给每行一个列表，字符依次放进当前行，到顶或到底时反转方向，最后逐行拼接。

**易错点。**
- **LC 168 忘了先减 1：** `52` 得到 `BZ`，应为 `AZ`；`26` 的余数是 0，没有字母对应。
- **LC 13 比较写成 `v > prev`：** `"II"` 变成 `1 - 1 = 0`，应为 `2`，相等时要加。
- **LC 6 单行：** `numRows = 1` 时行号既是顶又是底，方向不断翻转，必须先返回原串。

**对应题目。** LC 13 罗马数字转整数、LC 6 Z 字形变换、LC 171 Excel 表列序号（逆题 LC 168 Excel 表列名称）
