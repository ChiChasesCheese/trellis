---
slug: diameter-of-binary-tree
---
## Q
**LC 543 二叉树的直径**｜Easy

求二叉树中任意两节点之间最长路径的边数（不一定过根）。

## A
**一句话。** 后序 `dfs` 返回向下最长链的节点数；以每个节点为最高点的最长路径是 `l + r`，用它更新外面的 `ans`，返回值只带一侧 `max(l, r) + 1`。

```python
def diameter_of_binary_tree(root):
    ans = 0                          # 答案放在外面，和返回值分开

    def dfs(node):                   # 返回向下最长链的节点数
        nonlocal ans
        if node is None:
            return 0
        l, r = dfs(node.left), dfs(node.right)
        ans = max(ans, l + r)        # 以 node 为最高点的路径边数
        return max(l, r) + 1         # 向上只能带一侧，不能分叉

    dfs(root)
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(h)`。

**易错点。**
- 写成 `l + r + 1`：直径是边数，`[1,2,3,4,5]` 得 `4`，应为 `3`。
- 只算过根的路径：`5→3→2→4→6` 不经过根，只算根会漏掉。
- 链状树深度 `10^4` 会 `RecursionError`，要调大递归上限或改迭代后序。

**追问。**
- 深链不想递归？：迭代后序，栈里放 `(节点, 是否已处理孩子)`，高度存字典。
- 求最大路径和（LC 124）？：同一结构，把高度换成这一侧的最大收益 `max(0, …)`。

**同模式。** LC 124 二叉树中的最大路径和、LC 104 二叉树的最大深度、LC 687 最长同值路径、LC 110 平衡二叉树
