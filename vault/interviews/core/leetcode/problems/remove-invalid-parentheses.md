---
slug: remove-invalid-parentheses
---
## Q
**LC 301 删除无效的括号**｜Hard

删除最少数量的括号，使字符串有效，返回所有不重复的结果。

## A
**一句话。** 先扫一趟算出必须删的左、右括号数当额度；再回溯枚举「下一个删哪个括号」，只往后删，连续相同的括号只删第一个，额度用完且剩下的串有效才收集。

```python
def remove_invalid_parentheses(s):
    left = right = 0             # 必须删的 ( 和 ) 数
    for ch in s:
        if ch == "(":
            left += 1
        elif ch == ")":
            if left:
                left -= 1        # 配上一个 (
            else:
                right += 1       # 无 ( 可配，必须删

    def valid(t):                # 括号是否配对：任何前缀 ) 都不多于 (
        bal = 0
        for ch in t:
            if ch == "(":
                bal += 1
            elif ch == ")":
                bal -= 1
                if bal < 0:
                    return False
        return bal == 0

    ans, path = [], list(s)      # path：当前剩下的字符，删掉的从里面拿出去
    def dfs(i, left, right):     # 从 path[i:] 里选下一个要删的，还要删 left 个 (、right 个 )
        if left == right == 0:   # 【核心】收答案：额度用完，有效才收
            if valid(path):
                ans.append("".join(path))
            return
        for j in range(i, len(path)):
            ch = path[j]
            if ch not in "()":
                continue
            if ch == "(" and left == 0 or ch == ")" and right == 0:
                continue         # 【剪枝】这种括号的删除额度已用完
            if j > i and ch == path[j - 1]:
                continue         # 【剪枝】连续相同的括号只删第一个
            path.pop(j)          # 【核心】选：删掉 path[j]
            dfs(j, left - (ch == "("), right - (ch == ")"))  # 【核心】往下走：只往后删
            path.insert(j, ch)   # 【核心】撤销：放回原位

    dfs(0, left, right)
    return ans
```

**复杂度。** 时间 `O(2^n·n)`（只在括号上选删，额度剪枝后远小），空间 `O(n)`。

**易错点。**
- 去掉「连续相同只删第一个」：`"()())()"` 得 `['(())()', '()()()', '()()()']`，`()()()` 出现两次（删第 4 个或第 5 个 `)`）。
- 额度用完就收集、不检查有效：`")(()"` 得 `['()', ')(']`，应只有 `['()']`；删够了不等于删对了。
- 删完忘了 `path.insert(j, ch)` 放回：`"()())()"` 直接 `IndexError: list index out of range`。

**追问。**
- 只要最少删除数？：扫描得到的 `left + right` 就是，`O(n)`。
- 括号有多种？：`bal` 不够用，要换成栈。
- 为什么 `dfs(j, …)` 不是 `j + 1`？：删掉 `path[j]` 后原来的下一个字符补到了位置 `j`，下一次从 `j` 接着看。

**同模式。** LC 20 有效的括号、LC 22 括号生成、LC 921 使括号有效的最少添加、LC 1249 移除无效的括号
