---
id: lct-learn-math-7-our-carry
node: math.7.our-carry
type: qa
step: 1
---
## Q
**数学算法 › 杂项 › 竖式模拟（大数加法、乘法与进位）**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你的 App 要显示一个超过 64 位的数，比如两个 100 位的账户余额相加，语言自带的整数装不下。
- 做法：照小学竖式，从个位起逐位相加，用 `divmod` 拆出进位和当前位，循环到两数都读完且没有进位为止。
- LC 415：两个字符串相加，就是这个。
- LC 67：基数从 10 换成 2。
- LC 43：乘法，`a[i] × b[j]` 先累加到位权 `i + j` 的格子里，最后统一进位。

**一句话。** 数太大装不进整数时，照手算竖式做：从最低位起逐位相加或相乘，用 `divmod` 拆出进位和当前位，最后补上剩下的进位（竖式模拟，column arithmetic）。

**一眼认出。**
- 数以字符串或数字数组给出，位数很长
- 题目明说「不能转成整数」「不能用 `BigInteger`」
- 问两数相加、相乘、加一，或其他进制的加法
- 结果也用字符串返回
- 看着像但不是：位数不长时直接转整数计算，不属于这一类

**例子。** LC 43：`"99" × "99"`。先把数字反转，个位在下标 0；`res[i + j]` 累加 `a[i] × b[j]`，暂时不进位。

- 累加结果：`res = [81, 162, 81, 0]`，长度 `2 + 2` 够放任何乘积。
- 下标 0：`81` 进位 `8`，写 `1`。
- 下标 1：`162 + 8 = 170`，进位 `17`，写 `0`。
- 下标 2：`81 + 17 = 98`，进位 `9`，写 `8`。
- 下标 3：`0 + 9 = 9`，写 `9`。反转读出 `9801`。

```python
def add_strings(num1, num2):       # LC 415
    i, j, carry = len(num1) - 1, len(num2) - 1, 0
    out = []                       # 低位在前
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

def multiply(num1, num2):          # LC 43
    a = [int(c) for c in reversed(num1)]   # 个位在下标 0
    b = [int(c) for c in reversed(num2)]
    res = [0] * (len(a) + len(b))
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            res[i + j] += x * y    # 第 i 位 × 第 j 位落在 i + j 位，先不进位
    carry = 0
    for k in range(len(res)):      # 统一进位
        carry, res[k] = divmod(res[k] + carry, 10)
    while len(res) > 1 and res[-1] == 0:
        res.pop()                  # 去前导零，留一个 0
    return "".join(map(str, reversed(res)))

def add_to_array_form(num, k):     # LC 989
    ans = []
    i = len(num) - 1
    while i >= 0 or k:
        if i >= 0:
            k += num[i]            # k 兼作进位
            i -= 1
        k, d = divmod(k, 10)
        ans.append(d)
    return ans[::-1]
```

**要点。**
- **加法三个条件：** 循环条件是「`num1` 没读完，或 `num2` 没读完，或还有进位」，这样两数不等长和最后一个进位都不用另外处理。
- **其他进制只换基数：** LC 67 把 `10` 换成 `2`，36 进制把 `10` 换成 `36` 并用字母表查数值，结构不变。
- **乘法先累加后进位：** `a[i] × b[j]` 的位权是 `i + j`，一格里可以先攒到很大，最后一遍进位，比每乘一次就进位好写；乘积至多 `m + n` 位。
- **不能直接转整数：** 题目禁用大整数，且在别的语言里 `int` 会溢出；Python 3.11 起 `int(s)` 对超过 4300 位的串也抛 `ValueError`。

**易错点。**
- **漏掉最后的进位：** `("999", "1")` 得 `"000"`，应为 `"1000"`，循环条件里要有 `or carry`。
- **乘法没去前导零：** `("0", "5")` 得 `"00"`，`("2", "3")` 得 `"06"`；去零时留下最后一位，`"0"` 不能变成空串。
- **LC 66 加一：** 全是 9 时（`[9,9,9]`）要在前面补 `1`，否则得 `[0,0,0]`。
- **结果忘了反转：** 位是低位到高位生成的，`("11", "123")` 若不反转得 `"431"`。

**它在哪儿。**
- **CPython `int`（Objects/longobject.c `x_add`）：** 任意大的整数存成一串 30 位的「数字」，加法从最低位数字起逐个相加，把溢出的部分作为进位带到下一位，就是本卡的加法循环，只是基数是 `2^30` 而不是 `10`。
- **Java `BigInteger.multiply`：** 数较短时用竖式（schoolbook）乘法，把每对 `int` 字相乘再累加进位；两个数的 `int` 字数都不小于 80（源码里 `KARATSUBA_THRESHOLD`）才换成 Karatsuba，达到 240 再换 Toom-Cook。竖式的 `O(mn)` 在小数上常数最小，所以仍是默认。

**对应题目。** LC 43 字符串相乘、LC 415 字符串相加、LC 67 二进制求和、LC 66 加一、LC 989 数组形式的整数加法
