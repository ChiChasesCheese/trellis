---
slug: design-add-and-search-words-data-structure
---
## Q
**LC 211 添加与搜索单词**｜Medium

设计 `WordDictionary`：`addWord(word)` 加入单词，`search(word)` 判断是否匹配已加入的单词，其中 `'.'` 可匹配任意一个字母。

## A
**一句话。** 字典树（Trie）存单词，`dfs(i, node)` 从 `node` 匹配 `word[i:]`，遇到 `'.'` 就把每个孩子都试一遍，走完要恰在词尾 `'$'`。

```python
class WordDictionary:
    def __init__(self):
        self.root = {}            # 字符 -> 子节点；'$' 标记词尾

    def addWord(self, word):
        cur = self.root
        for c in word:
            cur = cur.setdefault(c, {})
        cur['$'] = True           # 词尾标记

    def search(self, word):
        def dfs(i, node):         # 从 node 匹配 word[i:]
            if i == len(word):
                return '$' in node    # 走完要恰在词尾
            c = word[i]
            if c == '.':          # 通配：每个孩子都试
                for k, v in node.items():
                    if k != '$' and dfs(i + 1, v):   # '$' 是词尾标记，不是字符
                        return True
                return False
            return c in node and dfs(i + 1, node[c])
        return dfs(0, self.root)
```

**复杂度。** 时间 `addWord` `O(L)`，`search` 最坏遍历整棵树，空间 `O(总字符数)`。

**易错点。**
- 没有结束标记：加入 `bad` 后 `search("ba")` 会返回 `True`，前缀不是单词。
- 通配展开时没排除 `'$'`：加入 `bad` 后 `search("bad.")` 应为 `False`，不排除会把 `True` 当子节点往下走而抛 `TypeError`。

**追问。**
- 支持 `*` 匹配任意长度？：不能只靠 DFS，要用动态规划或带记忆的回溯（LC 10）。
- 删除单词怎么做？：递归到末尾去掉结束标记，回溯时把没有孩子的结点删掉。

**同模式。** LC 208 实现 Trie、LC 212 单词搜索 II、LC 648 单词替换、LC 677 键值映射、LC 10 正则表达式匹配
