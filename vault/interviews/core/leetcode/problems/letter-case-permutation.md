---
slug: letter-case-permutation
---
## Q
**LC 784 字母大小写全排列**｜Easy

把字符串 `s` 中每个字母任意变大写或小写（数字不变），返回所有可能的字符串。

## A
**一句话。** 输入视角：`dfs(i)` 对第 `i` 位二选一，每位保持原样，若是字母再多一个翻转大小写的分支。

```python
def letter_case_permutation(s):
    n, ans, path = len(s), [], []
    def dfs(i):                  # 输入视角：决定 s[i] 的写法
        if i == n:               # 【核心】收答案：叶子是一个字符串
            ans.append("".join(path))
            return
        path.append(s[i])        # 【核心】选：保持原样
        dfs(i + 1)               # 【核心】往下走
        path.pop()               # 【核心】撤销
        if s[i].isalpha():       # 【剪枝】数字没有第二个分支
            path.append(s[i].swapcase())   # 【核心】选：翻转大小写
            dfs(i + 1)           # 【核心】往下走
            path.pop()           # 【核心】撤销
    dfs(0)
    return ans
```

**复杂度。** 时间 `O(2^m · n)`（`m` 为字母数），空间 `O(n)`。

**易错点。**
- 数字也分两支：`"3z4"` 会得 8 个字符串（重复），应为 `2` 个。
- 叶子处 `ans.append(path)` 不 `join`：存的是同一个列表引用，`"a1"` 得 `[[], []]`，应为 `["a1","A1"]`。

**追问。**
- 不用递归？：`product(*[(c.lower(), c.upper()) if c.isalpha() else (c,) for c in s])`。
- 只要个数？：`2 ** 字母个数`。

**同模式。** LC 78 子集、LC 17 电话号码的字母组合、LC 22 括号生成、LC 1239 串联字符串的最大长度
