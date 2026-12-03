---
slug: smallest-subsequence-of-distinct-characters
---
## Q
**LC 1081 不同字符的最小子序列**｜Medium

返回字符串 `s` 中包含每种字符恰好一次的字典序最小的子序列。

## A
**一句话。** 单调栈：当前字母比栈顶小且栈顶之后还会再出现，就弹掉栈顶；已在栈里的字母跳过（与 LC 316 同一题）。

```python
def smallest_subsequence(s):
    last = {c: i for i, c in enumerate(s)}  # 每个字符最后出现的位置
    st = []
    for i, c in enumerate(s):
        if c in st:                 # 已在栈里：保留靠前的
            continue
        while st and st[-1] > c and last[st[-1]] > i:
            st.pop()                # 栈顶后面还会出现：先弹，晚点再放
        st.append(c)
    return "".join(st)
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`（字母表大小 `26`）。

**易错点。**
- 弹栈不检查栈顶后面还会出现：`"bca"` 得 `"a"`，应为 `"bca"`。
- 不跳过已在栈里的字母：`"abab"` 得 `"aab"`，应为 `"ab"`。
- 直接 `sorted(set(s))`：`"bcab"` 得 `"abc"`，不是子序列，应为 `"bca"`。

**追问。**
- 还有别的写法吗？：逐位贪心，每轮在「不让任何未放字母丢失」的窗口（到 `min(last[c])` 为止）里挑最小的未用字母，`O(26n)`。
- 要字典序最大？：弹栈条件改成 `st[-1] < c`。

**同模式。** LC 316 去除重复字母、LC 402 移掉 K 位数字、LC 321 拼接最大数、LC 738 单调递增的数字
