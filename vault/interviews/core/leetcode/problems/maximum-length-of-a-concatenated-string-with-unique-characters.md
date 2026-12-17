---
slug: maximum-length-of-a-concatenated-string-with-unique-characters
---
## Q
**LC 1239 串联字符串的最大长度**｜Medium

从字符串数组 `arr` 中选若干个按序连接，要求所有字母各不相同，求最长长度。`arr.length <= 16`。

## A
**一句话。** 输入视角，选或不选：字符串压成 26 位字母掩码，`dfs(i, mask)` 对第 `i` 个串二选一，`mask & ms[i] == 0`（字母不重叠）才能选，叶子处取 `mask.bit_count()` 的最大值；自带重复字母的串先剔除。

```python
def max_length(arr):
    ms = []                      # 每个串的字母掩码
    for s in arr:
        m = 0
        for ch in s:
            m |= 1 << (ord(ch) - ord('a'))
        if m.bit_count() == len(s):   # 自带重复字母的串先剔除
            ms.append(m)
    ans = 0

    def dfs(i, mask):            # 输入视角：决定 ms[i] 选不选；mask 已选字母
        nonlocal ans
        if i == len(ms):         # 【核心】收答案：叶子取最大长度
            ans = max(ans, mask.bit_count())
            return
        dfs(i + 1, mask)         # 不选
        if mask & ms[i] == 0:    # 【剪枝】字母重叠的串不能选
            dfs(i + 1, mask | ms[i])   # 【核心】选 + 往下走：mask 按值传，不用撤销

    dfs(0, 0)
    return ans
```

**复杂度。** 时间 `O(2^n)`，空间 `O(n)`（递归栈）。

**易错点。**
- 选串前不检查重叠（漏掉 `mask & ms[i] == 0`）：`["ab","bc"]` 得 `3`，应为 `2`。
- 不过滤自带重复字母的串：`["aa","bb"]` 得 `2`，掩码把 `"aa"` 当一个字母，应为 `0`。

**追问。**
- 还有别的写法吗？：迭代维护「已能拼出的掩码集合」`masks`，每个新串与不相交的旧掩码做并集，遍历时要拍快照 `list(masks)`，空间 `O(2^n)`。
- 要返回具体字符串？：`dfs` 多带一个 `path` 列表，更新答案时一起存下来。

**同模式。** LC 78 子集、LC 1255 得分最高的单词集合、LC 2002 两个回文子序列长度的最大乘积、LC 1178 猜字谜
