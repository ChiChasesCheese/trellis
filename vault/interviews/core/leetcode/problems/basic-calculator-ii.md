---
slug: basic-calculator-ii
---
## Q
**LC 227 基本计算器 II**｜Medium

计算只含非负整数、`+ - * /` 和空格的表达式，除法向 0 取整，不许用 `eval`。

## A
**一句话。** 一遍扫描，数字一位位累积，读到运算符或末尾才结算 `num` 前面的运算符 `op`：`+` / `-` 压入带符号的数，`*` / `/` 当场与栈顶合并，最后求和；空格既不是数字也不是运算符，自然被忽略。

```python
def calculate(s):
    st, num, op = [], 0, '+'      # st：已定型的加法项
    for i, c in enumerate(s):
        if c.isdigit():
            num = num * 10 + int(c)
        if c in '+-*/' or i == len(s) - 1:   # 读完一个数：遇到运算符，或到末尾
            if op == '+':
                st.append(num)
            elif op == '-':
                st.append(-num)
            elif op == '*':
                st.append(st.pop() * num)
            else:
                st.append(int(st.pop() / num))   # 向零取整
            op, num = c, 0        # op 永远是 num 之前的符号
    return sum(st)
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 除法用 `//`：`"3-5/2"` 栈顶 `-5 // 2 = -3`，结果 `0`，应为 `1`。
- 末尾没有结算最后一个数：`"3+2"` 应得 `5`，漏了得 `3`；末尾是空格（`"3+2 "`）也靠 `i == len(s) - 1` 结算。
- 多位数只取一位：要 `num = num * 10 + int(c)`。

**追问。**
- 加括号（LC 224 / 772）？：数字栈加运算符栈按优先级归约，遇 `)` 归约到 `(`。
- 还有别的写法吗？：遍历 `s + '+'`，空格 `continue`，末尾哨兵逼出最后一个数，不用判 `i == len(s) - 1`，同样 `O(n)`。

**同模式。** LC 224 基本计算器、LC 772 基本计算器 III、LC 150 逆波兰表达式求值、LC 394 字符串解码
