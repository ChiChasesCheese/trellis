---
slug: longest-string-chain
---
## Q
**LC 1048 最长字符串链**｜Medium

单词 A 插入恰好一个字母（任意位置）得到 B，则 A 是 B 的前身。求 `words` 中最长的前身链长度。

## A
**一句话。** 合法子序列 DP：`dfs(w)` 是以单词 `w` 结尾的最长链，`w` 删去一个字母得到的前驱 `pre` 若在 `words` 里，就取 `dfs(pre) + 1` 的最大值。

**① 记忆化搜索。**

```python
def longest_str_chain(words):
    s = set(words)
    @cache
    def dfs(w):                      # 以单词 w 结尾的最长链
        res = 1                      # 只有 w 自己
        for i in range(len(w)):      # 删去一个字母得到前驱
            pre = w[:i] + w[i + 1:]
            if pre in s:
                res = max(res, dfs(pre) + 1)
        return res
    return max(map(dfs, words))
```

**② 递推。** `dfs(w)` 换成 `f[w]`（哈希表，键是单词）；前驱更短，所以按长度升序填。

```python
def longest_str_chain(words):
    words.sort(key=len)              # 短的先处理
    f = {}                           # f[w]：以 w 结尾的最长链
    for w in words:
        f[w] = 1                     # 出口：只有 w 自己
        for i in range(len(w)):      # 删去一个字母得到前驱
            pre = w[:i] + w[i + 1:]
            if pre in f:
                f[w] = max(f[w], f[pre] + 1)
    return max(f.values())
```

**复杂度。** 时间 `O(N·L²)`；空间 ① ② `O(N·L)`。

**易错点。**
- ② 不按长度排序：前身还没算，`["bdca","bda","bca","ba","a"]` 得 `1`，应为 `4`。
- 只比较字母多重集、忽略顺序：`"ab"` 和 `"bca"` 会被当成前身。
- ② 直接读 `f[pre]`：前驱不在表里会 `KeyError`，要先判 `pre in f`。
- ① 漏了 `@cache`：词表是 `abcdefgh` 的全部 255 个子序列时，只算最长的词就调用 `dfs` 69281 次，加了缓存一共 255 次。

**追问。**
- 怎么还原具体的链？：另存 `prev[w]`，从最大值的词沿它回溯。
- 前身改成「替换一个字母」？：长度不再递增，没有天然的处理顺序，改用图搜索。

**同模式。** LC 300 最长递增子序列、LC 354 俄罗斯套娃信封问题、LC 368 最大整除子集、LC 127 单词接龙
