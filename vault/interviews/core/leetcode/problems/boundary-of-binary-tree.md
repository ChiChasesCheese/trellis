---
slug: boundary-of-binary-tree
---
## Q
**LC 545 二叉树的边界**｜Medium

按逆时针顺序返回二叉树的边界：根，再是左边界（从根的左孩子往下，有左孩子走左孩子，否则走右孩子，不含叶子），再是从左到右的所有叶子，最后是右边界（对称地从根的右孩子往下，不含叶子）自下而上。

## A
**一句话。** 自顶向下 DFS，把「还在不在左边界 / 右边界上」当两个布尔参数往下传；先序下来，边界结点和叶子各进自己的列表，右边界最后反转。

```python
def boundary_of_binary_tree(root):
    if root.left is None and root.right is None:
        return [root.val]            # 单个结点：只有根
    lefts, leaves, rights = [], [], []

    def dfs(node, is_left, is_right):
        if node is None:
            return
        if node.left is None and node.right is None:
            leaves.append(node.val)  # 叶子：先序即从左到右
        elif is_left:
            lefts.append(node.val)   # 左边界：自上而下
        elif is_right:
            rights.append(node.val)  # 右边界：先序是自上而下
        # 左边界有左孩子就走左，没有才走右；右边界反过来
        no_l, no_r = node.left is None, node.right is None
        dfs(node.left, is_left, is_right and no_r)
        dfs(node.right, is_left and no_l, is_right)

    dfs(root.left, True, False)
    dfs(root.right, False, True)
    # rights 是自上而下收集的，右边界要自下而上，所以逆序
    return [root.val] + lefts + leaves + rights[::-1]
```

**复杂度。** 时间 `O(n)`，空间 `O(h)`（不计结果）。

**易错点。**
- 边界上的叶子重复加入：叶子只进 `leaves`，边界列表不含叶子，`[1,null,2,3,4]` 应得 `[1,3,4,2]`。
- 右边界不反转：右边界是自上而下收集的，要逆序接在最后。
- 边界结点只有一个孩子时不转向：`[1,null,2,3,null,4,5]` 的右边界 `2` 只有左孩子，要转去 `3`，应得 `[1,4,5,3,2]`，漏了得 `[1,4,5,2]`。
- 根本身是叶子：`[1]` 应得 `[1]`，不处理会把根加两次。

**追问。**
- 还有别的写法吗？：分三段：沿左孩子（没有就右孩子）走下去收左边界，先序收叶子，沿右边界走下去再反转，思路直观，三段各写一遍。

**同模式。** LC 199 二叉树的右视图、LC 129 求根节点到叶节点数字之和、LC 987 二叉树的垂序遍历
