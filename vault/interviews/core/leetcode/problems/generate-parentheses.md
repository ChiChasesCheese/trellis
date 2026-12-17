---
slug: generate-parentheses
---
## Q
**LC 22 括号生成**｜Medium

给 `n` 对括号，生成所有有效的括号组合。

## A
**一句话。** 回溯逐位放，`left < n` 就能放左括号，`right < left` 才能放右括号，`left == right == n` 收集；这两条恰是有效括号串的充要条件。

```python
def generate_parenthesis(n):
    ans, path = [], []
    def dfs(left, right):        # 已放的左、右括号数
        if left == right == n:   # 【核心】收答案：放满 2n 位
            ans.append("".join(path))
            return
        if left < n:             # 【剪枝】左括号不超过 n
            path.append("(")     # 【核心】选
            dfs(left + 1, right) # 【核心】往下走
            path.pop()           # 【核心】撤销
        if right < left:         # 【剪枝】右括号只能闭合已有的左括号
            path.append(")")     # 【核心】选
            dfs(left, right + 1) # 【核心】往下走
            path.pop()           # 【核心】撤销
    dfs(0, 0)
    return ans
```

**复杂度。** 时间 `O(n·Cat(n))`（卡特兰数），空间 `O(n)`。

**易错点。**
- 右括号条件写成 `right < n`：前缀不再合法，`n=2` 会出 `"())("`。
- 漏掉 `path.pop()`：路径越来越长，凑不出 `2n` 位。

**追问。**
- 只要个数？：卡特兰数 `comb(2n, n) // (n+1)`。
- 还有别的生成法吗？：任何有效串都是 `"(" + A + ")" + B`，`A`、`B` 为较小的有效串，递归组合。

**同模式。** LC 20 有效的括号、LC 17 电话号码的字母组合、LC 301 删除无效的括号、LC 241 为运算表达式设计优先级
