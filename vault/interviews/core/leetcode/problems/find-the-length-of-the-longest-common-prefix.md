---
slug: find-the-length-of-the-longest-common-prefix
---
## Q
**LC 3043 最长公共前缀的长度**｜Medium

给两个正整数数组，求 `arr1` 中某数与 `arr2` 中某数的最长公共前缀（按数字位数计）的长度，没有返回 `0`。

## A
**一句话。** 把 `arr1` 每个数的数字串从高位起插进字典树（trie），`arr2` 每个数沿树走，走到的最大深度就是答案。

```python
def longest_common_prefix(arr1, arr2):
    root = {}                     # 字符 -> 子节点；只比前缀，不需要 '$'
    for x in arr1:
        cur = root
        for c in str(x):          # 从高位起插入
            cur = cur.setdefault(c, {})
    ans = 0
    for y in arr2:
        cur = root
        for i, c in enumerate(str(y)):
            if c not in cur:
                break             # 走不通：公共前缀到此为止
            cur = cur[c]
            ans = max(ans, i + 1) # 走过 i + 1 位
    return ans
```

**复杂度。** 时间 `O((n+m)·9)`，空间 `O(n·9)`（数字最多 `9` 位）。

**易错点。**
- 走不通不 `break`：`[12]`、`[132]` 应得 `1`，继续往下比会把 `2` 也算上得 `3`。
- 从低位起建树和比：`[12]`、`[22]` 应得 `0`，错写得 `2`，前缀必须从高位算。

**追问。**
- 还有别的写法吗？：把 `arr1` 每个数的全部前缀（`x //= 10`）放进集合，`arr2` 的数逐位去掉末位，第一个命中的就是答案，不建树，更短。
- 不用树和集合怎么做？：转成字符串合并排序，最长公共前缀出现在来自不同数组的相邻对之间。

**同模式。** LC 14 最长公共前缀、LC 208 实现 Trie (前缀树)、LC 1268 搜索推荐系统、LC 648 单词替换
