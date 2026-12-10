---
slug: remove-sub-folders-from-the-filesystem
---
## Q
**LC 1233 删除子文件夹**｜Medium

给一组互不相同的文件夹路径（如 `/a/b`），删掉其中所有「是另一个文件夹的子文件夹」的路径，返回剩下的，顺序不限。`/a/b` 是 `/a` 的子文件夹，`/ab` 不是。

## A
**一句话。** 全部插入字典树，`$` 标记路径结尾；再对每个路径沿树走，路径中还没走完就遇到某个 `$`（且下一个字符是 `/`），说明它前面已有一个文件夹，是子文件夹，丢掉。

```python
def remove_subfolders(folder):
    root = {}
    for f in folder:
        cur = root
        for c in f:
            cur = cur.setdefault(c, {})   # 无路就造路
        cur['$'] = True                   # 标记整条路径的结尾
    ans = []
    for f in folder:
        cur = root
        for c in f:
            if c == '/' and '$' in cur:   # 前面已是一个文件夹
                break                     # 它是子文件夹
            cur = cur[c]
        else:
            ans.append(f)                 # 一路走完没遇到：留下
    return ans
```

**复杂度。** 时间 `O(L)`（`L` 为所有路径总长度），空间 `O(L)`。

**易错点。**
- 只判 `'$' in cur` 不看下一个字符是 `/`：`["/a","/ab"]` 得 `["/a"]`，应为两个都留；`/ab` 走到 `/a` 的结尾时下一个字符是 `b`，不是子文件夹。
- 排序写法里直接用 `startswith(prev)`：同样把 `/ab` 当成 `/a` 的子文件夹，要写 `prev + "/"`。

**追问。**
- 还有别的写法吗？：按字符串排序后，父路径一定排在子路径前面，维护上一个保留的路径 `prev`，`f.startswith(prev + "/")` 就丢掉，不用建树，`O(L log n)`。

**同模式。** LC 648 单词替换、LC 208 实现 Trie (前缀树)、LC 3043 最长公共前缀的长度
