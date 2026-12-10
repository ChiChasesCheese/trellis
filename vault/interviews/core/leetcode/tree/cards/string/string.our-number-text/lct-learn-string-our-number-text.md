---
id: lct-learn-string-our-number-text
node: string.our-number-text
type: qa
step: 1
---
## Q
**字符串 › 数字与文本互转（罗马、英文、中文数字）**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在做账单系统，金额要印成英文大写的文字，如 `One Thousand Nine Hundred Ninety Four`。十几的特殊读法和千、百万这些量级词，不想写成一堆 `if`。
- 做法：把特殊读法也当成表里的一项，按面值从大到小 `divmod` 取个数；数很大时按三位一组切开，每一组用同一套规则读，再接上量级词。
- LC 273：整数转英文，就是这个，低位先取、结果倒序拼。
- LC 12：整数转罗马数字，`4, 9, 40, 90, 400, 900` 各占表里一项，13 项降序表之后没有特例。
- LC 13：罗马数字转整数，从右往左扫，当前值比右邻小就减，否则加。

**一句话。**
- 数字转文本是“查表 + 贪心取个数”：把特殊写法（罗马的 `IV`、`CM`）也当成一个符号放进表，按面值从大到小 `divmod`
- 文本转数字是“从一端扫，一个符号决定加还是减”
- 很大的数按三位一组（千、百万、十亿）分块，每块用同一套规则读

**一眼认出。**
- 整数转罗马、英文或中文数字，或者反过来
- 输出有一张固定的符号表，里面有特殊写法（`4`、`9`、`12`）
- 数很大时读法按三位一组重复
- 范围有限（罗马到 `3999`，英文到 `2^31 - 1`）

**例子。** LC 12，`num = 1994`，表按面值降序。

- `1000 M`：`divmod(1994, 1000) = (1, 994)`，取 `M`。
- `900 CM`：`divmod(994, 900) = (1, 94)`，取 `CM`。
- `90 XC`：`divmod(94, 90) = (1, 4)`，取 `XC`。
- `4 IV`：`divmod(4, 4) = (1, 0)`，取 `IV`；其余面值个数为 0。
- 拼起来 `MCMXCIV`。

```python
# 表里含 CM、CD、XC… 这些减法写法，才能直接贪心
ROMAN = [(1000, "M"), (900, "CM"), (500, "D"),
         (400, "CD"), (100, "C"), (90, "XC"), (50, "L"),
         (40, "XL"), (10, "X"), (9, "IX"), (5, "V"),
         (4, "IV"), (1, "I")]

def int_to_roman(num):             # LC 12
    res = []
    for value, sym in ROMAN:      # 必须按面值降序
        count, num = divmod(num, value)
        res.append(sym * count)
    return "".join(res)

def roman_to_int(s):               # LC 13
    val = {"I": 1, "V": 5, "X": 10, "L": 50,
           "C": 100, "D": 500, "M": 1000}
    total = prev = 0         # prev：右邻的值，最右边当 0
    for ch in reversed(s):
        v = val[ch]
        total += v if v >= prev else -v   # 比右邻小：减
        prev = v
    return total

ONES = ("One Two Three Four Five Six Seven Eight Nine Ten "
        "Eleven Twelve Thirteen Fourteen Fifteen Sixteen "
        "Seventeen Eighteen Nineteen").split()
TENS = ("Twenty Thirty Forty Fifty Sixty Seventy "
        "Eighty Ninety").split()

def number_to_words(num):          # LC 273
    if num == 0:
        return "Zero"
    def three(n):              # 0 < n < 1000
        w = []
        h, r = divmod(n, 100)
        if h:
            w += [ONES[h - 1], "Hundred"]   # ONES 从 1 起，下标 = 值 - 1
        if r >= 20:
            w.append(TENS[r // 10 - 2])   # TENS 从 20 起
            r %= 10
        if r:
            w.append(ONES[r - 1])
        return w
    parts = []
    for scale in ["", "Thousand", "Million", "Billion"]:   # 每次取最低 3 位
        num, chunk = divmod(num, 1000)
        if chunk:              # 整组为 0 不输出量级词
            w = three(chunk) + ([scale] if scale else [])
            parts.append(" ".join(w))
    return " ".join(reversed(parts))   # 低位组先进，最后倒过来
```

**要点。**
- **特殊写法进表：** 罗马数字的 `4, 9, 40, 90, 400, 900` 各是一个符号，13 项降序表之后就没有任何特例，每项取个数即可。
- **读法反过来：** 罗马转整数时，小的符号放在大的左边表示减；从右往左扫，当前值比右邻小就减，否则加，不用向前看。
- **三位一组：** 英文数字每三位有一个量级词，低位先取（`divmod(num, 1000)`）、结果倒序拼；一组内部只有“百 + 一到十九 / 几十”两种写法。
- **同类题：** 中文数字、数字转字符串都是“按位或按组取出来，再查表拼接”，区别只在表和分组单位。

**易错点。**
- **表没有降序：** 把 `(4, "IV")` 放在 `(5, "V")` 前，`4` 会被读成 `IIII`。
- **整组为 0 仍输出量级词：** `1000010` 得到 `One Million Thousand Ten`，应为 `One Million Ten`。
- **0 要单独返回：** `num = 0` 时每组都是 0，什么也拼不出来，答案是 `"Zero"`。
- **十几不能拆成十加几：** `Twelve` 是表里的一项，`r >= 20` 才用 `TENS`，`r` 在 1 到 19 之间直接查 `ONES`。

**对应题目。** LC 12 整数转罗马数字、LC 13 罗马数字转整数、LC 273 整数转换英文表示
