---
slug: minimum-depth-of-binary-tree
---
## Q
**LC 111 二叉树的最小深度**｜Easy

求根到最近叶子的路径上的节点数。

## A
**一句话。** 自顶向下 `dfs(node, depth)`：深度当参数往下传，只在叶子结算；空孩子返回 `inf`，不会被 `min` 选中。

```python
def min_depth(root):
    def dfs(node, depth):            # depth：根到父亲的节点数
        if node is None:
            return inf               # 空孩子不产生路径
        depth += 1                   # 先用当前节点更新摘要
        if node.left is None and node.right is None:
            return depth             # 叶子：路径结束，结算
        return min(dfs(node.left, depth),
                   dfs(node.right, depth))
    return dfs(root, 0) if root else 0   # 空树深度 0，不是 inf
```

**复杂度。** 时间 `O(n)`，空间 `O(h)`。

**易错点。**
- 空节点返回 `0`（照搬最大深度）：只有一个孩子时空侧的 `0` 被 `min` 选中，`[1,2]` 得 `0`，应为 `2`；空节点要返回 `inf`。
- 空树直接 `dfs(root, 0)`：`root` 为 `None` 时返回 `inf`，应为 `0`。

**追问。**
- 还有别的写法吗？：BFS 按层走，第一个遇到的叶子所在层就是答案，立刻返回，可以提前结束且不怕 `10^5` 个节点的链爆递归栈，但要队列带 `(节点, 深度)`。
- 为什么最大深度没有这个陷阱？：空侧的 `0` 不会被 `max` 选中。

**同模式。** LC 104 二叉树的最大深度、LC 102 二叉树的层序遍历、LC 515 在每个树行中找最大值、LC 752 打开转盘锁
