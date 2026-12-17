---
slug: word-search
---
## Q
**LC 79 单词搜索**｜Medium

在字符网格里，判断 `word` 能否由水平或竖直相邻的格子依次连成，同一格在一条路径里不能重复使用。

## A
**一句话。** 回溯（DFS）：每格作起点，`dfs(i, j, k)` 站在 `(i, j)` 匹配 `word[k]`，「改状态（标 `"#"`）→ 递归四个方向 → 还原状态」，找到一条就停。

**图解。** 从起点沿相邻格逐字匹配，走过的格暂记 `#`，这条路失败就还原。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 130">
<rect x="20" y="14" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="37.0" y="35.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">A</text>
<rect x="54" y="14" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="71.0" y="35.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">B</text>
<rect x="88" y="14" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="105.0" y="35.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">C</text>
<rect x="122" y="14" width="34" height="34" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="139.0" y="35.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">E</text>
<rect x="20" y="48" width="34" height="34" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="37.0" y="69.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">S</text>
<rect x="54" y="48" width="34" height="34" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="71.0" y="69.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">F</text>
<rect x="88" y="48" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="105.0" y="69.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">C</text>
<rect x="122" y="48" width="34" height="34" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="139.0" y="69.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">S</text>
<rect x="20" y="82" width="34" height="34" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="37.0" y="103.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">A</text>
<rect x="54" y="82" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="71.0" y="103.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">D</text>
<rect x="88" y="82" width="34" height="34" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="105.0" y="103.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">E</text>
<rect x="122" y="82" width="34" height="34" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="139.0" y="103.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">E</text>
<polyline points="37.0,40.0 71.0,40.0 105.0,40.0 105.0,74.0 105.0,108.0 71.0,108.0" fill="none" stroke-width="1.6" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="71.0,108.0 77.0,105.0 77.0,111.0" style="fill:var(--accent,#3b6fd4)"/>
<text x="176" y="32" text-anchor="start" font-size="12" font-family="ui-monospace,Menlo,monospace" fill="currentColor">word = ABCCED</text>
<text x="176" y="56" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">逐字走相邻格</text>
<text x="176" y="78" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">走过的格暂记 #</text>
<text x="176" y="100" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">这条路失败就还原</text>
</svg>

```python
def exist(board, word):
    m, n = len(board), len(board[0])
    cnt = Counter(chain.from_iterable(board))
    if Counter(word) - cnt:      # 差集非空：棋盘字母不够，直接失败
        return False
    if cnt[word[0]] > cnt[word[-1]]:
        word = word[::-1]        # 从稀有的一端起手

    def dfs(i, j, k):            # 站在 (i, j)，要匹配 word[k]
        if board[i][j] != word[k]:   # 【剪枝】这格字母不对
            return False
        if k == len(word) - 1:   # 【核心】收答案：最后一个字母也对上了
            return True
        ch, board[i][j] = board[i][j], "#"   # 【核心】选：标记本路径已用
        found = False
        for x, y in (i+1, j), (i-1, j), (i, j+1), (i, j-1):
            if 0 <= x < m and 0 <= y < n and dfs(x, y, k+1):   # 【核心】往下走
                found = True
                break            # 存在型：成功就不再试别的
        board[i][j] = ch         # 【核心】撤销：别的路径还能用这格
        return found

    return any(dfs(i, j, 0)
               for i in range(m) for j in range(n))
```

**复杂度。** 时间 `O(mn · 3^L)`，空间 `O(L)`。

**易错点。**
- 不标记已用的格：`[["a","b"]]` 找 `"aba"` 得 `True`，应为 `False`。
- 失败后不还原 `"#"`：残留的 `"#"` 会堵死后面的起点，`[["a","a"],["c","b"]]` 找 `"abca"` 得 `False`，应为 `True`。
- 只判上界、漏了 `0 <= x`：负下标不报错却读到另一侧的格子，`[["a"],["b"],["c"]]` 找 `"ac"` 得 `True`，应为 `False`。

**追问。**
- 为什么先数字母、反转单词？：`6x6` 全 `a` 的棋盘找 `14` 个 `a` 加一个 `b`，不剪枝要试遍指数条路径才失败。
- 同时找多个单词？：建前缀树（Trie），一次 DFS 匹配全部，共享前缀只搜一次。
- 还有别的写法吗？：四个方向放进 `any(...)` 一行写完，更短，但标记和还原夹在中间，要先把结果存进 `found` 再还原。

**同模式。** LC 212 单词搜索 II、LC 200 岛屿数量、LC 130 被围绕的区域、LC 980 不同路径 III
