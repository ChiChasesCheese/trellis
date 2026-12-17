---
slug: expression-add-operators
---
## Q
**LC 282 给表达式添加运算符**｜Hard

在数字串 `num` 的数字之间插入 `+`、`-`、`*`，返回所有值等于 `target` 的表达式，操作数不能有前导零。

## A
**一句话。** 回溯枚举下一个操作数和它前面的运算符：`dfs(i, value, last)` 从 `num[i:]` 里选下一个操作数，`value` 是已拼表达式的值，`last` 是最后一项；遇到 `*` 就撤销最后一项再乘。

```python
def add_operators(num, target):
    n, ans, path = len(num), [], []   # path：表达式的各段，如 ["2", "+3", "*2"]

    # value：path 的值；last：最后一项，乘法要先撤销它
    def dfs(i, value, last):     # 从 num[i:] 里选下一个操作数
        if i == n:               # 【核心】收答案：数字用完，值对才收
            if value == target:
                ans.append("".join(path))
            return
        for j in range(i, n):    # 操作数是 num[i..j]
            if j > i and num[i] == "0":
                break            # 【剪枝】前导零：0 后面不能再接数字
            s = num[i:j + 1]
            x = int(s)
            if i == 0:           # 第一个操作数前没有运算符
                nxt = [("", x, x)]
            else:                # 乘法优先：撤销 last，再加 last * x
                nxt = [("+", value + x, x), ("-", value - x, -x),
                       ("*", value - last + last * x, last * x)]
            for op, v, l in nxt:
                path.append(op + s)  # 【核心】选
                dfs(j + 1, v, l)     # 【核心】往下走
                path.pop()           # 【核心】撤销

    dfs(0, 0, 0)
    return ans
```

**复杂度。** 时间 `O(n·4^n)`，空间 `O(n)`。

**易错点。**
- 乘法直接乘到当前值上（`value * x`）：`"232"`、`target = 8` 只得 `["2*3+2"]`，漏掉 `"2+3*2"`。
- 没处理前导零：`"105"`、`target = 5` 得 `["1*0+5","1*05","10-5"]`，多出非法的 `"1*05"`。
- `-` 之后 `last` 记成正数：`"123"`、`target = -5` 得 `[]`，应为 `["1-2*3"]`；`last` 要记 `-x`。

**追问。**
- 只统计方案数？：去掉 `expr`，状态 `(i, value, last)` 可记忆化。
- 加上括号或除法呢？：优先级复杂得多，改成先解析再求值（LC 224、772）。

**同模式。** LC 224 基本计算器、LC 227 基本计算器 II、LC 241 为运算表达式设计优先级、LC 494 目标和
