---
slug: implement-trie-prefix-tree
---
## Q
**LC 208 实现 Trie (前缀树)**｜Medium

实现 `Trie`：`insert(word)`、`search(word)` 判断单词是否存在、`startsWith(prefix)` 判断是否有单词以它为前缀。

## A
**一句话。** 每条边一个字符的树，公共前缀共用路径，用 `$` 标记单词结尾；`find` 返回 `0` 断路、`1` 前缀、`2` 整词，`search` 要 `2`，`startsWith` 要非 `0`。

```python
class Trie:
    def __init__(self):
        self.root = {}            # 字符 -> 子节点；'$' 标记词尾

    def insert(self, word):
        cur = self.root
        for c in word:
            cur = cur.setdefault(c, {})  # 无路就造路
        cur['$'] = True           # 标记整词的结尾

    def find(self, word):         # 0 断路 / 1 前缀 / 2 整词
        cur = self.root
        for c in word:
            if c not in cur:
                return 0          # 这条前缀不存在
            cur = cur[c]
        return 2 if '$' in cur else 1

    def search(self, word):
        return self.find(word) == 2

    def startsWith(self, prefix):
        return self.find(prefix) != 0
```

**复杂度。** 时间 每个操作 `O(L)`，空间 `O(总字符数)`。

**易错点。**
- `search` 只看路径存在：插入 `"apple"` 后 `search("app")` 错返回 `true`，应为 `false`。
- `find` 里用 `setdefault` 走路：查询也会悄悄造路，`startsWith("zzz")` 之后 `startsWith("zz")` 错返回 `true`。
- 在循环里每个字符都置 `$`：插入 `"apple"` 后 `search("app")` 错返回 `true`，只在循环外对整词置一次。

**追问。**
- 怎么支持 `delete(word)`？：先去掉 `$`，若该节点没有孩子，沿路径回退删掉无用节点。
- 还有别的写法吗？：每个节点建 `TrieNode` 类（`children` 加 `end`），多一层对象，行为相同。
- 自动补全返回前 `k` 个高频词？：`find` 走到前缀节点后从那里 DFS，或每个节点缓存 top-k。

**同模式。** LC 211 添加与搜索单词、LC 212 单词搜索 II、LC 648 单词替换、LC 1268 搜索推荐系统
