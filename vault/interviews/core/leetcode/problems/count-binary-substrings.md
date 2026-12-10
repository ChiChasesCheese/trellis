---
slug: count-binary-substrings
---
## Q
**LC 696 计数二进制子串**｜Easy

`01` 串 `s` 中，统计 `0` 和 `1` 数量相等、且各自连续成组的非空子串个数（不同位置的相同子串重复计数）。

## A
**一句话。** 分组循环：一组是一段连续相同字符，相邻两组贡献 `min(前组长, 后组长)` 个合法子串，组后累加。

```python
def count_binary_substrings(s):
    ans = prev = i = 0              # prev：上一组的长度
    n = len(s)
    while i < n:
        start = i
        while i < n and s[i] == s[start]:
            i += 1                  # 走到这一组的尽头
        ans += min(prev, i - start) # 相邻两组能拼出 min 个
        prev = i - start
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 组后忘了 `prev = i - start`：`prev` 一直是 `0`，`"0011"` 得 `0`，应为 `2`。
- `prev` 初值取 `1`：第一组前面没有组，`"0011"` 会得 `3`，应为 `2`。

**追问。**
- 要返回所有合法子串？：对每个边界取 `1..min(prev, cur)` 切出，输出规模 `O(n²)` 字符。
- 流式输入能做吗？：只存 `prev` 和当前组长度，天然支持。

**同模式。** LC 695 岛屿的最大面积、LC 485 最大连续 1 的个数、LC 647 回文子串、LC 5 最长回文子串
