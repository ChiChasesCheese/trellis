---
slug: word-break-ii
---
## Q
**LC 140 单词拆分 II**｜Hard

在字符串 `s` 中插入空格，使每个单词都在字典里，返回所有这样的句子。

## A
**一句话。** 记忆化递归：`dfs(i)` 是 `s[i:]` 的所有拆法，沿字典树从 `i` 往下走，路上每个 `'$'` 是一个可用的第一个词，接在后缀拆法前面；断路立刻停。

```python
def word_break(s, word_dict):
    root = {}
    for w in word_dict:
        node = root
        for c in w:
            node = node.setdefault(c, {})
        node['$'] = True          # 词在此结束
    @cache
    def dfs(i):                   # s[i:] 的所有拆法
        res = [''] if i == len(s) else []  # 末尾：一种空拆法
        node = root
        for j in range(i, len(s)):
            node = node.get(s[j])
            if node is None:
                break             # 断路：更长的段也不是词
            if '$' in node:       # 第一个词是 s[i..j]
                for rest in dfs(j + 1):
                    w = s[i:j + 1]
                    res.append(f'{w} {rest}'.strip())   # rest 为空时去掉尾空格
        return res
    return dfs(0)
```

**复杂度。** 时间 `O(n·L + 输出规模)`，空间 `O(输出规模)`。

**易错点。**
- 不缓存：`"a"*19+"b"` 配字典 `a`…`a*10`，无缓存要 `521984` 次调用才发现无解，有缓存只要 `20` 次。
- 断路后写 `continue`：`node` 已是 `None`，`"xa"` 配字典 `["a"]` 在下一轮抛 `AttributeError`，应 `break`。
- 末尾 `rest` 是空串时仍加空格：`"a"` 配字典 `["a"]` 应得 `["a"]`，会得 `["a "]`，所以要 `strip`。

**追问。**
- 只问能不能拆（LC 139）或有几种？：把返回值换成布尔或计数。
- 还有别的写法吗？：字典放进集合，对 `j` 枚举切片 `s[i:j]` 判断是否在集合，上界取最长词长，不建树，代码短，每次切片 `O(L)`。

**同模式。** LC 139 单词拆分、LC 472 连接词、LC 93 复原 IP 地址、LC 131 分割回文串
